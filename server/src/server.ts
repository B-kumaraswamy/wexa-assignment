import { buildApp } from "./app";
import { connectMongo } from "./config/db";
import { env } from "./config/env";
import { Article } from "./models";
import { Config } from "./models/Config";

const app = buildApp();

let server: ReturnType<typeof app.listen>;
connectMongo(env.MONGO_URI)
  .then(async () => {
    // ensure text index exists (dev convenience)
    await Article.syncIndexes();

    // Ensuring one config doc exists after DB connection
    await Config.findOneAndUpdate({}, {}, { upsert: true, new: true });
    server = app.listen(env.PORT, () => {
      console.log(`API listening on :${env.PORT}`);
    });
  })
  .catch((err) => {
    console.error("Mongo connect failed", err);
    process.exit(1);
  });

const shutdown = (signal: string) => {
  console.log(`${signal} received, shutting down...`);
  server?.close(() => process.exit(0));
};
process.on("SIGINT", () => shutdown("SIGINT")); // Signal Interrupt by user (Ctrl+C)
process.on("SIGTERM", () => shutdown("SIGTERM")); // Signal Terminated by system
