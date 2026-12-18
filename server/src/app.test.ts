import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import express from "express";
import { createApp } from "./app";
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
