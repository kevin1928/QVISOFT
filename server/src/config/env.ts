import fs from "fs";
import path from "path";
import dotenv from "dotenv";

const envCandidates = [
  path.resolve(process.cwd(), ".env"),
  path.resolve(process.cwd(), "server/.env"),
  path.resolve(__dirname, "../../.env"),
  path.resolve(__dirname, "../../../../.env"),
];

for (const candidate of envCandidates) {
  if (fs.existsSync(candidate)) {
    dotenv.config({ path: candidate });
  }
}

const nodeEnv = process.env.NODE_ENV || "development";
const isProd = nodeEnv === "production";
const hasExplicitMongodbUri = Boolean(process.env.MONGODB_URI?.trim());

function requireEnv(name: string, devFallback: string): string {
  const value = process.env[name]?.trim();
  if (value) return value;
  if (isProd) {
    throw new Error(`[Config Error] Missing required environment variable: ${name}`);
  }
  return devFallback;
}

const jwtSecret = requireEnv(
  "JWT_SECRET",
  "qvisoft-dev-only-secret-do-not-use-in-production"
);

if (isProd && jwtSecret.length < 32) {
  throw new Error(
    "[Config Error] JWT_SECRET must be at least 32 characters in production."
  );
}

export const env = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv,
  isProd,
  hasExplicitMongodbUri,
  mongodbUri: requireEnv("MONGODB_URI", "mongodb://127.0.0.1:27017/qvisoft"),
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  clientUrl: requireEnv("CLIENT_URL", "http://localhost:3000"),
  crossSiteCookies: process.env.CROSS_SITE_COOKIES === "true",
  initialAdminEmail: process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase() || "",
  initialAdminPassword: process.env.INITIAL_ADMIN_PASSWORD || "",
} as const;
