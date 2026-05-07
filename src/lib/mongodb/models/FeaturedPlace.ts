import mongoose, { Schema, model, models, type Document, Types } from "mongoose";

export interface IFeaturedPlaceDoc extends Document {
  placeId: Types.ObjectId;
  priority: number;
  badge?: string;
  badgeColor?: string;
  isActive: boolean;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const FeaturedPlaceSchema = new Schema<IFeaturedPlaceDoc>(
  {
    placeId: { type: Schema.Types.ObjectId, ref: "Place", required: true },
    priority: { type: Number, default: 0, index: true },
    badge: { type: String, maxlength: 50 },
    badgeColor: { type: String, maxlength: 100 },
    isActive: { type: Boolean, default: true, index: true },
    expiresAt: { type: Date },
  },
  { timestamps: true, versionKey: false }
);

FeaturedPlaceSchema.index({ isActive: 1, priority: -1 });

export const FeaturedPlace: mongoose.Model<IFeaturedPlaceDoc> =
  (models.FeaturedPlace as mongoose.Model<IFeaturedPlaceDoc>) ??
  model<IFeaturedPlaceDoc>("FeaturedPlace", FeaturedPlaceSchema);
