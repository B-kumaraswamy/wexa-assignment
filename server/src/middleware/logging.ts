// import { NextFunction, Request, Response } from "express";
// import morgan from "morgan";
// import { v4 as uuid } from "uuid";
// import { getTraceId, withTrace } from "../utils/als";
// import { logger } from "../utils/logger";

// /** Wrap each request in the ALS context and attach req.log */
// export function withRequestContext(
//   req: Request,
//   res: Response,
//   next: NextFunction
// ) {
//   const tid = (req.headers["x-trace-id"] as string) || uuid();

//   withTrace(() => {
//     // attach helpers to req
//     (req as any).traceId = tid;
//     (req as any).log = {
//       info: (msg: any) => logger.info({ traceId: getTraceId(), ...msg }),
//       warn: (msg: any) => logger.warn({ traceId: getTraceId(), ...msg }),
//       error: (msg: any) => logger.error({ traceId: getTraceId(), ...msg }),
//     };

//     res.setHeader("x-trace-id", tid);
//     next();
//   }, tid);
// }

// /** One log per request (method, path, status, time) */
// export const httpLogger = morgan((tokens, req, res) => {
//   const traceId = (req as any).traceId;
//   const line = {
//     traceId,
//     method: tokens.method(req, res),
//     url: tokens.url(req, res),
//     status: Number(tokens.status(req, res)),
//     responseTime: Number(tokens["response-time"](req, res)),
//     contentLength: tokens.res(req, res, "content-length"),
//   };
//   logger.info({ msg: "request completed", ...line });
//   return null; // prevent morgan from printing a plain line
// });
