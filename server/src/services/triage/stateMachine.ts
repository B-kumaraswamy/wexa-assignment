import { v4 as uuid } from "uuid";
import { AgentSuggestion } from "../../models/AgentSuggestion";
import { Config } from "../../models/Config";
import { Ticket } from "../../models/Ticket";
import type { Category } from "../../types/category";
import { auditLog } from "../audit";
import { kbSearch } from "../kbSearch";
import { stubClassify, stubDraft } from "./llm/stub";

/**
 * Run triage for a single ticket (idempotent-ish: safe to call again; it just adds a new suggestion)
 */
export async function runTriage(ticketId: string) {
  const ticket = await Ticket.findById(ticketId);
  if (!ticket) throw new Error("TICKET_NOT_FOUND");

  const traceId = uuid();
  const text = `${ticket.title}\n${ticket.description}`;

  // 1) CLASSIFY
  const { predictedCategory, confidence } = stubClassify(text);
  await auditLog({
    ticketId,
    actor: "system",
    action: "AGENT_CLASSIFIED",
    meta: { predictedCategory, confidence },
    traceId,
  });

  // 2) RETRIEVE KB
  const articles = await kbSearch(text, 3);
  const articleIds = articles.map((a) => a._id);
  await auditLog({
    ticketId,
    actor: "system",
    action: "KB_RETRIEVED",
    meta: { articleIds },
    traceId,
  });

  // 3) DRAFT REPLY
  const { draftReply } = stubDraft(
    { title: ticket.title, description: ticket.description },
    articles
  );
  await auditLog({
    ticketId,
    actor: "system",
    action: "DRAFT_GENERATED",
    traceId,
  });

  // 4) DECIDE (auto-close vs waiting_human)
  const cfg = await Config.findOne().lean();
  const autoCloseEnabled = cfg?.autoCloseEnabled ?? false;
  const threshold = cfg?.confidenceThreshold ?? 0.7;

  const shouldAutoClose = autoCloseEnabled && confidence >= threshold;

  const suggestion = await AgentSuggestion.create({
    ticketId,
    predictedCategory,
    articleIds,
    draftReply,
    confidence,
    autoClosed: shouldAutoClose,
    modelInfo: { provider: "stub", model: "rules-v1", promptVersion: "v1" },
  });

  if (shouldAutoClose) {
    ticket.status = "resolved";
    ticket.agentSuggestionId = suggestion._id;
    await ticket.save();
    await auditLog({
      ticketId,
      actor: "system",
      action: "AUTO_CLOSED",
      meta: { confidence, threshold },
      traceId,
    });
  } else {
    // Make it obvious for agents
    ticket.status = "waiting_human";
    ticket.category = predictedCategory as Category; 
    ticket.agentSuggestionId = suggestion._id;
    await ticket.save();
    // (We already log ASSIGNED_TO_HUMAN when an agent actually assigns;
    // we could log a system marker here, but it's optional.)
  }

  return suggestion;
}
