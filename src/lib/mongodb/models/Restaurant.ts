import mongoose, { Schema, model, models, type Document } from "mongoose";

export interface IRestaurantDoc extends Document {
  name: string;
  placeId: Schema.Types.ObjectId;
  description: string;
  address: string;
  cuisine: string[];
  priceRange: "budget" | "mid" | "fine" | "luxury";
  images: string[];
  contactPhone: string;
  rating: number;
  reviewCount: number;
  openingHours: string;
  location: { type: "Point"; coordinates: [number, number] };
  coordinates?: { lat: number; lng: number };
  vendorId?: string;
  isActive: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const RestaurantSchema = new Schema<IRestaurantDoc>(
  {
    name: { type: String, required: true, maxlength: 200 },
    placeId: { type: Schema.Types.ObjectId, ref: "Place", required: true, index: true },
    description: { type: String, required: true, maxlength: 3000 },
    address: { type: String, required: true, maxlength: 500 },
    cuisine: [{ type: String, maxlength: 100 }],
    priceRange: {
      type: String,
      enum: ["budget", "mid", "fine", "luxury"],
      required: true,
    },
    images: [{ type: String }],
    contactPhone: { type: String, required: true, maxlength: 20 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    openingHours: { type: String, default: "" },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], default: [0, 0] },
    },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number },
    },
    vendorId: { type: String, index: true, sparse: true },
    isActive: { type: Boolean, default: true, index: true },
    createdBy: { type: String, required: true },
  },
  { timestamps: true, versionKey: false }
);

RestaurantSchema.index({ placeId: 1, isActive: 1 });
RestaurantSchema.index({ name: "text", description: "text" });
RestaurantSchema.index({ location: "2dsphere" });

export const Restaurant: mongoose.Model<IRestaurantDoc> =
  (models.Restaurant as mongoose.Model<IRestaurantDoc>) ?? model<IRestaurantDoc>("Restaurant", RestaurantSchema);
