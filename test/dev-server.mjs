// Local preview with a FAKE database and FAKE LiveKit, to click through the site without any account.
//   npm run build && node test/dev-server.mjs   -> http://localhost:4173  (teacher: teacher / demo-teacher)
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { useEnv } from "./fakes.mjs";
try { for (const l of fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".env.local"), "utf8").split("\n")) { const m = l.match(/^([A-Z0-9_]+)=(.*)$/); if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].trim(); } } catch {}
useEnv({ TEACHER_PASSWORD: "demo-teacher" });
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "dist");
const { rewrites } = JSON.parse(fs.readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
const types = { ".html": "text/html", ".js": "text/javascript", ".mp3": "audio/mpeg", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".css": "text/css", ".wasm": "application/wasm", ".json": "application/json", ".webp": "image/webp" };
http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://x");
  if (u.pathname.startsWith("/api/")) {
    let raw = ""; for await (const c of req) raw += c;
    const rewrite = rewrites.find((entry) => entry.source === u.pathname);
    if (rewrite) {
      const to = new URL(rewrite.destination, u);
      u.pathname = to.pathname;
      for (const [key, value] of to.searchParams) u.searchParams.set(key, value);
    }
    const name = u.pathname.slice(5).replace(/[^a-z]/g, "");
    const mod = await import("../api/" + name + ".js").catch(() => null);
    if (!mod) { res.writeHead(404, { "Content-Type": "application/json" }); return res.end("{}"); }
    req.body = raw ? JSON.parse(raw) : {}; req.query = Object.fromEntries(u.searchParams);
    res.status = (s) => { res.statusCode = s; return res; }; res.json = (j) => { res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(j)); };
    return mod.default(req, res);
  }
  const f = path.join(dist, u.pathname.endsWith("/") ? path.normalize(u.pathname) + "index.html" : path.normalize(u.pathname));
  if (!f.startsWith(dist) || !fs.existsSync(f)) { res.writeHead(404); return res.end("not found"); }
  const st = fs.statSync(f), etag = `"${st.size}-${st.mtimeMs}"`;   // like Vercel, so the "new version" check can be tried locally
  res.writeHead(200, { "Content-Type": types[path.extname(f)] || "application/octet-stream", ETag: etag });
  if (req.method === "HEAD") return res.end();
  fs.createReadStream(f).pipe(res);
}).listen(Number(process.env.CHESS_TEST_PORT) || 4173, "localhost", function () {
  console.log("Chess Sathi demo on http://localhost:" + this.address().port);
});
