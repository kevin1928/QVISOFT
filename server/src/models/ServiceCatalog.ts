import mongoose, { Document, Schema } from "mongoose";
import type { CatalogIconType, ServiceCategory } from "../../../shared/types";

export interface IServiceCatalog extends Document {
  number: string;
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: ServiceCategory;
  icon: CatalogIconType;
  order: number;
}

const serviceCatalogSchema = new Schema<IServiceCatalog>(
  {
    number: { type: String, required: true, trim: true },
    id: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ["Engineering & QA", "Design & Digital Growth", "Security & IT Operations"],
    },
    icon: {
      type: String,
      required: true,
      enum: [
        "globe",
        "smartphone",
        "layout",
        "palette",
        "megaphone",
        "search",
        "shield",
        "bug",
        "headset",
        "database",
        "network",
        "video",
      ],
    },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

serviceCatalogSchema.index({ category: 1, order: 1 });

export const ServiceCatalog = mongoose.model<IServiceCatalog>(
  "ServiceCatalog",
  serviceCatalogSchema
);
