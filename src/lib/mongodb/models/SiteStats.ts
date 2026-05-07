import mongoose, { Schema, model, models, type Document } from "mongoose";

export interface ISiteStatsDoc extends Document {
  key: string;
  value: number;
  label: string;
  icon: string;
  updatedAt: Date;
}

const SiteStatsSchema = new Schema<ISiteStatsDoc>(
  {
    key: { type: String, required: true, unique: true },
    value: { type: Number, required: true, default: 0 },
    label: { type: String, required: true },
    icon: { type: String, required: true },
  },
  { timestamps: true, versionKey: false }
);

export const SiteStats: mongoose.Model<ISiteStatsDoc> =
  (models.SiteStats as mongoose.Model<ISiteStatsDoc>) ?? model<ISiteStatsDoc>("SiteStats", SiteStatsSchema);
