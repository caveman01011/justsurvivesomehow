import User from "../models/User.js";
import Region from "../models/Region.js";
import Resource from "../models/Resource.js";
import Shelter from "../models/Shelter.js";
import Log from "../models/Log.js";

// Add one to acc[key] and return acc: the counter used by every reduce below.
const countBy = (acc, key) => {
  acc[key] = (acc[key] || 0) + 1;
  return acc;
};

// GET /api/stats: same figures the admin dashboard computed on the mock data.
export const getStats = async (_req, res) => {
  const [users, regions, resources, shelters, logs] = await Promise.all([
    User.countDocuments(),
    Region.countDocuments(),
    Resource.countDocuments(),
    Shelter.countDocuments(),
    Log.countDocuments(),
  ]);

  const approvedList = await Resource.find({ status: "approved" }, "type");
  const pending = await Resource.countDocuments({ status: "pending" });
  const perType = approvedList.map((r) => r.type).reduce(countBy, {});

  const usersList = await User.find({}, "region");
  const usersPerRegion = usersList.map((u) => String(u.region)).reduce(countBy, {});

  const shelterLogs = await Log.find({ type: "shelter", shelter: { $ne: null } }, "shelter");
  const built = shelterLogs.map((l) => String(l.shelter)).reduce(countBy, {});
  const top = Object.entries(built).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topShelters = await Shelter.find({ _id: { $in: top.map(([id]) => id) } }, "name type");
  const mostBuilt = top.map(([id, count]) => ({
    shelter: topShelters.find((s) => String(s._id) === id) || null,
    count,
  }));

  res.json({
    counts: { users, regions, resources, shelters, logs },
    approved: approvedList.length,
    pending,
    perType,
    usersPerRegion,
    mostBuilt,
  });
};
