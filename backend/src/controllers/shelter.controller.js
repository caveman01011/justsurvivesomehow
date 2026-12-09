import Shelter from "../models/Shelter.js";

const MAX_SHELTERS = 5;

// GET /api/shelters?region=<id>&difficulty=easy
export const listShelters = async (req, res) => {
  const filter = {};
  if (req.query.region) filter.regions = req.query.region;
  if (req.query.difficulty) filter.difficulty = req.query.difficulty;
  res.json(await Shelter.find(filter).sort({ buildHours: 1 }));
};

// GET /api/shelters/:id with its materials and regions filled in.
export const getShelter = async (req, res) => {
  const shelter = await Shelter.findById(req.params.id)
    .populate("materials.resource")
    .populate("regions");
  shelter ? res.json(shelter) : res.sendStatus(404);
};

// POST /api/shelters
export const createShelter = async (req, res) => {
  if ((await Shelter.countDocuments()) >= MAX_SHELTERS) {
    return res.status(400).json({ message: `JSS keeps at most ${MAX_SHELTERS} shelters.` });
  }
  res.status(201).json(await Shelter.create(req.body));
};

// PUT /api/shelters/:id
export const updateShelter = async (req, res) => {
  const shelter = await Shelter.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: "after",
    runValidators: true,
  });
  shelter ? res.json(shelter) : res.sendStatus(404);
};

// DELETE /api/shelters/:id
export const deleteShelter = async (req, res) => {
  const shelter = await Shelter.findByIdAndDelete(req.params.id);
  shelter ? res.sendStatus(204) : res.sendStatus(404);
};
