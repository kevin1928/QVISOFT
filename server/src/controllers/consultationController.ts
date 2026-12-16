import type { Request, Response } from "express";
import type {
  ApiSuccessResponse,
  ConsultationRecord,
  ConsultationStatus,
  CreateConsultationPayload,
  UpdateConsultationPayload,
} from "../../../shared/types";
import { isDatabaseConnected } from "../config/db";
import { inMemoryStore } from "../data/inMemoryStore";
import { ConsultationModel, type IConsultation } from "../models/Consultation";
import { AppError, asyncHandler } from "../middleware/errorHandler";

const VALID_STATUSES: ConsultationStatus[] = [
  "new",
  "in-review",
  "scheduled",
  "archived",
];

function serializeConsultation(doc: IConsultation): ConsultationRecord {
  return {
    _id: String(doc._id),
    name: doc.name,
    email: doc.email,
    company: doc.company,
    service: doc.service,
    message: doc.message,
    status: doc.status,
    notes: doc.notes,
    userId: doc.userId ? String(doc.userId) : null,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function canAccessConsultation(
  req: Request,
  userId?: unknown | null
): boolean {
  if (!req.user) return false;
  if (req.user.role === "admin") return true;
  return Boolean(userId && String(userId) === String(req.user._id));
}

export const createConsultation = asyncHandler(
  async (
    req: Request<object, unknown, Partial<CreateConsultationPayload>>,
    res: Response<ApiSuccessResponse<ConsultationRecord>>
  ): Promise<void> => {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email =
      typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const company =
      typeof req.body.company === "string" ? req.body.company.trim() : "";
    const service =
      typeof req.body.service === "string" && req.body.service.trim()
        ? req.body.service.trim().slice(0, 120)
        : "General IT Consultation";
    const message =
      typeof req.body.message === "string" ? req.body.message.trim() : "";

    const errors: Record<string, string> = {};
    if (name.length < 2) errors.name = "Full name is required (min 2 characters).";
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      errors.email = "A valid work email address is required.";
    }
    if (message.length < 10) {
      errors.message = "Please describe your project (at least 10 characters).";
    }

    if (Object.keys(errors).length > 0) {
      throw new AppError(
        Object.values(errors)[0] || "Please complete all required fields.",
        400,
        errors
      );
    }

    if (!isDatabaseConnected()) {
      const created = inMemoryStore.createConsultation({
        name,
        email,
        company,
        service,
        message,
        userId: req.user ? String(req.user._id) : null,
      });
      res.status(201).json({
        success: true,
        message:
          "Thank you! Your consultation request has been saved. A solutions architect will respond within 1 business day.",
        data: created,
      });
      return;
    }

    const created = await ConsultationModel.create({
      name,
      email,
      company,
      service,
      message,
      status: "new",
      userId: req.user?._id ?? null,
    });

    res.status(201).json({
      success: true,
      message:
        "Thank you! Your consultation request has been saved. A solutions architect will respond within 1 business day.",
      data: serializeConsultation(created),
    });
  }
);

export const getConsultations = asyncHandler(
  async (
    req: Request,
    res: Response<ApiSuccessResponse<ConsultationRecord[]>>
  ): Promise<void> => {
    if (!req.user) {
      throw new AppError("Authentication required.", 401);
    }

    const statusParam =
      typeof req.query.status === "string" ? req.query.status.trim() : "";
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));

    if (!isDatabaseConnected()) {
      const data = inMemoryStore.getConsultations({
        userId: String(req.user._id),
        isAdmin: req.user.role === "admin",
        status:
          statusParam && VALID_STATUSES.includes(statusParam as ConsultationStatus)
            ? statusParam
            : undefined,
        page,
        limit,
      });
      res.status(200).json({ success: true, data });
      return;
    }

    const query: Record<string, unknown> = {};

    if (req.user.role !== "admin") {
      query.userId = req.user._id;
    }

    if (
      statusParam &&
      statusParam !== "all" &&
      VALID_STATUSES.includes(statusParam as ConsultationStatus)
    ) {
      query.status = statusParam;
    }

    const skip = (page - 1) * limit;

    const items = await ConsultationModel.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    res.status(200).json({
      success: true,
      data: items.map((doc) => ({
        _id: String(doc._id),
        name: doc.name,
        email: doc.email,
        company: doc.company,
        service: doc.service,
        message: doc.message,
        status: doc.status,
        notes: doc.notes,
        userId: doc.userId ? String(doc.userId) : null,
        createdAt: doc.createdAt.toISOString(),
        updatedAt: doc.updatedAt.toISOString(),
      })),
    });
  }
);

