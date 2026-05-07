import mongoose, { Schema, model, models, type Document } from "mongoose";

export interface IReviewDoc extends Document {
  userId: string;
  userName: string;
  userPhoto: string | null;
  placeId: Schema.Types.ObjectId;
  rating: number;
  title: string;
  body: string;
  images: string[];
  helpful: number;
  helpfulVoters: string[];
  isVerified: boolean;
  isModerated: boolean;
  isFlagged: boolean;
  flagCount: number;
  flaggedBy: string[];
  moderationStatus: "pending" | "approved" | "rejected";
  moderationNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReviewDoc>(
  {
    userId: { type: String, required: true, index: true },
    userName: { type: String, required: true, maxlength: 120 },
    userPhoto: { type: String, default: null },
    placeId: { type: Schema.Types.ObjectId, ref: "Place", required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true, maxlength: 200 },
    body: { type: String, required: true, maxlength: 3000 },
    images: [{ type: String }],
    helpful: { type: Number, default: 0, min: 0 },
    helpfulVoters: [{ type: String }],
    isVerified: { type: Boolean, default: false },
    isModerated: { type: Boolean, default: false },
    isFlagged: { type: Boolean, default: false, index: true },
    flagCount: { type: Number, default: 0, min: 0 },
    flaggedBy: [{ type: String }],
    moderationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "approved",
      index: true,
    },
    moderationNote: { type: String, maxlength: 500 },
  },
  { timestamps: true, versionKey: false }
);

ReviewSchema.index({ placeId: 1, moderationStatus: 1, createdAt: -1 });
ReviewSchema.index({ userId: 1, placeId: 1 }, { unique: true });
ReviewSchema.index({ isFlagged: 1, moderationStatus: 1 });

export const Review: mongoose.Model<IReviewDoc> =
  (models.Review as mongoose.Model<IReviewDoc>) ?? model<IReviewDoc>("Review", ReviewSchema);
