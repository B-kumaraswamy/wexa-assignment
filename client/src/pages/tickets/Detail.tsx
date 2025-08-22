import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link, useParams } from "react-router-dom";
import {
  assignTicket,
  getTicket,
  replyTicket,
  retriageTicket,
  type Ticket,
} from "../../api/endpoints";
import { useAuthStore } from "../../store/auth";
import api from "../../api/client";

type RawAudit = {
  _id: string;
  ticketId: string;
  traceId?: string;
  actor: "system" | "agent" | "user";
  action:
    | "TICKET_CREATED"
    | "AGENT_CLASSIFIED"
    | "KB_RETRIEVED"
    | "DRAFT_GENERATED"
    | "AUTO_CLOSED"
    | "ASSIGNED_TO_HUMAN"
    | "REPLY_SENT";
  timestamp?: string;
  meta?: Record<string, any>;
};

// type AuditAction =
//   | "TICKET_CREATED"
//   | "AGENT_CLASSIFIED"
//   | "KB_RETRIEVED"
//   | "DRAFT_GENERATED"
//   | "AUTO_CLOSED"
//   | "ASSIGNED_TO_HUMAN"
//   | "REPLY_SENT";

type AuditStep =
  | "CLASSIFY"
  | "RETRIEVE"
  | "DRAFT"
  | "DECIDE"
  | "ASSIGNED_TO_HUMAN"
  | "AGENT_REPLY"
  | "LOG";

export type AuditItem = {
  at: Date | null;
  actor: "system" | "agent" | "user";
  step: AuditStep;
  traceId?: string;
  meta?: {
    predictedCategory?: string;
    confidence?: number;
    articleIds?: string[];
    draftReply?: string;
    decision?: string;
    autoClosed?: boolean;
    assigneeName?: string;
    assigneeId?: string;
    message?: string;
    // …anything else stays optional
    [k: string]: any;
  };
};

// function prettyAction(a: AuditAction) {
//   switch (a) {
//     case "TICKET_CREATED":
//       return "Created";
//     case "AGENT_CLASSIFIED":
//       return "Classified";
//     case "KB_RETRIEVED":
//       return "KB retrieved";
//     case "DRAFT_GENERATED":
//       return "Draft";
//     case "AUTO_CLOSED":
//       return "Auto-closed";
//     case "ASSIGNED_TO_HUMAN":
//       return "Assigned";
//     case "REPLY_SENT":
//       return "Reply";
//   }
// }

function mapActionToStep(a: RawAudit["action"]): AuditStep {
  switch (a) {
    case "AGENT_CLASSIFIED":
      return "CLASSIFY";
    case "KB_RETRIEVED":
      return "RETRIEVE";
    case "DRAFT_GENERATED":
      return "DRAFT";
    case "AUTO_CLOSED":
      return "DECIDE";
    case "ASSIGNED_TO_HUMAN":
      return "ASSIGNED_TO_HUMAN";
    case "REPLY_SENT":
      return "AGENT_REPLY";
    default:
      return "LOG";
  }
}

function normalizeAudit(r: RawAudit): AuditItem {
  return {
    at: r.timestamp ? new Date(r.timestamp) : null,
    actor: r.actor,
    step: mapActionToStep(r.action),
    traceId: r.traceId,
    meta:
      r.meta && Object.keys(r.meta).length > 0
        ? (r.meta as AuditItem["meta"])
        : undefined,
  };
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-12 gap-2 py-2">
      <div className="col-span-3 font-medium text-sm opacity-70">{label}</div>
      <div className="col-span-9">{children}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: Ticket["status"] }) {
  const color =
    status === "open"
      ? "badge-info"
      : status === "waiting_human"
        ? "badge-warning"
        : status === "resolved"
          ? "badge-success"
          : status === "closed"
            ? "badge-neutral"
            : "badge-ghost";
  return (
    <span className={`badge ${color} capitalize`}>
      {status.replace("_", " ")}
    </span>
  );
}

