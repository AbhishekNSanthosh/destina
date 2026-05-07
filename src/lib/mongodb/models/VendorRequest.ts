import mongoose, { Schema, model, models, type Document } from "mongoose";
import type { VendorRequestStatus } from "@/types";

export interface IVendorDocument {
  type: "gst" | "pan" | "aadhaar" | "business_license" | "other";
  url: string;
  name: string;
  uploadedAt: Date;
}

export interface IVendorRequestDoc extends Document {
  userId: string;
  businessName: string;
  businessType: "hotel" | "restaurant" | "tour_operator" | "other";
  description: string;
  address: string;
  district: string;
  state: string;
  contactPhone: string;
  contactEmail: string;
  website?: string;
  documents: IVendorDocument[];
  status: VendorRequestStatus;
  adminNote?: string;
  reviewedBy?: string;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const VendorDocumentSchema = new Schema<IVendorDocument>(
  {
    type: {
      type: String,
      enum: ["gst", "pan", "aadhaar", "business_license", "other"],
      required: true,
    },
    url: { type: String, required: true },
    name: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const VendorRequestSchema = new Schema<IVendorRequestDoc>(
  {
    userId: { type: String, required: true, index: true },
    businessName: { type: String, required: true, maxlength: 200 },
    businessType: {
      type: String,
      enum: ["hotel", "restaurant", "tour_operator", "other"],
      required: true,
    },
    description: { type: String, required: true, maxlength: 2000 },
    address: { type: String, required: true, maxlength: 500 },
    district: { type: String, required: true },
    state: { type: String, required: true },
    contactPhone: { type: String, required: true, maxlength: 20 },
    contactEmail: { type: String, required: true, maxlength: 200 },
    website: { type: String, maxlength: 500 },
    documents: [VendorDocumentSchema],
    status: {
      type: String,
      enum: ["pending", "under_review", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    adminNote: { type: String, maxlength: 1000 },
    reviewedBy: { type: String },
    reviewedAt: { type: Date },
  },
  { timestamps: true, versionKey: false }
);

VendorRequestSchema.index({ status: 1, createdAt: -1 });

export const VendorRequest: mongoose.Model<IVendorRequestDoc> =
  (models.VendorRequest as mongoose.Model<IVendorRequestDoc>) ??
  model<IVendorRequestDoc>("VendorRequest", VendorRequestSchema);
