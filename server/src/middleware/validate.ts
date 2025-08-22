import type { NextFunction, Request, Response } from "express";
import { ZodError, ZodType } from "zod"; 
// Use ZodType to define the schema type
export function validate<T>(schema: ZodType<T>) {
  // ZodType instead of ZodSchema
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body); // Validate the body using the schema
      next();
    } catch (e) {
      if (e instanceof ZodError) {
        return res
          .status(400)
          .json({ error: { code: "BAD_REQUEST", details: e.issues } });
      }
      next(e); // Pass other errors down to the next middleware
    }
  };
}
