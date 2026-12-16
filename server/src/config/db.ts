import mongoose from "mongoose";
import { env } from "./env";

mongoose.set("bufferCommands", false);
mongoose.set("strictQuery", true);

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export async function connectDatabase(): Promise<boolean> {
  if (!env.mongodbUri) {
    console.warn(
      "[DB] MONGODB_URI not configured — running with in-memory fallback store."
    );
    return false;
  }

  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 2500,
      connectTimeoutMS: 2500,
    });
    console.log("[DB] Connected to MongoDB");
    return true;
  } catch (err) {
    console.warn(
      "[DB] MongoDB not connected — running with in-memory fallback store.",
      err instanceof Error ? err.message : err
    );
    return false;
  }
}
