import mongoose from "mongoose";
import { env } from "./env";

mongoose.set("bufferCommands", false);
mongoose.set("strictQuery", true);

export function resolveMongoDbName(uri: string): string {
  const match = /^mongodb(?:\+srv)?:\/\/[^/?]+\/([^/?]+)/i.exec(uri.trim());
  if (match?.[1]) {
    return decodeURIComponent(match[1]);
  }
  return "qvisoft";
}

mongoose.connection.on("connected", () => {
  console.log(
    `[DB] MongoDB connection established (database: ${mongoose.connection.name || "default"}).`
  );
});
mongoose.connection.on("reconnected", () => {
  console.log("[DB] MongoDB connection restored.");
});
mongoose.connection.on("disconnected", () => {
  console.warn("[DB] MongoDB disconnected; waiting for automatic reconnection.");
});
mongoose.connection.on("error", (error: Error) => {
  console.error("[DB] MongoDB connection error:", error.message);
});

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export async function connectDatabase(): Promise<boolean> {
  if (!env.mongodbUri) {
    if (env.isProd) {
      throw new Error("[DB] MONGODB_URI is required in production.");
    }
    console.warn(
      "[DB] MONGODB_URI not configured — running with in-memory fallback store."
    );
    return false;
  }

  try {
    const dbName = resolveMongoDbName(env.mongodbUri);
    await mongoose.connect(env.mongodbUri, {
      dbName,
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });
    return true;
  } catch (err) {
    if (env.isProd) {
      throw err;
    }
    console.warn(
      "[DB] MongoDB not connected — check Atlas Network Access (IP allowlist) and MONGODB_URI. Persistent writes will fail with 503 until MongoDB connects.",
      err instanceof Error ? err.message : err
    );
    return false;
  }
}
