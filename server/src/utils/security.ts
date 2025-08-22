import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";

export async function hashPassword(plain: string) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plain, salt);
}

export async function verifyPassword(plain: string, hash: string) {
  return bcrypt.compare(plain, hash);
}

export function issueJwt(payload: Record<string, any>) {
  const secret = process.env.JWT_SECRET!;
  const expiresIn = (process.env.JWT_EXPIRES_IN ||
    "30m") as SignOptions["expiresIn"];

  const options: SignOptions = { expiresIn };
  return jwt.sign(payload, secret, options);
}

export function verifyJwt<T = any>(token: string): T {
  const secret = process.env.JWT_SECRET!;
  return jwt.verify(token, secret) as T;
}

export function signAccessToken(claims: Record<string, any>) {
  const secret = process.env.JWT_SECRET!;
  const expiresIn = (process.env.ACCESS_TOKEN_EXPIRES_IN ||
    "15m") as SignOptions["expiresIn"];
  return jwt.sign({ ...claims, typ: "access" }, secret, { expiresIn });
}

export function signRefreshToken(claims: Record<string, any>) {
  const secret = process.env.JWT_SECRET!;
  const expiresIn = (process.env.REFRESH_TOKEN_EXPIRES_IN ||
    "7d") as SignOptions["expiresIn"];
  return jwt.sign({ ...claims, typ: "refresh" }, secret, { expiresIn });
}
