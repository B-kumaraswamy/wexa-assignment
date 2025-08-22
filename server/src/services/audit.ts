import { v4 as uuid } from "uuid";
import { AuditLog } from "../models/AuditLog";

/**
 * Append an audit event for a ticket.
 * If no traceId provided, one will be generated (and returned) so you can reuse it.
 */
export async function auditLog({
  ticketId,
  actor, // "system" | "agent" | "user"
  action, // "TICKET_CREATED" | "AGENT_CLASSIFIED" | ...
  meta = {},
  traceId, // optional: reuse across related steps
}: {
  ticketId: string;
  actor: "system" | "agent" | "user";
  action:
    | "TICKET_CREATED"
    | "AGENT_CLASSIFIED"
    | "KB_RETRIEVED"
    | "DRAFT_GENERATED"
    | "AUTO_CLOSED"
    | "ASSIGNED_TO_HUMAN"
    | "REPLY_SENT";
  meta?: Record<string, any>;
  traceId?: string;
}) {
  const tid = traceId || uuid();
  await AuditLog.create({
    ticketId,
    traceId: tid,
    actor,
    action,
    meta,
    timestamp: new Date(),
  });
  return tid; // so callers can reuse it for subsequent steps
}

/** Get audit timeline for a ticket (ascending by time). */
export async function getAuditTimeline(ticketId: string) {
  return AuditLog.find({ ticketId }).sort({ timestamp: 1 }).lean();
}
