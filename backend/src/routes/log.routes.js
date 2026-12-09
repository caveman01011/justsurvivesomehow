import express from "express";
import ah from "../middleware/ah.js";
import { protect } from "../middleware/auth.js";
import {
  myLogs,
  myReminders,
  getLog,
  createLog,
  updateLog,
  deleteLog,
} from "../controllers/log.controller.js";

const router = express.Router();

// Every journal route needs a logged-in user.
router.use(protect);

router.get("/mine", ah(myLogs));
router.get("/reminders", ah(myReminders));
router.get("/:id", ah(getLog));
router.post("/", ah(createLog));
router.put("/:id", ah(updateLog));
router.delete("/:id", ah(deleteLog));

export default router;
