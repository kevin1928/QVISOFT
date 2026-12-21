import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import express from "express";
import { createApp } from "./app";
import { resolveMongoDbName } from "./config/db";
import { env } from "./config/env";
import { errorHandler } from "./middleware/errorHandler";
import { requireDatabaseForProduction } from "./middleware/requireDatabase";

let server: Server;
let apiUrl: string;

before(async () => {
  server = createApp().listen(0, "127.0.0.1");
  await new Promise<void>((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  const address = server.address() as AddressInfo;
  apiUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  server.closeAllConnections();
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("allows the Vite client from a private LAN address in development", async () => {
  const response = await fetch(`${apiUrl}/api/health`, {
    method: "OPTIONS",
    headers: {
      Origin: "http://192.168.31.77:3000",
      "Access-Control-Request-Method": "POST",
    },
  });

  assert.equal(response.status, 204);
  assert.equal(
    response.headers.get("access-control-allow-origin"),
    "http://192.168.31.77:3000"
  );
});

test("does not allow private LAN origins on arbitrary ports", async () => {
  const response = await fetch(`${apiUrl}/api/health`, {
    method: "OPTIONS",
    headers: {
      Origin: "http://192.168.31.77:3001",
      "Access-Control-Request-Method": "POST",
    },
  });

  assert.equal(response.status, 403);
  assert.equal(response.headers.get("access-control-allow-origin"), null);
});

test("reports server uptime and database state from the health endpoint", async () => {
  const response = await fetch(`${apiUrl}/api/health`);
  const payload = (await response.json()) as {
    success: boolean;
    data: {
      status: "ok" | "degraded";
      uptimeSeconds: number;
      database: { state: string; readyState: number };
    };
  };

  assert.ok(response.status === 200 || response.status === 503);
  assert.equal(payload.success, true);
  assert.ok(payload.data.uptimeSeconds >= 0);
  assert.ok(["connected", "disconnected", "connecting", "disconnecting"].includes(
    payload.data.database.state
  ));
  assert.ok([0, 1, 2, 3].includes(payload.data.database.readyState));
});

test("returns a JSON 404 for unknown API routes", async () => {
  const response = await fetch(`${apiUrl}/api/does-not-exist`);
  const payload = (await response.json()) as {
    success: boolean;
    message: string;
  };

  assert.equal(response.status, 404);
  assert.match(response.headers.get("content-type") || "", /application\/json/);
  assert.equal(payload.success, false);
  assert.match(payload.message, /route not found/i);
});

test("returns a real 404 for unknown pages while serving known SPA routes", async () => {
  for (const route of ["/about", "/terms"]) {
    const knownPageResponse = await fetch(`${apiUrl}${route}`);
    assert.equal(knownPageResponse.status, 200);
    assert.match(
      knownPageResponse.headers.get("content-type") || "",
      /text\/html/
    );
  }

  const missingPageResponse = await fetch(
    `${apiUrl}/this-page-does-not-exist`
  );
  assert.equal(missingPageResponse.status, 404);
  assert.match(
    missingPageResponse.headers.get("content-type") || "",
    /text\/html/
  );
});

test("serves Markdown for explicit requests and HTML otherwise", async () => {
  const markdownResponse = await fetch(`${apiUrl}/`, {
    headers: { Accept: "text/markdown, text/plain;q=0.5" },
  });
  const markdown = await markdownResponse.text();

  assert.equal(markdownResponse.status, 200);
  assert.match(
    markdownResponse.headers.get("content-type") || "",
    /text\/markdown/
  );
  assert.match(markdownResponse.headers.get("vary") || "", /Accept/i);
  assert.match(
    markdownResponse.headers.get("link") || "",
    /<\/llms\.txt>; rel="alternate"; type="text\/plain"/
  );
  assert.match(
    markdownResponse.headers.get("link") || "",
    /<\/index\.md>; rel="alternate"; type="text\/markdown"/
  );
  assert.match(markdown, /^# QviSoft Technical Services/m);

  const htmlResponse = await fetch(`${apiUrl}/`, {
    headers: { Accept: "text/html" },
  });
  assert.equal(htmlResponse.status, 200);
  assert.match(
    htmlResponse.headers.get("content-type") || "",
    /text\/html/
  );
  assert.match(htmlResponse.headers.get("vary") || "", /Accept/i);
  assert.match(
    htmlResponse.headers.get("link") || "",
    /<\/llms\.txt>; rel="alternate"; type="text\/plain"/
  );
});

test("serves the MCP Server Card as JSON instead of the React app", async () => {
  const response = await fetch(`${apiUrl}/.well-known/mcp/server-card.json`);
  const payload = (await response.json()) as {
    $schema: string;
    name: string;
    version: string;
    capabilities: { tools: Record<string, never> };
    remotes: Array<{
      type: string;
      url: string;
      supportedProtocolVersions: string[];
    }>;
  };

  assert.equal(response.status, 200);
  assert.match(
    response.headers.get("content-type") || "",
    /application\/mcp-server-card\+json/
  );
  assert.equal(
    payload.$schema,
    "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json"
  );
  assert.equal(payload.name, "in.qvisoftt/qvisoft-public");
  assert.equal(payload.version, "1.0.0");
  assert.deepEqual(payload.capabilities, { tools: {} });
  assert.deepEqual(payload.remotes[0], {
    type: "streamable-http",
    url: "https://qvisoftt.in/mcp",
    supportedProtocolVersions: ["2025-11-25"],
  });
});

test("exposes only read-only public catalog tools over MCP", async () => {
  const response = await fetch(`${apiUrl}/mcp`, {
    method: "POST",
    headers: {
      Accept: "application/json, text/event-stream",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list",
      params: {},
    }),
  });
  const payload = (await response.json()) as {
    result?: {
      tools?: Array<{
        name: string;
        annotations?: { readOnlyHint?: boolean };
      }>;
    };
  };

  assert.equal(response.status, 200);
  assert.deepEqual(
    payload.result?.tools?.map((tool) => tool.name),
    ["list_services", "list_case_studies", "list_faqs"]
  );
  assert.ok(
    payload.result?.tools?.every((tool) => tool.annotations?.readOnlyHint)
  );
});

test("runs a public catalog MCP tool without exposing private API data", async () => {
  const response = await fetch(`${apiUrl}/mcp`, {
    method: "POST",
    headers: {
      Accept: "application/json, text/event-stream",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: {
        name: "list_services",
        arguments: { category: "Engineering & QA" },
      },
    }),
  });
  const payload = (await response.json()) as {
    result?: { content?: Array<{ type: string; text: string }> };
    error?: { message: string };
  };

  assert.equal(response.status, 200);
  assert.equal(payload.error, undefined);
  const content = payload.result?.content?.[0];
  assert.ok(content);
  assert.equal(content.type, "text");
  const services = JSON.parse(content.text) as Array<{ category: string }>;
  assert.ok(services.length > 0);
  assert.ok(services.every((service) => service.category === "Engineering & QA"));
});

test("rejects cross-origin browser requests to the MCP endpoint", async () => {
  const response = await fetch(`${apiUrl}/mcp`, {
    method: "POST",
    headers: {
      Accept: "application/json, text/event-stream",
      "Content-Type": "application/json",
      Origin: "https://untrusted.example",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/list",
      params: {},
    }),
  });

  assert.equal(response.status, 403);
});

test("does not allow administrator creation without an authenticated session", async () => {
  const response = await fetch(`${apiUrl}/api/auth/admins`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "New Admin",
      email: "new-admin@example.com",
      password: "A-strong-password-123",
    }),
  });
  const payload = (await response.json()) as {
    success: boolean;
    message: string;
  };

  assert.equal(response.status, 401);
  assert.equal(payload.success, false);
  assert.match(payload.message, /authentication required/i);
});

