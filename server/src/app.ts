import fs from "fs";
import path from "path";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import mongoSanitize from "express-mongo-sanitize";
import {
  hostHeaderValidation,
  originValidation,
} from "@modelcontextprotocol/express";
import { NodeStreamableHTTPServerTransport } from "@modelcontextprotocol/node";
import { isDatabaseConnected } from "./config/db";
import { env } from "./config/env";
import authRoutes from "./routes/authRoutes";
import contentRoutes from "./routes/contentRoutes";
import consultationRoutes from "./routes/consultationRoutes";
import { createQviSoftMcpServer, MCP_SERVER_CARD } from "./mcp/server";
import { getHealth } from "./controllers/healthController";
import { AUTH_COOKIE_NAME } from "./utils/jwt";
import {
  AppError,
  asyncHandler,
  errorHandler,
  notFoundHandler,
} from "./middleware/errorHandler";
import { requireDatabaseForProduction } from "./middleware/requireDatabase";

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

const clientRoutes = new Set([
  "/",
  "/services",
  "/process",
  "/about",
  "/portfolio",
  "/contact",
  "/terms",
  "/admin/login",
  "/admin/register",
  "/admin",
  "/admin/dashboard",
  "/dashboard",
]);

function isPrivateLanViteOrigin(origin: string): boolean {
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return false;
  }

  if (url.origin !== origin || url.protocol !== "http:" || url.port !== "3000") {
    return false;
  }

  const octets = url.hostname.split(".");
  if (
    octets.length !== 4 ||
    !octets.every((octet) => /^(0|[1-9]\d{0,2})$/.test(octet))
  ) {
    return false;
  }

  const [first, second, third, fourth] = octets.map(Number);
  if ([first, second, third, fourth].some((octet) => octet > 255)) {
    return false;
  }

  return (
    first === 10 ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 192 && second === 168)
  );
}

function isOriginAllowed(origin: string, allowedOrigins: string[]): boolean {
  if (allowedOrigins.includes(origin)) return true;
  if (!env.isProd) {
    return (
      origin.startsWith("http://localhost:") ||
      origin.startsWith("http://127.0.0.1:") ||
      isPrivateLanViteOrigin(origin)
    );
  }
  return false;
}

export function createApp(): express.Application {
  const app = express();

  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", "data:", "https:"],
          fontSrc: ["'self'", "data:"],
          connectSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
        },
      },
      frameguard: { action: "deny" },
      referrerPolicy: { policy: "strict-origin-when-cross-origin" },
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
        if (!origin || isOriginAllowed(origin, allowedOrigins)) {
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

  // CSRF defense-in-depth for cookie-authenticated state-changing requests
  app.use("/api", (req, _res, next) => {
    const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);
    if (safeMethods.has(req.method)) {
      next();
      return;
    }

    const originHeader = req.get("origin");
    if (originHeader && !isOriginAllowed(originHeader, allowedOrigins)) {
      next(new AppError("Cross-site request blocked.", 403));
      return;
    }

    const hasSessionCookie = Boolean(req.cookies?.[AUTH_COOKIE_NAME]);
    if (hasSessionCookie) {
      const referer = req.get("referer");
      let refererAllowed = false;
      if (referer) {
        try {
          refererAllowed = isOriginAllowed(new URL(referer).origin, allowedOrigins);
        } catch {
          refererAllowed = false;
        }
      }
      const hasCustomHeader = req.get("x-requested-with") === "QviSoft-Client";
      if (!originHeader && !refererAllowed && !hasCustomHeader) {
        next(new AppError("CSRF validation failed for session cookie request.", 403));
        return;
      }
    }

    next();
  });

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

  const mcpLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many MCP requests. Please try again shortly.",
    },
  });

  const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many registration attempts. Please try again later.",
    },
  });

  app.get("/.well-known/mcp/server-card.json", (_req, res) => {
    res
      .status(200)
      .set("Content-Type", "application/mcp-server-card+json")
      .set("Cache-Control", "public, max-age=300")
      .send(JSON.stringify(MCP_SERVER_CARD));
  });

  const mcpHosts = [
    "qvisoftt.in",
    "www.qvisoftt.in",
    "localhost",
    "127.0.0.1",
  ];
  app.all(
    "/mcp",
    mcpLimiter,
    hostHeaderValidation(mcpHosts),
    originValidation(mcpHosts),
    asyncHandler(async (req, res) => {
      const mcpServer = createQviSoftMcpServer();
      const transport = new NodeStreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
        enableJsonResponse: true,
      });

      try {
        await mcpServer.connect(transport);
        await transport.handleRequest(req, res, req.body);
      } finally {
        await mcpServer.close();
      }
    })
  );

  app.use("/api", apiLimiter);
  app.get("/api/health", getHealth);
  app.use(
    "/api",
    requireDatabaseForProduction(env.isProd, isDatabaseConnected)
  );
  app.use("/api/auth/login", authLimiter);
  app.use("/api/auth/register", registerLimiter);
  app.use("/api/auth/admins", registerLimiter);
  app.use("/api/auth", authRoutes);
  app.use("/api", contentRoutes);
  app.use("/api/consultations", consultationRoutes);

  // Return JSON 404 for unknown API routes
  app.use("/api", notFoundHandler);

  // Serve built React SPA from client/dist
  const clientDistDir = resolveClientDistDir();
  if (clientDistDir) {
    app.get("/", (req, res, next) => {
      res.set(
        "Link",
        '</llms.txt>; rel="alternate"; type="text/plain", </index.md>; rel="alternate"; type="text/markdown"'
      );
      res.vary("Accept");
      const explicitlyAcceptsMarkdown = (req.get("accept") || "")
        .split(",")
        .some(
          (mediaType) =>
            mediaType.split(";", 1)[0].trim().toLowerCase() ===
            "text/markdown"
        );
      if (!explicitlyAcceptsMarkdown || !req.accepts("text/markdown")) {
        return next();
      }

      res.type("text/markdown");
      res.sendFile(path.join(clientDistDir, "index.md"));
    });
    app.use(express.static(clientDistDir));
    app.get("*", (req, res) => {
      const route = req.path.replace(/\/+$/, "").toLowerCase() || "/";
      const status = clientRoutes.has(route) ? 200 : 404;
      res.status(status).sendFile(path.join(clientDistDir, "index.html"));
    });
  } else {
    app.use(notFoundHandler);
  }

  app.use(errorHandler);

  return app;
}
