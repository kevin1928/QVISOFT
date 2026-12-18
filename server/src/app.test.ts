import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { createApp } from "./app";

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
