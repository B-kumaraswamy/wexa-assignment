import mongoose, { InferSchemaType, Schema } from "mongoose";

const ArticleSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true },
    tags: { type: [String], default: [] },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      index: true,
    },
  },
  { timestamps: { updatedAt: true, createdAt: false } }
);

// Text index to enable keyword search (minimum requirement)
ArticleSchema.index({ title: "text", body: "text", tags: "text" });

export type ArticleDoc = InferSchemaType<typeof ArticleSchema>;
export const Article = mongoose.model("Article", ArticleSchema);
