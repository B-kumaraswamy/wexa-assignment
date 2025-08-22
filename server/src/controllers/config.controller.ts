// controllers/config.controller.ts
import { Request, Response } from "express";
import { z } from "zod";
import { Config } from "../models/Config";

export const UpdateSchema = z.object({
  autoCloseEnabled: z.boolean().optional(),
  confidenceThreshold: z.number().min(0).max(1).optional(),
  slaHours: z.number().min(1).max(168).optional(),
});

export async function getConfig(_req: Request, res: Response) {
  // always return a doc (also fixes null on fresh DBs)
  const cfg = await Config.findOneAndUpdate({}, {}, { upsert: true, new: true }).lean();
  return res.json(cfg);
}

export async function updateConfig(req: Request, res: Response) {
  // req.body is already validated by middleware
  const data = req.body as z.infer<typeof UpdateSchema>;
  const cfg = await Config.findOneAndUpdate({}, data, { new: true, upsert: true });
  return res.json(cfg);
}
