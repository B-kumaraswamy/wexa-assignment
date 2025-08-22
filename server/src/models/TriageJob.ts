// src/models/TriageJob.ts
import { Schema, model } from "mongoose";

const schema = new Schema(
  {
    ticketId: { type: Schema.Types.ObjectId, ref: "Ticket", index: true },
    idemKey: { type: String, index: true }, // from header "Idempotency-Key"
    status: { type: String, enum: ["started", "done"], default: "started" },
  },
  { timestamps: true }
);

schema.index({ ticketId: 1, idemKey: 1 }, { unique: true });

export const TriageJob = model("TriageJob", schema);
