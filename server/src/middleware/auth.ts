import { NextFunction, Request, Response } from "express";
import { verifyJwt } from "../utils/security";

export type JwtUser = {
  sub: string;
  role: "admin" | "agent" | "user";
  email: string;
  name: string;
};

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ error: { code: "UNAUTHORIZED", message: "Missing token" } });
  }
  try {
    const token = auth.slice("Bearer ".length);
    const user = verifyJwt<JwtUser>(token);
    (req as any).user = user;
    next();
  } catch {
    return res
      .status(401)
      .json({ error: { code: "UNAUTHORIZED", message: "Invalid token" } });
  }
}

export function requireRole(...roles: JwtUser["role"][]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user as JwtUser | undefined;
    if (!user || !roles.includes(user.role)) {
      return res
        .status(403)
        .json({ error: { code: "FORBIDDEN", message: "Insufficient role" } });
    }
    next();
  };
}
