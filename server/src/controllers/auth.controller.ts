import { Request, Response } from "express";
import { z } from "zod";
import { User } from "../models/User";
import {
  hashPassword,
  signAccessToken,
  signRefreshToken,
  verifyJwt,
  verifyPassword,
} from "../utils/security";

const RegisterSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["admin", "agent", "user"]).default("user"),
});

const LoginSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

function setRefreshCookie(res: Response, refreshToken: string) {
  const name = process.env.REFRESH_TOKEN_COOKIE_NAME || "rt";
  const secure = process.env.REFRESH_TOKEN_SECURE === "true";
  res.cookie(name, refreshToken, {
    httpOnly: true,
    secure, // true in prod
    sameSite: "strict",
    path: "/api/v1/auth/refresh", // cookie sent only to this path
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

// POST /api/v1/auth/register -> { accessToken }
export async function register(req: Request, res: Response) {
  const { name, email, password, role } = RegisterSchema.parse(req.body);

  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ error: { code: "EMAIL_IN_USE" } });

  const password_hash = await hashPassword(password);
  const user = await User.create({ name, email, password_hash, role });

  const claims = {
    sub: user._id.toString(),
    role: user.role,
    email: user.email,
    name: user.name,
  };
  const accessToken = signAccessToken(claims);
  const refreshToken = signRefreshToken(claims);

  setRefreshCookie(res, refreshToken);
  return res.status(201).json({ accessToken });
}

// POST /api/v1/auth/login -> { accessToken }
export async function login(req: Request, res: Response) {
  const { email, password } = LoginSchema.parse(req.body);
  const user = await User.findOne({ email });
  if (!user)
    return res.status(401).json({ error: { code: "INVALID_CREDENTIALS" } });

  const ok = await verifyPassword(password, user.password_hash);
  if (!ok)
    return res.status(401).json({ error: { code: "INVALID_CREDENTIALS" } });

  const claims = {
    sub: user._id.toString(),
    role: user.role,
    email: user.email,
    name: user.name,
  };
  const accessToken = signAccessToken(claims);
  const refreshToken = signRefreshToken(claims);

  setRefreshCookie(res, refreshToken);
  return res.json({ accessToken });
}

// POST /api/v1/auth/refresh -> { accessToken }
export async function refresh(req: Request, res: Response) {
  const name = process.env.REFRESH_TOKEN_COOKIE_NAME || "rt";
  const refreshToken = req.cookies?.[name] as string | undefined;
  if (!refreshToken) return res.status(401).json({ error: "UNAUTHORIZED" });

  try {
    const claims = verifyJwt<any>(refreshToken); // your verifyJwt
    if (claims.typ !== "refresh")
      return res.status(401).json({ error: "UNAUTHORIZED" });

    const accessToken = signAccessToken({
      sub: claims.sub,
      role: claims.role,
      email: claims.email,
      name: claims.name,
    });

    return res.json({ accessToken });
  } catch {
    return res.status(401).json({ error: "UNAUTHORIZED" });
  }
}

// POST /api/v1/auth/logout -> 204
export async function logout(_req: Request, res: Response) {
  const name = process.env.REFRESH_TOKEN_COOKIE_NAME || "rt";
  res.clearCookie(name, { path: "/api/v1/auth/refresh" });
  return res.status(204).send();
}

// GET /api/v1/auth/me -> { user }
export function me(req: Request, res: Response) {
  const auth = req.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : undefined;
  if (!token) return res.status(401).json({ error: "UNAUTHORIZED" });

  try {
    const claims = verifyJwt<any>(token); // your existing helper
    // if you encode typ in access tokens, optionally enforce it:
    if (claims.typ && claims.typ !== "access") {
      return res.status(401).json({ error: "UNAUTHORIZED" });
    }

    return res.json({
      user: {
        sub: claims.sub,
        email: claims.email,
        name: claims.name,
        role: claims.role,
      },
    });
  } catch {
    return res.status(401).json({ error: "UNAUTHORIZED" });
  }
}
