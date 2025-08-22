// src/middleware/errorHandler.ts
import type { NextFunction, Request, Response } from "express";

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  const status = typeof err.status === "number" ? err.status : 500;
  const code = status === 500 ? "INTERNAL" : err.code || "BAD_REQUEST";
  console.error(err); // minimal logging
  res
    .status(status)
    .json({ error: { code, message: err.message || "Something went wrong" } });
}
