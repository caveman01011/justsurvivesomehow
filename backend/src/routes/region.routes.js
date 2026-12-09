import express from "express";
import ah from "../middleware/ah.js";
import { protect } from "../middleware/auth.js";
import { admin } from "../middleware/admin.js";
import {
  listRegions,
  getRegion,
  createRegion,
  updateRegion,
  deleteRegion,
} from "../controllers/region.controller.js";

const router = express.Router();

router.get("/", ah(listRegions));
router.get("/:id", ah(getRegion));
router.post("/", protect, admin, ah(createRegion));
router.put("/:id", protect, admin, ah(updateRegion));
router.delete("/:id", protect, admin, ah(deleteRegion));

export default router;
