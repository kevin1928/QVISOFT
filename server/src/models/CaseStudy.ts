import mongoose, { Document, Schema } from "mongoose";

export interface ICaseStudy extends Document {
  id: string;
  category: string;
  client: string;
  title: string;
  challenge: string;
  solution: string;
  outcome: string;
  image?: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const caseStudySchema = new Schema<ICaseStudy>(
  {
    id: { type: String, required: true, unique: true, trim: true },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
      maxlength: [80, "Category cannot exceed 80 characters"],
    },
    client: {
      type: String,
      required: [true, "Client label is required"],
      trim: true,
      maxlength: [120, "Client label cannot exceed 120 characters"],
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [160, "Title cannot exceed 160 characters"],
    },
    challenge: {
      type: String,
      required: [true, "Challenge description is required"],
      trim: true,
      maxlength: [1000, "Challenge description cannot exceed 1000 characters"],
    },
    solution: {
      type: String,
      required: [true, "Solution description is required"],
      trim: true,
      maxlength: [1000, "Solution description cannot exceed 1000 characters"],
    },
    outcome: {
      type: String,
      required: [true, "Measured outcome is required"],
      trim: true,
      maxlength: [240, "Outcome cannot exceed 240 characters"],
    },
    image: {
      type: String,
      trim: true,
      maxlength: [500, "Image path cannot exceed 500 characters"],
      default: "",
    },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

caseStudySchema.index({ order: 1, createdAt: -1 });

export const CaseStudyModel = mongoose.model<ICaseStudy>("CaseStudy", caseStudySchema);
