import express from "express";
import ah from "../middleware/ah.js";
import { protect } from "../middleware/auth.js";
import { admin } from "../middleware/admin.js";
import {
  register,
  login,
  getMe,
  updateMe,
  listUsers,
  setRole,
  setActive,
  deleteUser,
} from "../controllers/user.controller.js";

const router = express.Router();

router.post("/register", ah(register));
router.post("/login", ah(login));

router.get("/me", protect, ah(getMe));
router.put("/me", protect, ah(updateMe));

router.get("/", protect, admin, ah(listUsers));
router.put("/:id/role", protect, admin, ah(setRole));
router.put("/:id/active", protect, admin, ah(setActive));
router.delete("/:id", protect, admin, ah(deleteUser));

export default router;
