import express from "express";
import ah from "../middleware/ah.js";
import { protect } from "../middleware/auth.js";
import { admin } from "../middleware/admin.js";
import {
  listShelters,
  getShelter,
  createShelter,
  updateShelter,
  deleteShelter,
} from "../controllers/shelter.controller.js";

const router = express.Router();

router.get("/", ah(listShelters));
router.get("/:id", ah(getShelter));
router.post("/", protect, admin, ah(createShelter));
router.put("/:id", protect, admin, ah(updateShelter));
router.delete("/:id", protect, admin, ah(deleteShelter));

export default router;
