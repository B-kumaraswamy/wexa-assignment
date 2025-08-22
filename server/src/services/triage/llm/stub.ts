// Simple keyword heuristics → category + pseudo-confidence
import type { Category } from "../../../types/category";
const KEYWORDS = {
  billing: ["refund", "invoice", "charged", "payment", "bill", "price"],
  tech: [
    "error",
    "bug",
    "stack",
    "crash",
    "500",
    "login",
    "auth",
    "blank screen",
  ],
  shipping: [
    "delivery",
    "shipment",
    "tracking",
    "package",
    "courier",
    "delayed",
  ],
};

export function stubClassify(text: string) {
  const lower = text.toLowerCase();
  const counts: Record<string, number> = { billing: 0, tech: 0, shipping: 0 };
  for (const [cat, words] of Object.entries(KEYWORDS)) {
    for (const w of words) if (lower.includes(w)) counts[cat]++;
  }
  const winner = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  const predictedCategory : Category =
    winner && winner[1] > 0
      ? (winner[0] as "billing" | "tech" | "shipping")
      : "other";
  const maxHits = Math.max(1, winner ? winner[1] : 1); // 1..∞
  const confidence = Math.min(1, maxHits / 3); // cap at 1
  return { predictedCategory , confidence };
}

export function stubDraft(
  ticket: { title: string; description: string },
  articles: { title: string }[]
) {
  const list = articles.map((a, i) => `[${i + 1}] ${a.title}`).join("\n");
  const draft = `Thanks for reaching out about "${ticket.title}".
Here are some resources that may help:
${list || "- No KB matches yet -"}
If this doesn't solve it, reply and our agent will assist.`;
  return { draftReply: draft };
}
