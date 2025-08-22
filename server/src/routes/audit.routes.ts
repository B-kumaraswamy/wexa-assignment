import { Router } from "express";
import { getTicketAudit } from "../controllers/audit.controller";
import { requireAuth } from "../middleware/auth";
import { Ticket } from "../models/Ticket";

export const auditRouter = Router();

// Any authenticated user can see audit for their own tickets.
// Agents/Admins can see any ticket's audit.
auditRouter.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const user = (req as any).user as {
      sub: string;
      role: "admin" | "agent" | "user";
    };
    const id = req.params.id;

    const t = await Ticket.findById(id).select("createdBy").lean();
    if (!t) return res.status(404).json({ error: "NOT_FOUND" });

    if (user.role === "user" && String(t.createdBy) !== user.sub) {
      return res.status(403).json({ error: "FORBIDDEN" });
    }
    return getTicketAudit(req, res);
  } catch (e) {
    next(e);
  }
});
