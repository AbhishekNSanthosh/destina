import mongoose, { Schema, model, models, type Document } from "mongoose";

export interface ISearchHistoryDoc extends Document {
  userId?: string;
  sessionId?: string;
  query: string;
  resultCount: number;
  filters?: Record<string, string>;
  createdAt: Date;
}

const SearchHistorySchema = new Schema<ISearchHistoryDoc>(
  {
    userId: { type: String, index: true, sparse: true },
    sessionId: { type: String, index: true, sparse: true },
    query: { type: String, required: true, maxlength: 200 },
    resultCount: { type: Number, default: 0 },
    filters: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false }
);

SearchHistorySchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });
SearchHistorySchema.index({ query: "text" });

export const SearchHistory: mongoose.Model<ISearchHistoryDoc> =
  (models.SearchHistory as mongoose.Model<ISearchHistoryDoc>) ??
  model<ISearchHistoryDoc>("SearchHistory", SearchHistorySchema);
