import mongoose from "mongoose";
import { createApp } from "./app";
import { connectDatabase } from "./config/db";
import { env } from "./config/env";

async function startServer(): Promise<void> {
  await connectDatabase();
  console.log("[DB] Connected to MongoDB");

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(
      `[API] QviSoft server running in ${env.nodeEnv} mode on port ${env.port}`
    );
  });

  const shutdown = (signal: string) => {
    console.log(`[Server] ${signal} received. Closing HTTP server...`);
    server.close(() => {
      void mongoose.disconnect().finally(() => {
        process.exit(0);
      });
    });
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("unhandledRejection", (reason) => {
    console.error("[Unhandled Rejection]", reason);
    shutdown("unhandledRejection");
  });
}

void startServer().catch((error) => {
  console.error("[Startup Error] Failed to start server:", error);
  process.exit(1);
});
