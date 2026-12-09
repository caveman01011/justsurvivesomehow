import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";
import Region from "../models/Region.js";
import Log from "../models/Log.js";

// The token carries the id and the role.
const makeToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "1h",
  });

// Same shape as the frontend's user, never the password.
const publicUser = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  region: u.region,
  active: u.active,
  createdAt: u.createdAt,
});

const regionExists = async (id) =>
  mongoose.isValidObjectId(id) && (await Region.exists({ _id: id })) !== null;

// POST /api/users/register
export const register = async (req, res) => {
  const { name, email, password, region } = req.body;

  if (!name || !email || !password || !region) {
    return res.status(400).json({ message: "Name, email, password and region are required." });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "The password needs at least 6 characters." });
  }
  if (!(await regionExists(region))) {
    return res.status(400).json({ message: "Unknown region." });
  }

  const exists = await User.findOne({ email: email.toLowerCase().trim() });
  if (exists) {
    return res.status(400).json({ message: "This email is already used." });
  }

  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hash, region, role: "user" });

  res.status(201).json({ token: makeToken(user), user: publicUser(user) });
};

// POST /api/users/login
export const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: (email || "").toLowerCase().trim() }).select("+password");
  if (!user || !(await bcrypt.compare(password || "", user.password))) {
    return res.status(401).json({ message: "Wrong email or password." });
  }
  if (!user.active) {
    return res.status(401).json({ message: "This account has been deactivated." });
  }

  res.json({ token: makeToken(user), user: publicUser(user) });
};

// GET /api/users/me
export const getMe = async (req, res) => {
  const user = await User.findById(req.user.id).populate("region");
  user ? res.json(publicUser(user)) : res.sendStatus(404);
};

// PUT /api/users/me: only name and region can change here.
export const updateMe = async (req, res) => {
  const { name, region } = req.body;
  const changes = {};

  if (name !== undefined) changes.name = name;
  if (region !== undefined) {
    if (!(await regionExists(region))) {
      return res.status(400).json({ message: "Unknown region." });
    }
    changes.region = region;
  }

  const user = await User.findByIdAndUpdate(req.user.id, changes, {
    returnDocument: "after",
    runValidators: true,
  }).populate("region");
  user ? res.json(publicUser(user)) : res.sendStatus(404);
};

// GET /api/users
export const listUsers = async (_req, res) => {
  const users = await User.find().populate("region").sort({ createdAt: 1 });
  res.json(users.map(publicUser));
};

// PUT /api/users/:id/role
export const setRole = async (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ message: "You cannot change your own role." });
  }
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role: req.body.role },
    { returnDocument: "after", runValidators: true }
  );
  user ? res.json(publicUser(user)) : res.sendStatus(404);
};

// PUT /api/users/:id/active
export const setActive = async (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ message: "You cannot deactivate your own account." });
  }
  if (typeof req.body.active !== "boolean") {
    return res.status(400).json({ message: "active must be true or false." });
  }
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { active: req.body.active },
    { returnDocument: "after" }
  );
  user ? res.json(publicUser(user)) : res.sendStatus(404);
};

// DELETE /api/users/:id: the user and their journal.
export const deleteUser = async (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ message: "You cannot delete your own account." });
  }
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.sendStatus(404);
  await Log.deleteMany({ user: user._id });
  res.sendStatus(204);
};
