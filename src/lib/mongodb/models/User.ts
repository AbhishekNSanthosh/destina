import { Schema, model, models, type Document, type Model } from "mongoose";
import type { UserRole, AuthProvider } from "@/types";

export interface IUserDoc extends Document {
  firebaseUID: string;
  name: string;
  email: string | null;
  phoneNumber: string | null;
  photoURL: string | null;
  role: UserRole;
  provider: AuthProvider;
  emailVerified: boolean;
  isAnonymous: boolean;
  isDisabled: boolean;
  loginHistory: { ip: string; ua: string; at: Date }[];
  lastLoginAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUserDoc>(
  {
    firebaseUID: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, maxlength: 120 },
    email: { type: String, default: null, lowercase: true, sparse: true },
    phoneNumber: { type: String, default: null, sparse: true },
    photoURL: { type: String, default: null },
    role: {
      type: String,
      enum: ["user", "vendor", "admin"] as UserRole[],
      default: "user",
    },
    provider: {
      type: String,
      enum: ["google", "email", "phone", "github", "facebook", "anonymous"] as AuthProvider[],
      required: true,
    },
    emailVerified: { type: Boolean, default: false },
    isAnonymous: { type: Boolean, default: false },
    isDisabled: { type: Boolean, default: false },
    loginHistory: [
      {
        ip: String,
        ua: String,
        at: { type: Date, default: Date.now },
      },
    ],
    lastLoginAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Sanitise output — never return login history or internal flags to clients
UserSchema.set("toJSON", {
  transform(_doc, ret) {
    const r = ret as unknown as Record<string, unknown>;
    delete r.loginHistory;
    delete r.isDisabled;
    delete r.__v;
    return ret;
  },
});

export const User: Model<IUserDoc> = models.User ?? model<IUserDoc>("User", UserSchema);
