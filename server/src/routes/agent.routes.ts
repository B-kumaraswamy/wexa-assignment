import { Router } from "express";
import {
  getLatestSuggestion,
  retriageTicket,
} from "../controllers/agent.controller";
import { requireAuth, requireRole } from "../middleware/auth";

export const agentRouter = Router();

agentRouter.get(
  "/suggestions/:ticketId",
  requireAuth,
  requireRole("admin", "agent"),
  getLatestSuggestion
);

agentRouter.post(
  "/triage/:ticketId",
  requireAuth,
  requireRole("admin", "agent"),
  retriageTicket
);
