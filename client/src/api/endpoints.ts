import api from "./client";

// ===== Types (mirror backend) =====
export type TicketStatus =
  | "open"
  | "triaged"
  | "waiting_human"
  | "resolved"
  | "closed";
export type TicketCategory = "billing" | "tech" | "shipping" | "other";

export type Ticket = {
  _id: string;
  title: string;
  description: string;
  category: TicketCategory;
  status: TicketStatus;
  createdBy: string;
  assignee?: string | null;
  attachments: string[];
  createdAt: string;
  updatedAt: string;
};

export async function createTicket(input: {
  title: string;
  description: string;
  attachments?: string[];
}) {
  const { data } = await api.post<Ticket>("/api/v1/tickets", {
    title: input.title,
    description: input.description,
    attachments: input.attachments ?? [],
  });
  return data;
}

export async function listTickets(params?: { page?: number; limit?: number }) {
  const { data } = await api.get("/api/v1/tickets", { params });
  // backend may return {items: Ticket[], total, page, limit} or just Ticket[]
  const items: Ticket[] = Array.isArray(data) ? data : (data.items ?? []);
  return { items, raw: data };
}

export async function getTicket(id: string) {
  const { data } = await api.get<Ticket>(`/api/v1/tickets/${id}`);
  return data;
}

// ===== Tickets: agent/admin actions =====
export async function assignTicket(id: string, assigneeId: string) {
  const { data } = await api.post(`/api/v1/tickets/${id}/assign`, {
    assigneeId,
  });
  return data;
}

export async function replyTicket(
  id: string,
  input: { message: string; action?: "resolve" },
) {
  const { data } = await api.post(`/api/v1/tickets/${id}/reply`, input);
  return data;
}

export async function retriageTicket(id: string, idemKey: string) {
  const { data } = await api.post(`/api/v1/agent/triage/${id}`, null, {
    headers: { "Idempotency-Key": idemKey },
  });
  return data; // { queued: true, deduped?: true }
}

// ===== KB =====
export type Article = {
  _id: string;
  title: string;
  body: string;
  tags: string[];
  status: "draft" | "published";
};
export async function searchKB(query: string) {
  const { data } = await api.get("/api/v1/kb", { params: { query } });
  return Array.isArray(data)
    ? (data as Article[])
    : ((data.results ?? []) as Article[]);
}
export async function createKB(
  a: Pick<Article, "title" | "body" | "tags" | "status">,
) {
  const { data } = await api.post<Article>("/api/v1/kb", a);
  return data;
}
export async function updateKB(id: string, a: Partial<Article>) {
  const { data } = await api.put<Article>(`/api/v1/kb/${id}`, a);
  return data;
}
export async function deleteKB(id: string) {
  await api.delete(`/api/v1/kb/${id}`);
}

// ===== Config =====
export type AppConfig = {
  autoCloseEnabled: boolean;
  confidenceThreshold: number;
  slaHours: number;
};
export async function getConfig() {
  const { data } = await api.get<AppConfig>("/api/v1/config");
  return data;
}
export async function updateConfig(cfg: Partial<AppConfig>) {
  const { data } = await api.put<AppConfig>("/api/v1/config", cfg);
  return data;
}

export async function listKB() {
  const { data } = await api.get("/api/v1/kb");
  // controller may return array or {items: [...]}
  const items: Article[] = Array.isArray(data) ? data : (data.items ?? []);
  return items;
}

export async function listKBAllAdmin(params?: { query?: string; page?: number; limit?: number }) {
  const { data } = await api.get('/api/v1/kb/admin', { params })
  // shape: { items, total, page, limit }
  return data as { items: Article[]; total: number; page: number; limit: number }
}

export type AuditItem = {
  at: string;               // ISO timestamp
  step: string;             // e.g. "CLASSIFY" | "RETRIEVE" | "DRAFT" | "DECIDE" | "ASSIGNED_TO_HUMAN" | ...
  traceId?: string;
  meta?: Record<string, any>; // details like confidence, predictedCategory, articleIds, message, actor, etc.
};

export async function getTicketAudit(ticketId: string) {
  const { data } = await api.get<{ timeline: any[] }>(`/api/v1/audit/${ticketId}`);
  return data; // { timeline: [...] }
}
