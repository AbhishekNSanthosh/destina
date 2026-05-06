import { Schema, model, models, type Document } from "mongoose";
import type { PlaceCategory, PlaceImage, OpeningHours } from "@/types";

export interface IPlaceDoc extends Document {
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  state: string;
  district: string;
  city: string;
  coordinates: { lat: number; lng: number };
  category: PlaceCategory;
  tags: string[];
  images: PlaceImage[];
  coverImage: string;
  rating: number;
  reviewCount: number;
  entryFee: number | null;
  openingHours: OpeningHours;
  bestTimeToVisit: string;
  nearbyAttractions: string[];
  amenities: string[];
  isActive: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const PlaceSchema = new Schema<IPlaceDoc>(
  {
    name: { type: String, required: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true, maxlength: 5000 },
    shortDescription: { type: String, required: true, maxlength: 300 },
    state: { type: String, required: true, index: true },
    district: { type: String, required: true, index: true },
    city: { type: String, required: true },
    coordinates: {
      lat: { type: Number, required: true, min: -90, max: 90 },
      lng: { type: Number, required: true, min: -180, max: 180 },
    },
    category: {
      type: String,
      enum: [
        "heritage","nature","adventure","religious","beach",
        "hill_station","wildlife","urban","cultural",
      ] as PlaceCategory[],
      required: true,
      index: true,
    },
    tags: [{ type: String, maxlength: 50 }],
    images: [
      {
        url: { type: String, required: true },
        caption: { type: String, default: "" },
        isPrimary: { type: Boolean, default: false },
      },
    ],
    coverImage: { type: String, required: true },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    entryFee: { type: Number, default: null, min: 0 },
    openingHours: {
      monday: String,
      tuesday: String,
      wednesday: String,
      thursday: String,
      friday: String,
      saturday: String,
      sunday: String,
    },
    bestTimeToVisit: { type: String },
    nearbyAttractions: [String],
    amenities: [String],
    isActive: { type: Boolean, default: true, index: true },
    createdBy: { type: String, required: true },
  },
  { timestamps: true, versionKey: false }
);

PlaceSchema.index({ state: 1, district: 1 });
PlaceSchema.index({ name: "text", description: "text", tags: "text" });

export const Place = models.Place ?? model<IPlaceDoc>("Place", PlaceSchema);
