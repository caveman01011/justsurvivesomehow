import express from "express";
import ah from "../middleware/ah.js";
import { protect, readUser } from "../middleware/auth.js";
import { admin } from "../middleware/admin.js";
import {
  listResources,
  mySuggestions,
  pendingResources,
  getResource,
  createResource,
  suggestResource,
  updateResource,
  setStatus,
  deleteResource,
} from "../controllers/resource.controller.js";

const router = express.Router();

// Fixed paths first, or Express would read "mine" as an id.
router.get("/", readUser, ah(listResources));
router.get("/mine", protect, ah(mySuggestions));
router.get("/pending", protect, admin, ah(pendingResources));
router.post("/suggestions", protect, ah(suggestResource));

router.get("/:id", readUser, ah(getResource));
router.post("/", protect, admin, ah(createResource));
router.put("/:id", protect, admin, ah(updateResource));
router.put("/:id/status", protect, admin, ah(setStatus));
router.delete("/:id", protect, admin, ah(deleteResource));

export default router;
