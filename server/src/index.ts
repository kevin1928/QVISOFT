import mongoose from "mongoose";
import { createApp } from "./app";
import { connectDatabase, isDatabaseConnected } from "./config/db";
import { env } from "./config/env";
import { ensurePublicCatalogSeeded } from "./data/seedCatalog";

async function startServer(): Promise<void> {
  await connectDatabase();
  if (isDatabaseConnected()) {
    await ensurePublicCatalogSeeded();
  }

  const app = createApp();
  const server = app.listen(env.port, "0.0.0.0", () => {
    console.log(
      `[API] QviSoft server running in ${env.nodeEnv} mode on http://0.0.0.0:${env.port}`
    );
  });

  const shutdown = (signal: string) => {
    console.log(`[Server] ${signal} received. Closing HTTP server...`);
    server.close(() => {
      if (mongoose.connection.readyState !== 0) {
        void mongoose.disconnect().finally(() => {
          process.exit(0);
        });
      } else {
        process.exit(0);
      }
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
