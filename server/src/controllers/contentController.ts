import type { Request, Response } from "express";
import mongoose from "mongoose";
import type {
  ApiSuccessResponse,
  CaseStudy,
  CaseStudyPayload,
  CatalogServiceItem,
  FaqItem,
  ServiceCategory,
} from "../../../shared/types";

const VALID_SERVICE_CATEGORIES: ServiceCategory[] = [
  "Engineering & QA",
  "Design & Digital Growth",
  "Security & IT Operations",
];
import { isDatabaseConnected } from "../config/db";
import { inMemoryStore } from "../data/inMemoryStore";
import { ServiceCatalog } from "../models/ServiceCatalog";
import { CaseStudyModel } from "../models/CaseStudy";
import { FaqModel } from "../models/Faq";
import { AppError, asyncHandler } from "../middleware/errorHandler";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function validateImageUrl(image: string): string {
  if (!image) return "";
  if (image.length > 500) {
    throw new AppError("Image path cannot exceed 500 characters.", 400);
  }
  if (image.startsWith("/images/") && !image.includes("..")) {
    return image;
  }
  try {
    const parsed = new URL(image);
    if (parsed.protocol === "https:") {
      return image;
    }
  } catch {
    // invalid URL
  }
  throw new AppError(
    "Image must be a relative /images/... path or an https:// URL.",
    400
  );
}

function assertBoundedField(
  label: string,
  value: string,
  maxLength: number
): void {
  if (!value) {
    throw new AppError(`${label} is required.`, 400);
  }
  if (value.length > maxLength) {
    throw new AppError(`${label} cannot exceed ${maxLength} characters.`, 400);
  }
}

export const getServices = asyncHandler(
  async (
    req: Request,
    res: Response<ApiSuccessResponse<CatalogServiceItem[]>>
  ): Promise<void> => {
    const category =
      typeof req.query.category === "string" ? req.query.category.trim() : "";

    if (!isDatabaseConnected()) {
      res.status(200).json({
        success: true,
        data: inMemoryStore.getServices(category),
      });
      return;
    }

    const filter =
      category &&
      category !== "All" &&
      VALID_SERVICE_CATEGORIES.includes(category as ServiceCategory)
        ? { category: category as ServiceCategory }
        : {};
    const services = await ServiceCatalog.find(filter)
      .sort({ order: 1, number: 1 })
      .lean();

    res.status(200).json({
      success: true,
      data: services.map((s) => ({
        _id: String(s._id),
        number: s.number,
        id: s.id,
        title: s.title,
        subtitle: s.subtitle,
        description: s.description,
        category: s.category,
        icon: s.icon,
        order: s.order,
      })),
    });
  }
);

export const getCaseStudies = asyncHandler(
  async (
    _req: Request,
    res: Response<ApiSuccessResponse<CaseStudy[]>>
  ): Promise<void> => {
    if (!isDatabaseConnected()) {
      res.status(200).json({
        success: true,
        data: inMemoryStore.getCaseStudies(),
      });
      return;
    }

    const studies = await CaseStudyModel.find()
      .sort({ order: 1, createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      data: studies.map((s) => ({
        _id: String(s._id),
        id: s.id,
        category: s.category,
        client: s.client,
        title: s.title,
        challenge: s.challenge,
        solution: s.solution,
        outcome: s.outcome,
        image: s.image || "",
        order: s.order,
        createdAt: s.createdAt?.toISOString(),
        updatedAt: s.updatedAt?.toISOString(),
      })),
    });
  }
);

export const createCaseStudy = asyncHandler(
  async (
    req: Request<object, unknown, Partial<CaseStudyPayload>>,
    res: Response<ApiSuccessResponse<CaseStudy>>
  ): Promise<void> => {
    const category = typeof req.body.category === "string" ? req.body.category.trim() : "";
    const client = typeof req.body.client === "string" ? req.body.client.trim() : "";
    const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    const challenge =
      typeof req.body.challenge === "string" ? req.body.challenge.trim() : "";
    const solution =
      typeof req.body.solution === "string" ? req.body.solution.trim() : "";
    const outcome = typeof req.body.outcome === "string" ? req.body.outcome.trim() : "";
    const imageInput = typeof req.body.image === "string" ? req.body.image.trim() : "";

    assertBoundedField("Category", category, 80);
    assertBoundedField("Client", client, 120);
    assertBoundedField("Title", title, 160);
    assertBoundedField("Challenge", challenge, 1000);
    assertBoundedField("Solution", solution, 1000);
    assertBoundedField("Outcome", outcome, 240);
    const image = validateImageUrl(imageInput);

    const baseSlug = slugify(title) || "case-study";
    const id = `${baseSlug}-${Date.now().toString(36)}`;

    if (!isDatabaseConnected()) {
      const created = inMemoryStore.createCaseStudy({
        id,
        category,
        client,
        title,
        challenge,
        solution,
        outcome,
        image,
      });
      res.status(201).json({
        success: true,
        message: "Case study created.",
        data: created,
      });
      return;
    }

    const count = await CaseStudyModel.countDocuments();

    const created = await CaseStudyModel.create({
      id,
      category,
      client,
      title,
      challenge,
      solution,
      outcome,
      image,
      order: count + 1,
    });

    res.status(201).json({
      success: true,
      message: "Case study created.",
      data: {
        _id: String(created._id),
        id: created.id,
        category: created.category,
        client: created.client,
        title: created.title,
        challenge: created.challenge,
        solution: created.solution,
        outcome: created.outcome,
        image: created.image || "",
        order: created.order,
        createdAt: created.createdAt.toISOString(),
        updatedAt: created.updatedAt.toISOString(),
      },
    });
  }
);

