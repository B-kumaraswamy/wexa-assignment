import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import {
  assignTicket,
  createTicket,
  getTicket,
  listTickets,
  replyToTicket,
} from "../controllers/tickets.controller";
import { requireAuth, requireRole } from "../middleware/auth";
import { validate } from "../middleware/validate";
const mutateRL = rateLimit({ windowMs: 60_000, max: 120 });

export const ticketsRouter = Router();

const CreateSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  attachments: z.array(z.string().url()).optional(),
});
const AssignSchema = z.object({ assigneeId: z.string() });
const ReplySchema = z.object({
  message: z.string().min(3),
  action: z.enum(["resolve", "close"]).optional(),
});

// create (user)
ticketsRouter.post(
  "/",
  requireAuth,
  mutateRL,
  validate(CreateSchema),
  createTicket
);

// list (user sees own; agent/admin see all)
ticketsRouter.get("/", requireAuth, listTickets);

// detail
ticketsRouter.get("/:id", requireAuth, getTicket);

// assign (admin/agent)
ticketsRouter.post(
  "/:id/assign",
  requireAuth,
  mutateRL,
  requireRole("admin", "agent"),
  validate(AssignSchema),
  assignTicket
);

// reply (admin/agent)
ticketsRouter.post(
  "/:id/reply",
  requireAuth,
  mutateRL,
  requireRole("admin", "agent"),
  validate(ReplySchema),
  replyToTicket
);
