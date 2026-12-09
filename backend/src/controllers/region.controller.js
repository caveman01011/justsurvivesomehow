import Region from "../models/Region.js";
import User from "../models/User.js";
import Resource from "../models/Resource.js";
import Shelter from "../models/Shelter.js";

const MAX_REGIONS = 5;

// GET /api/regions?climate=arid
export const listRegions = async (req, res) => {
  const filter = {};
  if (req.query.climate) filter.climate = req.query.climate;
  res.json(await Region.find(filter).sort({ name: 1 }));
};

// GET /api/regions/:id
export const getRegion = async (req, res) => {
  const region = await Region.findById(req.params.id);
  region ? res.json(region) : res.sendStatus(404);
};

// POST /api/regions
export const createRegion = async (req, res) => {
  if ((await Region.countDocuments()) >= MAX_REGIONS) {
    return res.status(400).json({ message: `JSS keeps at most ${MAX_REGIONS} regions.` });
  }
  res.status(201).json(await Region.create(req.body));
};

// PUT /api/regions/:id
export const updateRegion = async (req, res) => {
  const region = await Region.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: "after",
    runValidators: true,
  });
  region ? res.json(region) : res.sendStatus(404);
};

// DELETE /api/regions/:id: refused while anything still points to it.
export const deleteRegion = async (req, res) => {
  const id = req.params.id;
  const [user, resource, shelter] = await Promise.all([
    User.exists({ region: id }),
    Resource.exists({ regions: id }),
    Shelter.exists({ regions: id }),
  ]);
  if (user || resource || shelter) {
    return res
      .status(400)
      .json({ message: "This region is still used by users, resources or shelters." });
  }

  const region = await Region.findByIdAndDelete(id);
  region ? res.sendStatus(204) : res.sendStatus(404);
};
