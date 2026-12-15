import mongoose, { Document, Schema, Types } from "mongoose";
import type { ConsultationStatus } from "../../../shared/types";

export interface IConsultation extends Document {
  name: string;
  email: string;
  company: string;
  service: string;
  message: string;
  status: ConsultationStatus;
  notes: string;
  userId?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const consultationSchema = new Schema<IConsultation>(
  {
    name: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Full name must be at least 2 characters"],
      maxlength: [100, "Full name cannot exceed 100 characters"],
    },
    email: {
      type: String,
      required: [true, "Work email is required"],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    company: {
      type: String,
      trim: true,
      maxlength: [120, "Company name cannot exceed 120 characters"],
      default: "",
    },
    service: {
      type: String,
      required: [true, "Service of interest is required"],
      trim: true,
      default: "General IT Consultation",
    },
    message: {
      type: String,
      required: [true, "Project details are required"],
      trim: true,
      minlength: [10, "Please provide at least 10 characters describing your request"],
      maxlength: [2500, "Message cannot exceed 2500 characters"],
    },
    status: {
      type: String,
      enum: ["new", "in-review", "scheduled", "archived"],
      default: "new",
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Notes cannot exceed 1000 characters"],
      default: "",
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

consultationSchema.index({ email: 1, createdAt: -1 });
consultationSchema.index({ userId: 1, createdAt: -1 });
consultationSchema.index({ status: 1, createdAt: -1 });

export const ConsultationModel = mongoose.model<IConsultation>(
  "Consultation",
  consultationSchema
);
