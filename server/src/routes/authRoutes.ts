import { Router } from "express";
import {
  createAdmin,
  getMe,
  getSession,
  login,
  logout,
  register,
} from "../controllers/authController";
import { optionalAuth, protect, requireAdmin } from "../middleware/auth";

const router = Router();

router.post("/register", register);
router.post("/admins", protect, requireAdmin, createAdmin);
router.post("/login", login);
router.post("/logout", logout);
router.get("/session", optionalAuth, getSession);
router.get("/me", protect, getMe);

export default router;
