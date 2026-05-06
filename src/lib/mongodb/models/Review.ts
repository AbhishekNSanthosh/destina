import { Schema, model, models, type Document } from "mongoose";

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
  isVerified: boolean;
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
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false }
);

ReviewSchema.index({ placeId: 1, createdAt: -1 });
// one review per user per place
ReviewSchema.index({ userId: 1, placeId: 1 }, { unique: true });

export const Review =
  models.Review ?? model<IReviewDoc>("Review", ReviewSchema);
