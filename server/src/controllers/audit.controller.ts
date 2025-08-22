import { Request, Response } from "express";
import { Types } from "mongoose";
import { getAuditTimeline } from "../services/audit";

export async function getTicketAudit(req: Request, res: Response) {
  const { id } = req.params;
  if (!Types.ObjectId.isValid(id))
    return res.status(400).json({ error: "BAD_ID" });
  const timeline = await getAuditTimeline(id);
  return res.json({ timeline });
}
