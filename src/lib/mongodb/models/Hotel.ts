import mongoose, { Schema, model, models, type Document } from "mongoose";

export interface IHotelDoc extends Document {
  name: string;
  placeId: Schema.Types.ObjectId;
  description: string;
  address: string;
  starRating: number;
  pricePerNight: number;
  amenities: string[];
  images: string[];
  contactPhone: string;
  contactEmail: string;
  website?: string;
  rating: number;
  reviewCount: number;
  location: { type: "Point"; coordinates: [number, number] };
  coordinates?: { lat: number; lng: number };
  vendorId?: string;
  isActive: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const HotelSchema = new Schema<IHotelDoc>(
  {
    name: { type: String, required: true, maxlength: 200 },
    placeId: { type: Schema.Types.ObjectId, ref: "Place", required: true, index: true },
    description: { type: String, required: true, maxlength: 3000 },
    address: { type: String, required: true, maxlength: 500 },
    starRating: { type: Number, required: true, min: 1, max: 5 },
    pricePerNight: { type: Number, required: true, min: 0 },
    amenities: [{ type: String, maxlength: 100 }],
    images: [{ type: String }],
    contactPhone: { type: String, required: true, maxlength: 20 },
    contactEmail: { type: String, required: true, maxlength: 200, lowercase: true },
    website: { type: String },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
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

HotelSchema.index({ placeId: 1, isActive: 1 });
HotelSchema.index({ name: "text", description: "text" });
HotelSchema.index({ location: "2dsphere" });

export const Hotel: mongoose.Model<IHotelDoc> =
  (models.Hotel as mongoose.Model<IHotelDoc>) ?? model<IHotelDoc>("Hotel", HotelSchema);
