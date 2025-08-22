import { Request, Response } from "express";
import { z } from "zod";
import { Article } from "../models/Article";

const SearchSchema = z.object({
  query: z.string().trim().min(1).max(200),
});

const CreateSchema = z.object({
  title: z.string().min(3),
  body: z.string().min(10),
  tags: z.array(z.string()).optional().default([]),
  status: z.enum(["draft", "published"]).default("draft"),
});

const UpdateSchema = z.object({
  title: z.string().min(3).optional(),
  body: z.string().min(10).optional(),
  tags: z.array(z.string()).optional(),
  status: z.enum(["draft", "published"]).optional(),
});

const AdminListSchema = z.object({
  query: z.string().trim().optional(), // optional search
  page: z.coerce.number().min(1).default(1).optional(),
  limit: z.coerce.number().min(1).max(100).default(20).optional(),
});

// GET /api/v1/kb?query=...
export async function searchKb(req: Request, res: Response) {
  const { query } = SearchSchema.parse({ query: req.query.query });
  // text index: title/body/tags (created in Article model)
  const docs = await Article.find(
    { $text: { $search: query }, status: "published" },
    { score: { $meta: "textScore" }, title: 1, body: 1, tags: 1, updatedAt: 1 }
  )
    .sort({ score: { $meta: "textScore" } })
    .limit(10)
    .lean();

  // (optional) trim body to snippet
  const results = docs.map((d) => ({ ...d, body: d.body.slice(0, 240) }));
  return res.json({ results });
}

// POST /api/v1/kb
export async function createKb(req: Request, res: Response) {
  const data = CreateSchema.parse(req.body);
  const doc = await Article.create(data);
  return res.status(201).json(doc);
}

// PUT /api/v1/kb/:id
export async function updateKb(req: Request, res: Response) {
  const data = UpdateSchema.parse(req.body);
  const doc = await Article.findByIdAndUpdate(req.params.id, data, {
    new: true,
  });
  if (!doc) return res.status(404).json({ error: "NOT_FOUND" });
  return res.json(doc);
}

// DELETE /api/v1/kb/:id
export async function deleteKb(req: Request, res: Response) {
  const doc = await Article.findByIdAndDelete(req.params.id);
  if (!doc) return res.status(404).json({ error: "NOT_FOUND" });
  return res.status(204).send();
}

// GET /api/v1/kb/admin?query=&page=&limit=  (admin only)
export async function listKbAdmin(req: Request, res: Response) {
  const {
    query,
    page = 1,
    limit = 20,
  } = AdminListSchema.parse({
    query: req.query.query,
    page: req.query.page,
    limit: req.query.limit,
  });
  const skip = (page - 1) * limit;

  // If query present → text search over ALL statuses; else list all
  const filter = query ? { $text: { $search: query } } : {};

  const [items, total] = await Promise.all([
    Article.find(filter)
      .sort(query ? { score: { $meta: "textScore" } } : { updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Article.countDocuments(filter),
  ]);

  return res.json({ items, total, page, limit });
}