async function signIn(email: string, password: string): Promise<string> {
  const response = await fetch(`${apiUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  assert.equal(response.status, 200);
  const setCookie = response.headers.get("set-cookie");
  assert.ok(setCookie);
  return setCookie.split(";")[0];
}

test("does not allow a regular user to create an administrator", async () => {
  const cookie = await signIn("user@qvisoft.com", "User@12345");
  const response = await fetch(`${apiUrl}/api/auth/admins`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Requested-With": "QviSoft-Client",
      Cookie: cookie,
    },
    body: JSON.stringify({
      name: "New Admin",
      email: "new-admin@example.com",
      password: "A-strong-password-123",
    }),
  });
  const payload = (await response.json()) as {
    success: boolean;
    message: string;
  };

  assert.equal(response.status, 403);
  assert.equal(payload.success, false);
  assert.match(payload.message, /administrator privileges/i);
});

test("requires a database before an admin can create another administrator", async () => {
  const cookie = await signIn("admin@qvisoft.com", "Admin@12345");
  const invalidPasswordResponse = await fetch(`${apiUrl}/api/auth/admins`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Requested-With": "QviSoft-Client",
      Cookie: cookie,
    },
    body: JSON.stringify({
      name: "New Admin",
      email: "new-admin@example.com",
      password: "shortpass",
    }),
  });
  assert.equal(invalidPasswordResponse.status, 400);

  const response = await fetch(`${apiUrl}/api/auth/admins`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Requested-With": "QviSoft-Client",
      Cookie: cookie,
    },
    body: JSON.stringify({
      name: "New Admin",
      email: "new-admin@example.com",
      password: "A-strong-password-123",
    }),
  });

  assert.equal(response.status, 503);
});

test("returns 503 instead of using volatile storage in production when MongoDB is down", async () => {
  const guardedApp = express();
  guardedApp.use(requireDatabaseForProduction(true, () => false));
  guardedApp.get("/api/data", (_req, res) => res.sendStatus(204));
  guardedApp.use(errorHandler);

  const guardedServer = guardedApp.listen(0, "127.0.0.1");
  await new Promise<void>((resolve, reject) => {
    guardedServer.once("listening", resolve);
    guardedServer.once("error", reject);
  });

  try {
    const address = guardedServer.address() as AddressInfo;
    const response = await fetch(`http://127.0.0.1:${address.port}/api/data`);
    const payload = (await response.json()) as {
      success: boolean;
      message: string;
    };

    assert.equal(response.status, 503);
    assert.equal(payload.success, false);
    assert.match(payload.message, /temporarily unavailable/i);
  } finally {
    guardedServer.closeAllConnections();
    await new Promise<void>((resolve, reject) => {
      guardedServer.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("allows development API requests to use the in-memory fallback", async () => {
  const guardedApp = express();
  guardedApp.use(requireDatabaseForProduction(false, () => false));
  guardedApp.get("/api/data", (_req, res) => res.sendStatus(204));

  const guardedServer = guardedApp.listen(0, "127.0.0.1");
  await new Promise<void>((resolve, reject) => {
    guardedServer.once("listening", resolve);
    guardedServer.once("error", reject);
  });

  try {
    const address = guardedServer.address() as AddressInfo;
    const response = await fetch(`http://127.0.0.1:${address.port}/api/data`);
    assert.equal(response.status, 204);
  } finally {
    guardedServer.closeAllConnections();
    await new Promise<void>((resolve, reject) => {
      guardedServer.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("defaults MongoDB database name to qvisoft when URI omits a database path", () => {
  assert.equal(
    resolveMongoDbName(
      "mongodb+srv://user:pass@cluster0.example.mongodb.net/?compressors=zlib"
    ),
    "qvisoft"
  );
  assert.equal(
    resolveMongoDbName("mongodb+srv://user:pass@cluster0.example.mongodb.net"),
    "qvisoft"
  );
  assert.equal(
    resolveMongoDbName(
      "mongodb+srv://user:pass@cluster0.example.mongodb.net/custom_db?retryWrites=true"
    ),
    "custom_db"
  );
});

test("refuses to report a consultation as saved when MONGODB_URI is configured but disconnected", async () => {
  const response = await fetch(`${apiUrl}/api/consultations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Requested-With": "QviSoft-Client",
    },
    body: JSON.stringify({
      name: "Test Visitor",
      email: "visitor@example.com",
      company: "Example Co",
      service: "Website Development",
      message: "Checking that consultations never silently drop when MongoDB is offline.",
    }),
  });
  const payload = (await response.json()) as {
    success: boolean;
    message: string;
  };

  if (env.hasExplicitMongodbUri) {
    assert.equal(response.status, 503);
    assert.equal(payload.success, false);
    assert.match(payload.message, /database connection is currently unavailable/i);
  } else {
    assert.equal(response.status, 201);
    assert.equal(payload.success, true);
  }
});
