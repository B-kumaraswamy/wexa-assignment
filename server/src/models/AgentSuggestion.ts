import mongoose, { InferSchemaType, Schema } from "mongoose";

const AgentSuggestionSchema = new Schema(
  {
    ticketId: {
      type: Schema.Types.ObjectId,
      ref: "Ticket",
      required: true,
      index: true,
    },
    predictedCategory: {
      type: String,
      enum: ["billing", "tech", "shipping", "other"],
      required: true,
    },
    articleIds: { type: [Schema.Types.ObjectId], ref: "Article", default: [] },
    draftReply: { type: String, required: true },
    confidence: { type: Number, min: 0, max: 1, required: true },
    autoClosed: { type: Boolean, default: false },
    modelInfo: {
      provider: { type: String, default: "stub" },
      model: { type: String, default: "" },
      promptVersion: { type: String, default: "v1" },
      latencyMs: { type: Number, default: 0 },
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export type AgentSuggestionDoc = InferSchemaType<typeof AgentSuggestionSchema>;
export const AgentSuggestion = mongoose.model(
  "AgentSuggestion",
  AgentSuggestionSchema
);
