import mongoose from "mongoose";
import { env } from "./env";

mongoose.set("bufferCommands", false);
mongoose.set("strictQuery", true);

mongoose.connection.on("connected", () => {
  console.log("[DB] MongoDB connection established.");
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
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 3000,
      connectTimeoutMS: 3000,
    });
    return true;
  } catch (err) {
    if (env.isProd) {
      throw err;
    }
    console.warn(
      "[DB] MongoDB not connected — running with development in-memory store.",
      err instanceof Error ? err.message : err
    );
    return false;
  }
}
