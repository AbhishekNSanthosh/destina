import { Schema, model, models, type Document } from "mongoose";
import type { BookingStatus, PaymentStatus } from "@/types";

export interface IBookingDoc extends Document {
  userId: string;
  placeId: Schema.Types.ObjectId;
  hotelId?: Schema.Types.ObjectId;
  checkIn: Date;
  checkOut: Date;
  guests: number;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentId?: string;
  razorpayOrderId?: string;
  specialRequests?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBookingDoc>(
  {
    userId: { type: String, required: true, index: true },
    placeId: { type: Schema.Types.ObjectId, ref: "Place", required: true },
    hotelId: { type: Schema.Types.ObjectId, ref: "Hotel" },
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    guests: { type: Number, required: true, min: 1, max: 50 },
    totalAmount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"] as BookingStatus[],
      default: "pending",
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "refunded", "failed"] as PaymentStatus[],
      default: "pending",
    },
    paymentId: { type: String },
    razorpayOrderId: { type: String },
    specialRequests: { type: String, maxlength: 1000 },
  },
  { timestamps: true, versionKey: false }
);

BookingSchema.index({ userId: 1, createdAt: -1 });

export const Booking =
  models.Booking ?? model<IBookingDoc>("Booking", BookingSchema);
