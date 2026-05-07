import mongoose, { Schema, model, models, type Document } from "mongoose";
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
  cancellationReason?: string;
  cancelledAt?: Date;
  refundAmount?: number;
  vendorId?: string;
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
      enum: ["pending", "confirmed", "cancelled", "completed", "expired"] as BookingStatus[],
      default: "pending",
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "refunded", "failed", "partial_refund"] as PaymentStatus[],
      default: "pending",
    },
    paymentId: { type: String },
    razorpayOrderId: { type: String },
    cancellationReason: { type: String, maxlength: 500 },
    cancelledAt: { type: Date },
    refundAmount: { type: Number, min: 0 },
    vendorId: { type: String, index: true, sparse: true },
    specialRequests: { type: String, maxlength: 1000 },
  },
  { timestamps: true, versionKey: false }
);

BookingSchema.index({ userId: 1, createdAt: -1 });
BookingSchema.index({ vendorId: 1, createdAt: -1 });

export const Booking: mongoose.Model<IBookingDoc> =
  (models.Booking as mongoose.Model<IBookingDoc>) ?? model<IBookingDoc>("Booking", BookingSchema);
