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
    },
    client: {
      type: String,
      required: [true, "Client label is required"],
      trim: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    challenge: {
      type: String,
      required: [true, "Challenge description is required"],
      trim: true,
    },
    solution: {
      type: String,
      required: [true, "Solution description is required"],
      trim: true,
    },
    outcome: {
      type: String,
      required: [true, "Measured outcome is required"],
      trim: true,
    },
    image: {
      type: String,
      trim: true,
      default: "",
    },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

caseStudySchema.index({ order: 1, createdAt: -1 });

export const CaseStudyModel = mongoose.model<ICaseStudy>("CaseStudy", caseStudySchema);
