import fs from "fs";
import path from "path";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import mongoSanitize from "express-mongo-sanitize";
import { env } from "./config/env";
import authRoutes from "./routes/authRoutes";
import contentRoutes from "./routes/contentRoutes";
import consultationRoutes from "./routes/consultationRoutes";
import { getHealth } from "./controllers/healthController";
import { AppError, errorHandler, notFoundHandler } from "./middleware/errorHandler";

function resolveClientDistDir(): string | null {
  const candidates = [
    path.resolve(process.cwd(), "client/dist"),
    path.resolve(process.cwd(), "../client/dist"),
    path.resolve(__dirname, "../../../client/dist"),
    path.resolve(__dirname, "../../../../client/dist"),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, "index.html"))) {
      return dir;
    }
  }
  return null;
}

export function createApp(): express.Application {
  const app = express();

  app.set("trust proxy", 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: "cross-origin" },
      crossOriginEmbedderPolicy: false,
    })
  );

  const allowedOrigins = env.clientUrl
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (
          !origin ||
          allowedOrigins.includes(origin) ||
          origin.startsWith("http://localhost:") ||
          origin.startsWith("http://127.0.0.1:") ||
          origin.endsWith(".run.app")
        ) {
          callback(null, true);
          return;
        }
        callback(new AppError(`Origin ${origin} is not allowed by CORS`, 403));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: "100kb" }));
  app.use(express.urlencoded({ extended: true, limit: "100kb" }));
  app.use(cookieParser());
  app.use(mongoSanitize());

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many requests. Please try again shortly.",
    },
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 15,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many authentication attempts. Please wait 15 minutes.",
    },
  });

  app.use("/api", apiLimiter);
  app.get("/api/health", getHealth);
  app.use("/api/auth/login", authLimiter);
  app.use("/api/auth/register", authLimiter);
  app.use("/api/auth", authRoutes);
  app.use("/api", contentRoutes);
  app.use("/api/consultations", consultationRoutes);

  // Return JSON 404 for unknown API routes
  app.use("/api", notFoundHandler);

  // Serve built React SPA from client/dist
  const clientDistDir = resolveClientDistDir();
  if (clientDistDir) {
    app.use(express.static(clientDistDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(clientDistDir, "index.html"));
    });
  } else {
    app.use(notFoundHandler);
  }

  // Graceful fallback if Mongoose throws mid-request while database is offline
  app.use(
    (
      err: Error,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (
        err.name === "MongooseError" ||
        err.name === "MongoNetworkError" ||
        err.message.includes("buffering timed out")
      ) {
        console.warn("[AI Studio] Database offline — returning mock empty response");
        if (req.method === "GET") {
          res.json(req.path.endsWith("s") || req.path.endsWith("s/") ? [] : {});
          return;
        }
        res
          .status(503)
          .json({ success: false, message: "Service temporarily unavailable (database offline)" });
        return;
      }
      next(err);
    }
  );

  app.use(errorHandler);

  return app;
}
