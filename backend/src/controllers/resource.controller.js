import Resource from "../models/Resource.js";
import User from "../models/User.js";
import Shelter from "../models/Shelter.js";

// Query keys the public list accepts, and the field each one filters.
const FILTERS = {
  region: "regions",
  type: "type",
  safety: "safety",
  method: "method",
  foodCategory: "foodCategory",
  animalGroup: "animalGroup",
};

// Fields a survivor may fill in a suggestion; the rest is set by the server.
const SUGGESTION_FIELDS = [
  "name", "type", "regions", "description", "usage", "method",
  "growable", "raisable", "image", "foodCategory", "animalGroup",
];

// GET /api/resources?region=<id>&type=plant&safety=edible: approved only.
// An admin may add ?status=rejected, or ?status=all for every status.
export const listResources = async (req, res) => {
  const filter = { status: "approved" };
  if (req.user?.role === "admin" && req.query.status) {
    if (req.query.status === "all") delete filter.status;
    else filter.status = req.query.status;
  }
  for (const [key, field] of Object.entries(FILTERS)) {
    if (req.query[key]) filter[field] = req.query[key];
  }
  res.json(await Resource.find(filter).sort({ name: 1 }));
};

// GET /api/resources/mine
export const mySuggestions = async (req, res) => {
  const list = await Resource.find({ submittedBy: req.user.id }).sort({ createdAt: -1 });
  res.json(list);
};

// GET /api/resources/pending
export const pendingResources = async (_req, res) => {
  const list = await Resource.find({ status: "pending" })
    .populate("submittedBy", "name email")
    .populate("regions", "name")
    .sort({ createdAt: 1 });
  res.json(list);
};

// GET /api/resources/:id: an unapproved one is only shown to an admin or its author.
export const getResource = async (req, res) => {
  const resource = await Resource.findById(req.params.id).populate("regions");
  if (!resource) return res.sendStatus(404);

  const isAdmin = req.user?.role === "admin";
  const isAuthor = req.user && resource.submittedBy?.equals(req.user.id);
  if (resource.status !== "approved" && !isAdmin && !isAuthor) return res.sendStatus(404);

  res.json(resource);
};

// POST /api/resources: admin, published straight away.
export const createResource = async (req, res) => {
  const { submittedBy, ...data } = req.body; // eslint-disable-line no-unused-vars
  res.status(201).json(await Resource.create({ ...data, status: "approved" }));
};

// POST /api/resources/suggestions: survivor, hidden until an admin approves it.
export const suggestResource = async (req, res) => {
  const data = {};
  for (const field of SUGGESTION_FIELDS) {
    if (req.body[field] !== undefined) data[field] = req.body[field];
  }
  if (!data.regions || data.regions.length === 0) {
    const user = await User.findById(req.user.id);
    data.regions = user?.region ? [user.region] : [];
  }

  const resource = await Resource.create({
    ...data,
    safety: "unknown",
    status: "pending",
    submittedBy: req.user.id,
  });
  res.status(201).json(resource);
};

// PUT /api/resources/:id: admin, including safety.
export const updateResource = async (req, res) => {
  const { submittedBy, ...changes } = req.body; // eslint-disable-line no-unused-vars
  const resource = await Resource.findByIdAndUpdate(req.params.id, changes, {
    returnDocument: "after",
    runValidators: true,
  });
  resource ? res.json(resource) : res.sendStatus(404);
};

// PUT /api/resources/:id/status: admin approves or rejects.
export const setStatus = async (req, res) => {
  const resource = await Resource.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { returnDocument: "after", runValidators: true }
  );
  resource ? res.json(resource) : res.sendStatus(404);
};

// DELETE /api/resources/:id: refused while a shelter lists it as a material.
export const deleteResource = async (req, res) => {
  const shelter = await Shelter.findOne({ "materials.resource": req.params.id }, "name");
  if (shelter) {
    return res
      .status(400)
      .json({ message: `This is a material of "${shelter.name}". Remove it there first.` });
  }
  const resource = await Resource.findByIdAndDelete(req.params.id);
  resource ? res.sendStatus(204) : res.sendStatus(404);
};
