import { Request, Response } from "express";
import mongoose, { Types } from "mongoose";
import { AgentSuggestion } from "../models/AgentSuggestion";
import { TriageJob } from "../models/TriageJob";
import { runTriage } from "../services/triage/stateMachine";
import { withRetry, withTimeout } from "../utils/reliability";
// (Step 9) We'll implement this and import it:

export async function getLatestSuggestion(req: Request, res: Response) {
  const { ticketId } = req.params;
  if (!Types.ObjectId.isValid(ticketId))
    return res.status(400).json({ error: "BAD_ID" });

  const suggestion = await AgentSuggestion.findOne({ ticketId })
    .sort({ createdAt: -1 })
    .populate("articleIds", "title") // so UI sees KB titles
    .lean();

  if (!suggestion) return res.status(404).json({ error: "NO_SUGGESTION" });
  return res.json({ suggestion });
}

// export async function retriageTicket(req: Request, res: Response) {
//   const { ticketId } = req.params;
//   if (!Types.ObjectId.isValid(ticketId)) {
//     return res.status(400).json({ error: "BAD_ID" });
//   }

//   const idemKey = (req.get("Idempotency-Key") || "").trim();

//   if (idemKey) {
//     try {
//       await TriageJob.create({ ticketId, idemKey, status: "started" });
//     } catch {
//       return res.status(202).json({ queued: true, deduped: true, ticketId });
//     }
//   }

//   // fire-and-forget with timeout + single retry
//   (async () => {
//     try {
//       await withRetry(() => withTimeout(runTriage(ticketId), 10_000), {
//         retries: 1,
//         delayMs: 300,
//       });
//       if (idemKey)
//         await TriageJob.updateOne({ ticketId, idemKey }, { status: "done" });
//     } catch (e: any) {
//       console.error("retriage failed:", e?.message || e);
//       // optional: mark failed / clean up lock after TTL
//     }
//   })();

//   return res.status(202).json({ queued: true, ticketId });
// }

export async function retriageTicket(req: Request, res: Response) {
  const { ticketId } = req.params;

  const idemKey = (req.get("Idempotency-Key") || "").trim();
  let deduped = false;

  if (idemKey) {
    try {
      await TriageJob.create({ ticketId, idemKey, status: "started" });
    } catch (e: any) {
      // duplicate key => already queued with this key
      if (e?.code === 11000) {
        deduped = true;
      } else {
        req?.log?.warn?.({
          msg: "triage_job_create_failed",
          reason: e?.message,
        });
      }
    }
  }

  // fire-and-forget triage (timeout + retry), but keep it QUIET in tests
  (async () => {
    try {
      await withRetry(() => withTimeout(runTriage(ticketId), 10_000), {
        retries: 1,
        delayMs: 300,
      });

      // Only try to update if we are still connected
      if (idemKey && mongoose.connection.readyState === 1) {
        await TriageJob.updateOne(
          { ticketId, idemKey },
          { status: "done" }
        ).catch(() => {});
      }
    } catch (e: any) {
      // avoid noisy console.error during tests/teardown
      req?.log?.warn?.({ msg: "retriage_failed", reason: e?.message });
    }
  })();

  return res.status(202).json({ queued: true, deduped, ticketId });
}
