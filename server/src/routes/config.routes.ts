import { Router } from "express";
import {
  getConfig,
  updateConfig,
  UpdateSchema,
} from "../controllers/config.controller";
import { requireAuth, requireRole } from "../middleware/auth";
import { validate } from "../middleware/validate";

export const configRouter = Router();

// any logged-in user can view
configRouter.get("/", requireAuth, getConfig);

// only admin can update
configRouter.put(
  "/",
  requireAuth,
  requireRole("admin"),
  validate(UpdateSchema),
  updateConfig
);
