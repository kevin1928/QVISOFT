import { Router } from "express";
import {
  createCaseStudy,
  deleteCaseStudy,
  getCaseStudies,
  getFaqs,
  getServices,
  updateCaseStudy,
} from "../controllers/contentController";
import { protect, requireAdmin } from "../middleware/auth";

const router = Router();

router.get("/services", getServices);

router.get("/case-studies", getCaseStudies);
router.post("/case-studies", protect, requireAdmin, createCaseStudy);
router.patch("/case-studies/:id", protect, requireAdmin, updateCaseStudy);
router.delete("/case-studies/:id", protect, requireAdmin, deleteCaseStudy);

router.get("/faqs", getFaqs);

export default router;
