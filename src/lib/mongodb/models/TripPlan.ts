import mongoose, { Schema, model, models, type Document, Types } from "mongoose";

export interface ITripDayPlace {
  placeId: Types.ObjectId;
  placeName: string;
  placeImage?: string;
  order: number;
  duration?: string;
  activities: string[];
  notes?: string;
  hotelId?: Types.ObjectId;
  restaurantIds?: Types.ObjectId[];
}

export interface ITripDay {
  day: number;
  date: Date;
  title: string;
  places: ITripDayPlace[];
  notes?: string;
}

export interface ITripPlanDoc extends Document {
  userId: string;
  title: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  days: ITripDay[];
  totalBudget: number;
  estimatedCost: number;
  isPublic: boolean;
  shareToken?: string;
  collaborators: string[];
  coverImage?: string;
  status: "draft" | "confirmed" | "completed";
  createdAt: Date;
  updatedAt: Date;
}

const TripDayPlaceSchema = new Schema<ITripDayPlace>(
  {
    placeId: { type: Schema.Types.ObjectId, ref: "Place", required: true },
    placeName: { type: String, required: true },
    placeImage: String,
    order: { type: Number, required: true },
    duration: String,
    activities: [{ type: String, maxlength: 200 }],
    notes: { type: String, maxlength: 500 },
    hotelId: { type: Schema.Types.ObjectId, ref: "Hotel" },
    restaurantIds: [{ type: Schema.Types.ObjectId, ref: "Restaurant" }],
  },
  { _id: false }
);

const TripDaySchema = new Schema<ITripDay>(
  {
    day: { type: Number, required: true },
    date: { type: Date, required: true },
    title: { type: String, required: true, maxlength: 200 },
    places: [TripDayPlaceSchema],
    notes: { type: String, maxlength: 1000 },
  },
  { _id: false }
);

const TripPlanSchema = new Schema<ITripPlanDoc>(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true, maxlength: 200 },
    description: { type: String, maxlength: 1000 },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    days: [TripDaySchema],
    totalBudget: { type: Number, default: 0, min: 0 },
    estimatedCost: { type: Number, default: 0, min: 0 },
    isPublic: { type: Boolean, default: false },
    shareToken: { type: String, unique: true, sparse: true },
    collaborators: [{ type: String }],
    coverImage: String,
    status: {
      type: String,
      enum: ["draft", "confirmed", "completed"],
      default: "draft",
    },
  },
  { timestamps: true, versionKey: false }
);

TripPlanSchema.index({ userId: 1, createdAt: -1 });
TripPlanSchema.index({ isPublic: 1, status: 1 });

export const TripPlan: mongoose.Model<ITripPlanDoc> =
  (models.TripPlan as mongoose.Model<ITripPlanDoc>) ?? model<ITripPlanDoc>("TripPlan", TripPlanSchema);
