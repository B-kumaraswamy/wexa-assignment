// import { NextFunction, Request, Response } from "express";
// import { logger } from "../utils/logger";
// import { getTraceId } from "../utils/als";

// export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
//   const status = typeof err.status === "number" ? err.status : 500;
//   const body = {
//     error: {
//       code: status === 500 ? "INTERNAL" : err.code || "BAD_REQUEST",
//       message: err.message || "Something went wrong",
//     }
//   };

//   logger.error({
//     traceId: getTraceId(),
//     msg: "unhandled_error",
//     status,
//     stack: err?.stack,
//     error: { code: body.error.code, message: body.error.message }
//   });

//   res.status(status).json(body);
// }
