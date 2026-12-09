import express from "express";
import ah from "../middleware/ah.js";
import { protect } from "../middleware/auth.js";
import { admin } from "../middleware/admin.js";
import { getStats } from "../controllers/stats.controller.js";

const router = express.Router();

router.get("/", protect, admin, ah(getStats));

export default router;
