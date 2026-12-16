const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const PORT = Number(process.env.PORT) || 4174;
const ROOT = path.join(__dirname, "site");
const DATA_DIR = path.join(__dirname, "data");
const SUBMISSIONS = path.join(DATA_DIR, "submissions.json");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".map": "application/json",
  ".webmanifest": "application/manifest+json",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

function ensureData() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(SUBMISSIONS)) fs.writeFileSync(SUBMISSIONS, "[]\n", "utf8");
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

const ORIGIN_ASSETS = path.join(__dirname, "assets", "musclerecovery-com");

function resolveFile(urlPath) {
  let clean = decodeURIComponent(urlPath.split("?")[0]);
  if (clean.endsWith("/")) clean += "index.html";

  const candidates = [];
  candidates.push(path.normalize(path.join(ROOT, clean)));

  // Original WordPress theme paths (/app/..., /wp/...) live under mirrored assets
  if (clean.startsWith("/app/") || clean.startsWith("/wp/")) {
    candidates.push(path.normalize(path.join(ORIGIN_ASSETS, clean.replace(/^\/+/, ""))));
    // Prefer webp when png/jpg missing
    if (/\.(png|jpe?g)$/i.test(clean)) {
      candidates.push(path.normalize(path.join(ORIGIN_ASSETS, clean.replace(/^\/+/, "") + ".webp")));
    }
  }

  for (const filePath of candidates) {
    const rootOk =
      filePath.startsWith(ROOT) || filePath.startsWith(ORIGIN_ASSETS);
    if (!rootOk) continue;
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) return filePath;
    if (!path.extname(filePath)) {
      const withHtml = filePath + ".html";
      if (fs.existsSync(withHtml) && fs.statSync(withHtml).isFile()) return withHtml;
      const asIndex = path.join(filePath, "index.html");
      if (fs.existsSync(asIndex) && fs.statSync(asIndex).isFile()) return asIndex;
    }
  }
  return null;
}

async function handleForm(req, res) {
  ensureData();
  const raw = await readBody(req);
  let payload = {};
  const ctype = String(req.headers["content-type"] || "");
  if (ctype.includes("application/json")) {
    try {
      payload = JSON.parse(raw.toString("utf8") || "{}");
    } catch {
      payload = { raw: raw.toString("utf8") };
    }
  } else if (ctype.includes("application/x-www-form-urlencoded")) {
    const params = new URLSearchParams(raw.toString("utf8"));
    for (const [k, v] of params.entries()) payload[k] = v;
  } else if (ctype.includes("multipart/form-data")) {
    // lightweight parse of text fields only
    const text = raw.toString("utf8");
    const fields = {};
    const re = /Content-Disposition: form-data; name="([^"]+)"\r?\n\r?\n([\s\S]*?)\r?\n--/g;
    let m;
    while ((m = re.exec(text))) fields[m[1]] = m[2].trim();
    payload = fields;
  } else {
    // try urlencoded fallback
    try {
      const params = new URLSearchParams(raw.toString("utf8"));
      for (const [k, v] of params.entries()) payload[k] = v;
      if (!Object.keys(payload).length) payload = { raw: raw.toString("utf8") };
    } catch {
      payload = { raw: raw.toString("utf8") };
    }
  }

  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    receivedAt: new Date().toISOString(),
    form: payload.form || payload.action || payload["data-name"] || "unknown",
    page: payload.page || req.headers.referer || null,
    fields: payload.fields || payload,
    ip: req.socket.remoteAddress,
  };

  const list = JSON.parse(fs.readFileSync(SUBMISSIONS, "utf8") || "[]");
  list.push(entry);
  fs.writeFileSync(SUBMISSIONS, JSON.stringify(list, null, 2) + "\n", "utf8");

  // WordPress admin-ajax style + simple ok style
  res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
  res.end(
    JSON.stringify({
      success: true,
      ok: true,
      id: entry.id,
      data: { message: "Submitted locally", id: entry.id },
      message: "Submitted locally",
    })
  );
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

    if (
      (req.method === "POST" && (url.pathname === "/api/forms" || url.pathname === "/wp/wp-admin/admin-ajax.php")) ||
      (req.method === "POST" && url.pathname.startsWith("/api/"))
    ) {
      return handleForm(req, res);
    }

    if (req.method === "GET" && url.pathname === "/api/forms") {
      ensureData();
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      return res.end(fs.readFileSync(SUBMISSIONS, "utf8"));
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD, POST" });
      return res.end("Method Not Allowed");
    }

    const filePath = resolveFile(url.pathname === "/" ? "/index.html" : url.pathname);
    if (!filePath) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Not Found");
    }

    const ext = path.extname(filePath).toLowerCase();
    const type = MIME[ext] || "application/octet-stream";
    const stat = fs.statSync(filePath);
    const total = stat.size;
    const range = req.headers.range;

    if (range && (ext === ".mp4" || ext === ".webm")) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (m) {
        const start = m[1] ? parseInt(m[1], 10) : 0;
        const end = m[2] ? Math.min(parseInt(m[2], 10), total - 1) : total - 1;
        res.writeHead(206, {
          "Content-Range": `bytes ${start}-${end}/${total}`,
          "Accept-Ranges": "bytes",
          "Content-Length": end - start + 1,
          "Content-Type": type,
          "Cache-Control": "public, max-age=86400",
        });
        if (req.method === "HEAD") return res.end();
        return fs.createReadStream(filePath, { start, end }).pipe(res);
      }
    }

    const data = fs.readFileSync(filePath);
    res.writeHead(200, {
      "Content-Type": type,
      "Content-Length": total,
      "Accept-Ranges": "bytes",
      "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=86400",
    });
    if (req.method === "HEAD") return res.end();
    res.end(data);
  } catch (err) {
    console.error(err);
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Server Error");
  }
});

ensureData();
server.listen(PORT, () => {
  console.log(`Muscle Recovery template2 → http://localhost:${PORT}`);
  console.log(`Forms API                 → POST http://localhost:${PORT}/api/forms`);
});