export const updateCaseStudy = asyncHandler(
  async (
    req: Request<{ id: string }, unknown, Partial<CaseStudyPayload>>,
    res: Response<ApiSuccessResponse<CaseStudy>>
  ): Promise<void> => {
    const { id } = req.params;

    if (!isDatabaseConnected()) {
      const patch: Partial<CaseStudyPayload> = { ...req.body };
      if (typeof patch.image === "string") {
        patch.image = validateImageUrl(patch.image.trim());
      }
      const updated = inMemoryStore.updateCaseStudy(id, patch);
      if (!updated) {
        throw new AppError("Case study not found.", 404);
      }
      res.status(200).json({
        success: true,
        message: "Case study updated.",
        data: updated,
      });
      return;
    }

    if (!mongoose.isValidObjectId(id)) {
      throw new AppError("Invalid case study ID.", 400);
    }

    const study = await CaseStudyModel.findById(id);
    if (!study) {
      throw new AppError("Case study not found.", 404);
    }

    const maxLengths: Record<keyof CaseStudyPayload, number> = {
      category: 80,
      client: 120,
      title: 160,
      challenge: 1000,
      solution: 1000,
      outcome: 240,
      image: 500,
    };

    const fields: Array<keyof CaseStudyPayload> = [
      "category",
      "client",
      "title",
      "challenge",
      "solution",
      "outcome",
      "image",
    ];
    for (const field of fields) {
      const value = req.body[field];
      if (typeof value === "string") {
        const trimmed = value.trim();
        if (field === "image") {
          study.image = validateImageUrl(trimmed);
        } else if (trimmed.length > 0) {
          assertBoundedField(field, trimmed, maxLengths[field]);
          study[field] = trimmed;
        }
      }
    }

    await study.save();

    res.status(200).json({
      success: true,
      message: "Case study updated.",
      data: {
        _id: String(study._id),
        id: study.id,
        category: study.category,
        client: study.client,
        title: study.title,
        challenge: study.challenge,
        solution: study.solution,
        outcome: study.outcome,
        image: study.image || "",
        order: study.order,
        createdAt: study.createdAt.toISOString(),
        updatedAt: study.updatedAt.toISOString(),
      },
    });
  }
);

export const deleteCaseStudy = asyncHandler(
  async (
    req: Request<{ id: string }>,
    res: Response<ApiSuccessResponse<{ deletedId: string }>>
  ): Promise<void> => {
    if (!isDatabaseConnected()) {
      const deleted = inMemoryStore.deleteCaseStudy(req.params.id);
      if (!deleted) {
        throw new AppError("Case study not found.", 404);
      }
      res.status(200).json({
        success: true,
        message: "Case study deleted.",
        data: { deletedId: req.params.id },
      });
      return;
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      throw new AppError("Invalid case study ID.", 400);
    }

    const study = await CaseStudyModel.findByIdAndDelete(req.params.id);
    if (!study) {
      throw new AppError("Case study not found.", 404);
    }

    res.status(200).json({
      success: true,
      message: "Case study deleted.",
      data: { deletedId: req.params.id },
    });
  }
);

export const getFaqs = asyncHandler(
  async (_req: Request, res: Response<ApiSuccessResponse<FaqItem[]>>): Promise<void> => {
    if (!isDatabaseConnected()) {
      res.status(200).json({
        success: true,
        data: inMemoryStore.getFaqs(),
      });
      return;
    }

    const faqs = await FaqModel.find().sort({ order: 1 }).lean();

    res.status(200).json({
      success: true,
      data: faqs.map((f) => ({
        _id: String(f._id),
        question: f.question,
        answer: f.answer,
        order: f.order,
      })),
    });
  }
);