export const getConsultationById = asyncHandler(
  async (
    req: Request<{ id: string }>,
    res: Response<ApiSuccessResponse<ConsultationRecord>>
  ): Promise<void> => {
    if (!isDatabaseConnected()) {
      const doc = inMemoryStore.getConsultationById(req.params.id);
      if (!doc) {
        throw new AppError("Consultation request not found.", 404);
      }
      if (!canAccessConsultation(req, doc.userId)) {
        throw new AppError("You do not have permission to view this consultation.", 403);
      }
      res.status(200).json({ success: true, data: doc });
      return;
    }

    const doc = await ConsultationModel.findById(req.params.id);
    if (!doc) {
      throw new AppError("Consultation request not found.", 404);
    }

    if (!canAccessConsultation(req, doc.userId)) {
      throw new AppError("You do not have permission to view this consultation.", 403);
    }

    res.status(200).json({
      success: true,
      data: serializeConsultation(doc),
    });
  }
);

export const updateConsultation = asyncHandler(
  async (
    req: Request<{ id: string }, unknown, UpdateConsultationPayload>,
    res: Response<ApiSuccessResponse<ConsultationRecord>>
  ): Promise<void> => {
    if (!isDatabaseConnected()) {
      const existing = inMemoryStore.getConsultationById(req.params.id);
      if (!existing) {
        throw new AppError("Consultation request not found.", 404);
      }
      if (!canAccessConsultation(req, existing.userId)) {
        throw new AppError("You do not have permission to update this consultation.", 403);
      }
      if (typeof req.body.message === "string" && req.body.message.trim().length < 10) {
        throw new AppError("Project details must be at least 10 characters.", 400);
      }
      if (req.user?.role === "admin" && req.body.status && !VALID_STATUSES.includes(req.body.status)) {
        throw new AppError("Invalid consultation status.", 400);
      }
      const updated = inMemoryStore.updateConsultation(req.params.id, {
        ...req.body,
        isAdmin: req.user?.role === "admin",
      });
      res.status(200).json({
        success: true,
        message: "Consultation request updated.",
        data: updated!,
      });
      return;
    }

    const doc = await ConsultationModel.findById(req.params.id);
    if (!doc) {
      throw new AppError("Consultation request not found.", 404);
    }

    if (!canAccessConsultation(req, doc.userId)) {
      throw new AppError("You do not have permission to update this consultation.", 403);
    }

    if (typeof req.body.company === "string") {
      doc.company = req.body.company.trim();
    }
    if (typeof req.body.service === "string" && req.body.service.trim()) {
      doc.service = req.body.service.trim();
    }
    if (typeof req.body.message === "string") {
      const trimmed = req.body.message.trim();
      if (trimmed.length < 10) {
        throw new AppError("Project details must be at least 10 characters.", 400);
      }
      doc.message = trimmed;
    }

    if (req.user?.role === "admin") {
      if (req.body.status) {
        if (!VALID_STATUSES.includes(req.body.status)) {
          throw new AppError("Invalid consultation status.", 400);
        }
        doc.status = req.body.status;
      }
      if (typeof req.body.notes === "string") {
        doc.notes = req.body.notes.trim();
      }
    } else if (req.body.status && req.body.status === "archived") {
      doc.status = "archived";
    }

    await doc.save();

    res.status(200).json({
      success: true,
      message: "Consultation request updated.",
      data: serializeConsultation(doc),
    });
  }
);

export const deleteConsultation = asyncHandler(
  async (
    req: Request<{ id: string }>,
    res: Response<ApiSuccessResponse<{ deletedId: string }>>
  ): Promise<void> => {
    if (!isDatabaseConnected()) {
      const existing = inMemoryStore.getConsultationById(req.params.id);
      if (!existing) {
        throw new AppError("Consultation request not found.", 404);
      }
      if (!canAccessConsultation(req, existing.userId)) {
        throw new AppError("You do not have permission to delete this consultation.", 403);
      }
      inMemoryStore.deleteConsultation(req.params.id);
      res.status(200).json({
        success: true,
        message: "Consultation request deleted.",
        data: { deletedId: req.params.id },
      });
      return;
    }

    const doc = await ConsultationModel.findById(req.params.id);
    if (!doc) {
      throw new AppError("Consultation request not found.", 404);
    }

    if (!canAccessConsultation(req, doc.userId)) {
      throw new AppError("You do not have permission to delete this consultation.", 403);
    }

    await doc.deleteOne();

    res.status(200).json({
      success: true,
      message: "Consultation request deleted.",
      data: { deletedId: req.params.id },
    });
  }
);
