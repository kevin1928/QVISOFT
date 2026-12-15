import mongoose, { Document, Schema } from "mongoose";

export interface IFaq extends Document {
  question: string;
  answer: string;
  order: number;
}

const faqSchema = new Schema<IFaq>(
  {
    question: { type: String, required: true, unique: true, trim: true },
    answer: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const FaqModel = mongoose.model<IFaq>("Faq", faqSchema);
