import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import pino from "pino";
import pinoHttp from "pino-http";
import { errorHandler } from "./middleware/errorHandler";
import { httpLog } from "./middleware/httpLog";
import { api } from "./routes/index";

const isProd = process.env.NODE_ENV === "production";
const logger = pino(
  isProd
    ? { level: "info" }
    : {
        level: "debug",
        transport: {
          target: "pino-pretty",
          options: { colorize: true, singleLine: true }, // nicer in terminal
        },
      }
);

export function buildApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: "http://localhost:5173",
      credentials: true,
    })
  );
  app.use(cookieParser());
  app.use(express.json({ limit: "1mb" }));
  app.use(httpLog);
  app.use(
    pinoHttp({
      logger,
      // cut down noise + redact secrets
      serializers: {
        req: (req) => ({ method: req.method, url: req.url }),
        res: (res) => ({ statusCode: res.statusCode }),
      },
      // redact hides sensitive data from logs
      redact: [
        "req.headers.authorization",
        "req.headers.cookie",
        "req.body.password",
      ],
    })
  );

  // Global rate limit
  app.use(rateLimit({ windowMs: 60_000, max: 300 }));

  app.use("/api/v1", api);

  // Health routes (observability)
  app.get("/healthz", (_req, res) => res.json({ ok: true }));
  app.get("/readyz", (_req, res) => res.json({ ready: true }));

  app.use(errorHandler);

  return app;
}
