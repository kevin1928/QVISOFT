import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import {
  createConsultation,
  deleteConsultation,
  getConsultationById,
  getConsultations,
  updateConsultation,
} from "../controllers/consultationController";
import { optionalAuth, protect } from "../middleware/auth";

const router = Router();

const consultationSubmitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many consultation submissions. Please try again later.",
  },
});

router.post("/", consultationSubmitLimiter, optionalAuth, createConsultation);
router.get("/", protect, getConsultations);
router.get("/:id", protect, getConsultationById);
router.patch("/:id", protect, updateConsultation);
router.delete("/:id", protect, deleteConsultation);

export default router;
