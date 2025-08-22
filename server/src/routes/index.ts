import { Router } from "express";
import { authRouter } from "./auth.routes";
import { configRouter } from "./config.routes";
import { kbRouter } from "./kb.routes";
import { ticketsRouter } from "./tickets.routes";
import { agentRouter } from "./agent.routes";
import { auditRouter } from "./audit.routes";
// (we’ll add kb, tickets, agent, config, audit later)

export const api = Router();
api.use("/auth", authRouter);
api.use("/kb", kbRouter);
api.use("/config", configRouter);
api.use("/tickets", ticketsRouter)
api.use("/agent", agentRouter);
api.use("/audit", auditRouter);

