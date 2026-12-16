import { Router } from "express";
import { getMe, getSession, login, logout, register } from "../controllers/authController";
import { optionalAuth, protect } from "../middleware/auth";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/session", optionalAuth, getSession);
router.get("/me", protect, getMe);

export default router;
