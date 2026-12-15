import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { listenPort, startStaticServer } from "./server.mjs";

async function withServer(root, fn) {
  const probe = createServer();
  const port = await new Promise((resolve, reject) => {
    probe.once("error", reject);
    probe.listen(0, "0.0.0.0", () => {
      const address = probe.address();
      resolve(typeof address === "object" && address ? address.port : 0);
    });
  });
  await new Promise((resolve, reject) => probe.close((error) => (error ? reject(error) : resolve())));

  const server = await startStaticServer({ root, port, host: "0.0.0.0" });
  try {
    await fn(port);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  }
}

test("listenPort follows PORT and falls back to the preview port", () => {
  const previous = process.env.PORT;
  delete process.env.PORT;
  assert.equal(listenPort(), 4173);
  process.env.PORT = "8080";
  assert.equal(listenPort(), 8080);
  process.env.PORT = "nope";
  assert.equal(listenPort(), 4173);
  if (previous === undefined) delete process.env.PORT;
  else process.env.PORT = previous;
});

test("serves the built app on every interface, including the case page", async () => {
  const root = await mkdtemp(join(tmpdir(), "menu-catalog-"));
  await mkdir(join(root, "assets"));
  await writeFile(join(root, "index.html"), "<title>Merchant Catalog prototype</title> The case");
  await writeFile(join(root, "assets", "index.js"), "console.log('The case')");
  try {
    await withServer(root, async (port) => {
      const page = await fetch(`http://127.0.0.1:${port}/`);
      assert.equal(page.status, 200);
      assert.match(page.headers.get("content-type") || "", /text\/html/);
      assert.match(await page.text(), /The case/);

      const head = await fetch(`http://127.0.0.1:${port}/`, { method: "HEAD" });
      assert.equal(head.status, 200);

      const script = await fetch(`http://127.0.0.1:${port}/assets/index.js`);
      assert.equal(script.status, 200);
      assert.match(script.headers.get("content-type") || "", /javascript/);

      const missing = await fetch(`http://127.0.0.1:${port}/assets/missing.js`);
      assert.equal(missing.status, 404);

      const secret = join(root, "..", "secret.txt");
      await writeFile(secret, "do-not-serve");
      const escaped = await fetch(`http://127.0.0.1:${port}/%2e%2e/secret.txt`);
      const body = await escaped.text();
      assert.notEqual(escaped.status, 200);
      assert.equal(body.includes("do-not-serve"), false);
      await rm(secret, { force: true });
    });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
