import mongoose, { InferSchemaType, Schema } from "mongoose";

const AuditLogSchema = new Schema(
  {
    ticketId: {
      type: Schema.Types.ObjectId,
      ref: "Ticket",
      required: true,
      index: true,
    },
    traceId: { type: String, required: true, index: true },
    actor: { type: String, enum: ["system", "agent", "user"], required: true },
    action: {
      type: String,
      enum: [
        "TICKET_CREATED",
        "AGENT_CLASSIFIED",
        "KB_RETRIEVED",
        "DRAFT_GENERATED",
        "AUTO_CLOSED",
        "ASSIGNED_TO_HUMAN",
        "REPLY_SENT",
      ],
      required: true,
    },
    meta: { type: Schema.Types.Mixed, default: {} }, // meta: A dynamic field used to store extra or optional data of any type (e.g., object, array, string, number).
    timestamp: { type: Date, default: () => new Date(), index: true },
  },
  { versionKey: false } // Disables the __v version key field from being added to documents in MongoDB
);

export type AuditLogDoc = InferSchemaType<typeof AuditLogSchema>;
export const AuditLog = mongoose.model("AuditLog", AuditLogSchema);
