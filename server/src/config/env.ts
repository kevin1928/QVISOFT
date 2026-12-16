import path from "path";
import dotenv from "dotenv";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const nodeEnv = process.env.NODE_ENV || "development";
const isProd = nodeEnv === "production";

function getEnvOrFallback(name: string, fallback: string): string {
  const value = process.env[name]?.trim();
  if (value) return value;
  if (isProd) {
    console.warn(`[Config] ${name} not set in production; using fallback.`);
  }
  return fallback;
}

const jwtSecret = getEnvOrFallback(
  "JWT_SECRET",
  "qvisoft-dev-only-secret-do-not-use-in-production"
);

export const env = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv,
  isProd,
  mongodbUri: process.env.MONGODB_URI?.trim() || "",
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  clientUrl: getEnvOrFallback("CLIENT_URL", "http://localhost:3000"),
  crossSiteCookies: process.env.CROSS_SITE_COOKIES === "true",
} as const;
