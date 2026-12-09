import Log from "../models/Log.js";
import User from "../models/User.js";
import Shelter from "../models/Shelter.js";
import Resource from "../models/Resource.js";

const CREATE_FIELDS = [
  "type", "shelter", "resource", "title", "quantity",
  "stage", "notes", "actionDate", "remindAt",
];
const UPDATE_FIELDS = ["stage", "quantity", "notes", "remindAt", "reminderDone"];
const NEEDS_RESOURCE = ["crop", "livestock", "hunt_fish"];

const pick = (body, fields) =>
  Object.fromEntries(fields.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

// Load a log and check it belongs to the caller. Sends 404 or 403 and returns null otherwise.
const findOwnLog = async (req, res) => {
  const log = await Log.findById(req.params.id);
  if (!log) {
    res.sendStatus(404);
    return null;
  }
  if (!log.user.equals(req.user.id)) {
    res.status(403).json({ message: "This journal entry is not yours." });
    return null;
  }
  return log;
};

// GET /api/logs/mine?type=crop, newest first.
export const myLogs = async (req, res) => {
  const filter = { user: req.user.id };
  if (req.query.type) filter.type = req.query.type;
  res.json(await Log.find(filter).sort({ actionDate: -1, createdAt: -1 }));
};

// GET /api/logs/reminders: not done, overdue or due in the next 7 days.
export const myReminders = async (req, res) => {
  const inAWeek = new Date();
  inAWeek.setDate(inAWeek.getDate() + 7);
  const list = await Log.find({
    user: req.user.id,
    reminderDone: false,
    remindAt: { $ne: null, $lte: inAWeek },
  }).sort({ remindAt: 1 });
  res.json(list);
};

// GET /api/logs/:id
export const getLog = async (req, res) => {
  const log = await findOwnLog(req, res);
  if (log) res.json(log);
};

// POST /api/logs: user and region come from the token, never the body.
export const createLog = async (req, res) => {
  const data = pick(req.body, CREATE_FIELDS);

  if (data.type === "shelter") {
    if (!data.shelter || !(await Shelter.exists({ _id: data.shelter }))) {
      return res.status(400).json({ message: "Pick the shelter you built." });
    }
    data.resource = null;
  } else if (NEEDS_RESOURCE.includes(data.type)) {
    if (!data.resource || !(await Resource.exists({ _id: data.resource }))) {
      return res.status(400).json({ message: "Pick the plant or animal of this entry." });
    }
    data.shelter = null;
  } else {
    data.shelter = null;
    data.resource = null;
  }

  const user = await User.findById(req.user.id);
  const stage = data.stage || "start";
  const log = await Log.create({
    ...data,
    user: req.user.id,
    region: user?.region,
    stage,
    history: [{ stage, date: data.actionDate || Date.now() }],
  });
  res.status(201).json(log);
};

// PUT /api/logs/:id: a new stage is added to history for the growth timeline.
export const updateLog = async (req, res) => {
  const log = await findOwnLog(req, res);
  if (!log) return;

  const changes = pick(req.body, UPDATE_FIELDS);
  if (changes.stage && changes.stage !== log.stage) {
    log.history.push({ stage: changes.stage, date: Date.now() });
  }
  Object.assign(log, changes);

  res.json(await log.save());
};

// DELETE /api/logs/:id
export const deleteLog = async (req, res) => {
  const log = await findOwnLog(req, res);
  if (!log) return;
  await log.deleteOne();
  res.sendStatus(204);
};