export function TicketDetail() {
  const { id } = useParams();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [audit, setAudit] = useState<AuditItem[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditErr, setAuditErr] = useState<string | null>(null);

  const user = useAuthStore((s) => s.user);
  const role = user?.role;
  const myId = user?.sub;

  async function refresh() {
    if (!id) return;
    try {
      const t = await getTicket(id);
      setTicket(t);
    } catch (e: any) {
      setError(e?.response?.data?.error?.code || "Failed to load ticket");
    } finally {
      setLoading(false);
    }
  }
  async function refreshAudit() {
    if (!id) return;
    try {
      setAuditLoading(true);
      // tell TS what the API returns
      const resp = await api.get<{ timeline: RawAudit[] }>(
        `/api/v1/audit/${id}`,
      );
      const items: AuditItem[] = (resp.data.timeline ?? [])
        .map(normalizeAudit)
        // oldest → newest (or reverse if you prefer)
        .sort((a, b) => (a.at?.getTime() ?? 0) - (b.at?.getTime() ?? 0));

      setAudit(items);
      setAuditErr(null);
    } catch (e: any) {
      setAuditErr(e?.response?.data?.error || "Failed to load audit");
    } finally {
      setAuditLoading(false);
    }
  }

  useEffect(() => {
    setLoading(true);
    refresh();
  }, [id]);
  useEffect(() => {
    refreshAudit();
  }, [id]);

  async function onAssignSelf() {
    if (!id || !myId) return;
    try {
      await assignTicket(id, myId);
      toast.success("Assigned to you");
      await Promise.all([refresh(), refreshAudit()]);
      refresh();
    } catch (e: any) {
      toast.error(e?.response?.data?.error?.code || "Assign failed");
    }
  }

  async function onReplyResolve() {
    if (!id) return;
    const message =
      (
        document.getElementById("reply-msg") as HTMLTextAreaElement | null
      )?.value?.trim() || "";
    if (!message) return toast.error("Message required");
    try {
      await replyTicket(id, { message, action: "resolve" });
      toast.success("Reply sent & ticket resolved");
      await Promise.all([refresh(), refreshAudit()]);
      refresh();
    } catch (e: any) {
      toast.error(e?.response?.data?.error?.code || "Reply failed");
    }
  }

  async function onRetriage() {
    if (!id) return;
    const uuid = crypto.randomUUID();
    try {
      const r = await retriageTicket(id, uuid);
      toast.success(r?.deduped ? "Already queued (deduped)" : "Triage queued");
      setTimeout(refreshAudit, 800);
    } catch (e: any) {
      toast.error(e?.response?.data?.error?.code || "Triage failed");
    }
  }

  function renderAuditMeta(it: AuditItem) {
    const m = it.meta || {};
    switch (it.step) {
      case "CLASSIFY":
        return (
          <>
            predicted: <b>{m.predictedCategory}</b> · confidence:{" "}
            {(m.confidence ?? 0).toFixed(2)}
          </>
        );
      case "RETRIEVE":
        return <>kb hits: {(m.articleIds ?? []).join(", ")}</>;
      case "DRAFT":
        return <div className="whitespace-pre-wrap">{m.draftReply}</div>;
      case "DECIDE":
        return (
          <>
            decision: <b>{m.decision}</b>
            {m.autoClosed ? " · auto-closed" : ""}
          </>
        );
      case "ASSIGNED_TO_HUMAN":
        return (
          <>
            assigned to: <b>{m.assigneeName ?? m.assigneeId}</b>
          </>
        );
      case "AGENT_REPLY":
        return <div className="whitespace-pre-wrap">{m.message}</div>;
      default:
        return m && Object.keys(m).length ? (
          <code className="text-xs">{JSON.stringify(m)}</code>
        ) : null;
    }
  }

  if (loading)
    return (
      <div className="flex items-center gap-2">
        <span className="loading loading-spinner" /> Loading…
      </div>
    );
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!ticket) return <div className="alert">Ticket not found</div>;

  const canOperate = role === "agent" || role === "admin";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{ticket.title}</h1>
        <div className="flex gap-2">
          <Link to="/tickets" className="btn btn-ghost">
            Back
          </Link>
          {canOperate && (
            <button className="btn" onClick={onRetriage}>
              Re-triage
            </button>
          )}
        </div>
      </div>

      <div className="card bg-base-100 shadow">
        <div className="card-body">
          <Row label="Status">
            <StatusBadge status={ticket.status} />
          </Row>
          <Row label="Category">
            <span className="capitalize">{ticket.category}</span>
          </Row>
          <Row label="Description">
            <p className="whitespace-pre-wrap">{ticket.description}</p>
          </Row>
          <Row label="Assignee">
            {ticket.assignee ? (
              <span className="badge">{ticket.assignee}</span>
            ) : (
              <span className="opacity-60">Unassigned</span>
            )}
          </Row>
          <Row label="Created">
            {new Date(ticket.createdAt).toLocaleString()}
          </Row>
          <Row label="Updated">
            {new Date(ticket.updatedAt).toLocaleString()}
          </Row>
          <Row label="Attachments">
            {ticket.attachments?.length ? (
              <ul className="list-disc ml-5">
                {ticket.attachments.map((u, i) => (
                  <li key={i}>
                    <a
                      className="link"
                      href={u}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {u}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <span className="opacity-60">None</span>
            )}
          </Row>
        </div>
      </div>

      {canOperate && (
        <div className="card bg-base-100 shadow">
          <div className="card-body space-y-3">
            <h2 className="card-title">Agent actions</h2>
            {/* ⬅️ add this block after the Agent actions card */}
            <div className="card bg-base-100 shadow">
              <div className="card-body">
                <div className="flex items-center justify-between">
                  <h2 className="card-title">Audit timeline</h2>
                  <button
                    className="btn btn-sm"
                    onClick={refreshAudit}
                    disabled={auditLoading}
                  >
                    {auditLoading ? "Refreshing…" : "Refresh"}
                  </button>
                </div>

                {auditErr && (
                  <div className="alert alert-error mt-2">{auditErr}</div>
                )}
                {!auditErr && audit.length === 0 && !auditLoading && (
                  <div className="opacity-70 text-sm">
                    No audit entries yet.
                  </div>
                )}

                {/* simple list; replace with daisyUI timeline if you want */}
                <ul className="mt-3 space-y-3">
                  {audit
                    .slice()
                    .reverse() // newest first in UI (optional)
                    .map((it, idx) => (
                      <li
                        key={idx}
                        className="p-3 rounded-lg border border-base-300"
                      >
                        <div className="flex items-center gap-2">
                          <span className="badge">{it.step}</span>
                          <span className="text-xs opacity-70">
                            {it.at ? it.at.toLocaleString() : "—"}
                          </span>
                        </div>
                        {it.traceId && (
                          <div className="text-xs opacity-60 mt-1">
                            traceId: {it.traceId}
                          </div>
                        )}
                        <div className="mt-1 text-sm opacity-90">
                          {renderAuditMeta(it)}
                        </div>
                      </li>
                    ))}
                </ul>
              </div>
            </div>

            <div className="flex gap-2">
              <button className="btn btn-outline" onClick={onAssignSelf}>
                Assign to me
              </button>
            </div>
            <div>
              <label className="label">
                <span className="label-text">Reply (will resolve)</span>
              </label>
              <textarea
                id="reply-msg"
                className="textarea textarea-bordered w-full"
                placeholder="Type your reply to the customer…"
              />
              <button className="btn btn-primary mt-2" onClick={onReplyResolve}>
                Send & Resolve
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
