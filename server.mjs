import { spawnSync } from "node:child_process";
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

export function listenPort(fallback = 4173) {
  const raw = process.env.PORT;
  if (raw === undefined || raw === "") return fallback;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) return fallback;
  return parsed;
}

export function startStaticServer({ root, port, host = "0.0.0.0" }) {
  const rootDir = normalize(root);

  const server = createServer((req, res) => {
    const method = req.method || "GET";
    if (method !== "GET" && method !== "HEAD") {
      res.writeHead(405, { allow: "GET, HEAD" });
      res.end();
      return;
    }

    let pathname = "/";
    try {
      pathname = decodeURIComponent(new URL(req.url || "/", "http://localhost").pathname);
    } catch {
      res.writeHead(400, { "content-type": "text/plain; charset=utf-8" });
      res.end(method === "HEAD" ? undefined : "Bad request");
      return;
    }
    if (pathname.includes("\0")) {
      res.writeHead(400, { "content-type": "text/plain; charset=utf-8" });
      res.end(method === "HEAD" ? undefined : "Bad request");
      return;
    }

    const relative = pathname.replace(/^\/+/, "");
    const candidate = normalize(join(rootDir, relative));
    if (candidate !== rootDir && !candidate.startsWith(rootDir + sep)) {
      res.writeHead(403, { "content-type": "text/plain; charset=utf-8" });
      res.end(method === "HEAD" ? undefined : "Forbidden");
      return;
    }

    let file = candidate;
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");

    const found = existsSync(file) && statSync(file).isFile();
    if (!found) {
      if (extname(pathname)) {
        res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
        res.end(method === "HEAD" ? undefined : "Not found");
        return;
      }
      file = join(rootDir, "index.html");
      if (!existsSync(file)) {
        res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
        res.end(method === "HEAD" ? undefined : "Build output is missing");
        return;
      }
    }

    const type = MIME[extname(file)] || "application/octet-stream";
    const cache =
      extname(file) === ".html" ? "no-cache" : "public, max-age=31536000, immutable";
    res.writeHead(200, { "content-type": type, "cache-control": cache });
    if (method === "HEAD") {
      res.end();
      return;
    }
    createReadStream(file).pipe(res);
  });

  return new Promise((resolve, reject) => {
    const onError = (error) => reject(error);
    server.once("error", onError);
    server.listen(port, host, () => {
      server.off("error", onError);
      resolve(server);
    });
  });
}

const launchedDirectly =
  process.argv[1] !== undefined && normalize(process.argv[1]) === normalize(fileURLToPath(import.meta.url));

if (launchedDirectly) {
  const port = listenPort();
  const projectDir = fileURLToPath(new URL(".", import.meta.url));
  const root = join(projectDir, "dist");
  if (!existsSync(join(root, "index.html"))) {
    const build = spawnSync("npm", ["run", "build"], { cwd: projectDir, stdio: "inherit" });
    if (build.status !== 0) process.exit(build.status ?? 1);
  }
  startStaticServer({ root, port })
    .then(() => {
      console.log(`Serving ${root} on 0.0.0.0:${port}`);
    })
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}
