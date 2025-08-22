// src/middleware/httpLog.ts
import morgan from "morgan";
export const httpLog = morgan(':method :url :status :response-time ms - :res[content-length]');
