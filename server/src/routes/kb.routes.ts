import { Router } from "express";
import { z } from "zod";
import {
  createKb,
  deleteKb,
  searchKb,
  updateKb,
  listKbAdmin,
} from "../controllers/kb.controller";
import { requireAuth, requireRole } from "../middleware/auth";
import { validate } from "../middleware/validate";

export const kbRouter = Router();

// Search (any authenticated user)
kbRouter.get("/", requireAuth, (req, res, next) =>
  searchKb(req, res).catch(next)
);

// Admin-only CRUD
const CreateSchema = z.object({
  title: z.string().min(3),
  body: z.string().min(10),
  tags: z.array(z.string()).optional(),
  status: z.enum(["draft", "published"]).optional(),
});
const UpdateSchema = z.object({
  title: z.string().min(3).optional(),
  body: z.string().min(10).optional(),
  tags: z.array(z.string()).optional(),
  status: z.enum(["draft", "published"]).optional(),
});

kbRouter.post(
  "/",
  requireAuth,
  requireRole("admin"),
  validate(CreateSchema),
  createKb
);
kbRouter.put(
  "/:id",
  requireAuth,
  requireRole("admin"),
  validate(UpdateSchema),
  updateKb
);
kbRouter.delete("/:id", requireAuth, requireRole("admin"), deleteKb);

kbRouter.get(
  "/admin",
  requireAuth,
  requireRole("admin"),
  (req, res, next) => listKbAdmin(req, res).catch(next)
);