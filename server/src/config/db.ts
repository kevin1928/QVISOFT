import mongoose from "mongoose";
import { env } from "./env";

export async function connectDatabase(): Promise<typeof mongoose> {
  mongoose.set("strictQuery", true);
  const conn = await mongoose.connect(env.mongodbUri);
  return conn;
}
