import mongoose, { Schema, model, models, type Document } from "mongoose";

export interface ITestimonialDoc extends Document {
  name: string;
  location: string;
  avatarInitials: string;
  avatarGradient: string;
  text: string;
  tripType: string;
  rating: number;
  isActive: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const TestimonialSchema = new Schema<ITestimonialDoc>(
  {
    name: { type: String, required: true, maxlength: 100 },
    location: { type: String, required: true, maxlength: 100 },
    avatarInitials: { type: String, required: true, maxlength: 4 },
    avatarGradient: { type: String, required: true },
    text: { type: String, required: true, maxlength: 1000 },
    tripType: { type: String, required: true, maxlength: 100 },
    rating: { type: Number, required: true, min: 1, max: 5 },
    isActive: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false }
);

TestimonialSchema.index({ isActive: 1, order: 1 });

export const Testimonial: mongoose.Model<ITestimonialDoc> =
  (models.Testimonial as mongoose.Model<ITestimonialDoc>) ??
  model<ITestimonialDoc>("Testimonial", TestimonialSchema);
