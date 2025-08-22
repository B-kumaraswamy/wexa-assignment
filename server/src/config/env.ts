import { config as load } from "dotenv";
import { z } from "zod";
load();

const EnvSchema = z.object({
  PORT: z.coerce.number().default(8080),
  MONGO_URI: z.string().url().or(z.string().startsWith("mongodb://")),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});

export const env = EnvSchema.parse(process.env);
