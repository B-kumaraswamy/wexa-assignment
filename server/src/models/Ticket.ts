// src/models/Ticket.ts
import { HydratedDocument, model, Schema, Types } from "mongoose";

// TS unions we want across the codebase
export type Category = "billing" | "tech" | "shipping" | "other";
export type TicketStatus =
  | "open"
  | "triaged"
  | "waiting_human"
  | "resolved"
  | "closed";

// Values reused by Mongoose enum
const CATEGORY_VALUES = ["billing", "tech", "shipping", "other"] as const;
const STATUS_VALUES = [
  "open",
  "triaged",
  "waiting_human",
  "resolved",
  "closed",
] as const;

// Explicit TS shape for the document
export interface TicketAttrs {
  title: string;
  description: string;
  category: Category; // <- union, not plain string
  status: TicketStatus; // <- union
  createdBy: Types.ObjectId;
  assignee?: Types.ObjectId | null;
  agentSuggestionId?: Types.ObjectId;
  attachments: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

const TicketSchema = new Schema<TicketAttrs>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },

    category: { type: String, enum: CATEGORY_VALUES, default: "other" },

    status: { type: String, enum: STATUS_VALUES, default: "open", index: true },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    assignee: { type: Schema.Types.ObjectId, ref: "User", default: null },
    agentSuggestionId: { type: Schema.Types.ObjectId, ref: "AgentSuggestion" },

    attachments: { type: [String], default: [] }, // URLs only
  },
  { timestamps: true }
);

// Types to use elsewhere
export type TicketDoc = HydratedDocument<TicketAttrs>;
export const Ticket = model<TicketAttrs>("Ticket", TicketSchema);
