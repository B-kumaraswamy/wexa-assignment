import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  login,
  logout,
  me,
  refresh,
  register,
} from "../controllers/auth.controller";
import { requireAuth } from "../middleware/auth";

const authBurst = rateLimit({ windowMs: 60_000, max: 10 }); // login/register
const refreshRL = rateLimit({ windowMs: 60_000, max: 60 }); // refresh should be lenient

export const authRouter = Router();
authRouter.post("/register", authBurst, register);
authRouter.post("/login", authBurst, login);
authRouter.post("/refresh", refreshRL, refresh);
authRouter.post("/logout", logout);

authRouter.get("/me", requireAuth, me);
