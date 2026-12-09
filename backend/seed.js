import "dotenv/config";
import { readFileSync } from "fs";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import connectDB from "./src/config/db.js";
import User from "./src/models/User.js";
import Region from "./src/models/Region.js";
import Resource from "./src/models/Resource.js";
import Shelter from "./src/models/Shelter.js";
import Log from "./src/models/Log.js";

const load = (name) => JSON.parse(readFileSync(new URL(`./src/data/${name}.json`, import.meta.url)));

// The mock data uses readable ids like "reg_north_africa".
// Each one gets a real ObjectId, and every reference is rewritten to match.
const ids = new Map();
const oid = (key) => {
  if (!ids.has(key)) ids.set(key, new mongoose.Types.ObjectId());
  return ids.get(key);
};
const isMockId = (v) => typeof v === "string" && /^(reg|res|mat|sh|usr|log)_/.test(v);
const fixIds = (value) => {
  if (isMockId(value)) return oid(value);
  if (Array.isArray(value)) return value.map(fixIds);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fixIds(v)]));
  }
  return value;
};

await connectDB();

await Promise.all([User, Region, Resource, Shelter, Log].map((M) => M.deleteMany({})));

const regions = await Region.insertMany(load("regions").map(fixIds));
const resources = await Resource.insertMany(load("resources").map(fixIds));
const shelters = await Shelter.insertMany(load("shelters").map(fixIds));

const users = await User.insertMany(
  await Promise.all(
    load("users").map(async (u) => ({ ...fixIds(u), password: await bcrypt.hash(u.password, 10) }))
  )
);
const logs = await Log.insertMany(load("logs").map(fixIds));

await Promise.all([User, Region, Resource, Shelter, Log].map((M) => M.syncIndexes()));

console.log(
  `Seeded ${regions.length} regions, ${resources.length} resources, ${shelters.length} shelters, ${users.length} users, ${logs.length} logs.`
);
console.log("Admin login: admin@jss.test / admin123");

await mongoose.disconnect();
