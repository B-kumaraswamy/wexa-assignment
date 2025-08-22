import { Request, Response } from "express";
import { Types } from "mongoose";
import { z } from "zod";
import { Ticket } from "../models/Ticket";
import { auditLog } from "../services/audit";
import { runTriage } from "../services/triage/stateMachine";

const CreateSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(3),
  attachments: z.array(z.string().url()).optional().default([]),
});

const ListSchema = z.object({
  status: z
    .enum(["open", "triaged", "waiting_human", "resolved", "closed"])
    .optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(10),
});

const AssignSchema = z.object({
  assigneeId: z.string().refine(Types.ObjectId.isValid, "Invalid user id"),
});

const ReplySchema = z.object({
  message: z.string().min(3),
  action: z.enum(["resolve", "close"]).default("resolve"),
});

// POST /tickets
export async function createTicket(req: Request, res: Response) {
  const body = CreateSchema.parse(req.body);
  const user = (req as any).user as { sub: string };
  const doc = await Ticket.create({
    title: body.title,
    description: body.description,
    attachments: body.attachments,
    createdBy: user.sub,
  });

  // Audit: ticket created (actor = user)
  await auditLog({
    ticketId: doc._id.toString(),
    actor: "user",
    action: "TICKET_CREATED",
    meta: { title: doc.title },
  });

  // (Step 9) triage will create its own traceId and append multiple steps.

  // Step 9: trigger async triage here (fire-and-forget)
  // void triageTicket(doc._id)  // to be implemented in Step 9
  runTriage(doc._id.toString()).catch((e) => {
    // don't crash request path if triage fails
    req.log?.error?.(e) ?? console.error("triage failed", e);
  });

  return res.status(201).json(doc);
}

// GET /tickets
export async function listTickets(req: Request, res: Response) {
  const { status, page, limit } = ListSchema.parse(req.query);
  const user = (req as any).user as {
    sub: string;
    role: "admin" | "agent" | "user";
  };

  const filter: any = {};
  if (status) filter.status = status;
  // user sees own; agent/admin see all
  if (user.role === "user") filter.createdBy = user.sub;

  const [items, total] = await Promise.all([
    Ticket.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Ticket.countDocuments(filter),
  ]);

  return res.json({ items, page, limit, total });
}

// GET /tickets/:id
export async function getTicket(req: Request, res: Response) {
  const id = req.params.id;
  if (!Types.ObjectId.isValid(id))
    return res.status(400).json({ error: "BAD_ID" });

  const user = (req as any).user as {
    sub: string;
    role: "admin" | "agent" | "user";
  };
  const doc = await Ticket.findById(id).lean();
  if (!doc) return res.status(404).json({ error: "NOT_FOUND" });

  if (user.role === "user" && String(doc.createdBy) !== user.sub) {
    return res.status(403).json({ error: "FORBIDDEN" });
  }
  return res.json(doc);
}

// POST /tickets/:id/assign (admin/agent)
export async function assignTicket(req: Request, res: Response) {
  const id = req.params.id;
  if (!Types.ObjectId.isValid(id))
    return res.status(400).json({ error: "BAD_ID" });
  const { assigneeId } = AssignSchema.parse(req.body);

  const doc = await Ticket.findByIdAndUpdate(
    id,
    { assignee: assigneeId, status: "waiting_human" },
    { new: true }
  );
  if (!doc) return res.status(404).json({ error: "NOT_FOUND" });

  await auditLog({
    ticketId: doc._id.toString(),
    actor: "agent",
    action: "ASSIGNED_TO_HUMAN",
    meta: { assigneeId },
  });
  return res.json(doc);
}

// POST /tickets/:id/reply (agent/ admin)
export async function replyToTicket(req: Request, res: Response) {
  const id = req.params.id;
  if (!Types.ObjectId.isValid(id))
    return res.status(400).json({ error: "BAD_ID" });
  const { message, action } = ReplySchema.parse(req.body);

  const nextStatus = action === "close" ? "closed" : "resolved";
  const doc = await Ticket.findByIdAndUpdate(
    id,
    { status: nextStatus },
    { new: true }
  );
  if (!doc) return res.status(404).json({ error: "NOT_FOUND" });

  await auditLog({
    ticketId: doc._id.toString(),
    actor: "agent",
    action: "REPLY_SENT",
    meta: { message, finalStatus: nextStatus },
  });
  return res.json({ ticket: doc, message });
}
