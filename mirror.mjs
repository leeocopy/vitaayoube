import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = __dirname;
const RAW = path.join(ROOT, "_raw");
const ASSETS = path.join(ROOT, "assets");
const SITE = path.join(ROOT, "site");
const ORIGIN = "https://musclerecovery.com";
const ORIGIN_HOST = "musclerecovery.com";

function rmrf(p) {
  if (!fs.existsSync(p)) return;
  spawnSync(
    "powershell",
    ["-NoProfile", "-Command", `Remove-Item -LiteralPath '${p.replace(/'/g, "''")}' -Recurse -Force -ErrorAction SilentlyContinue`],
    { stdio: "ignore" }
  );
}

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

function curlGet(url, dest, { retries = 2, allowHtml = false } = {}) {
  ensureDir(path.dirname(dest));
  for (let i = 1; i <= retries; i++) {
    const r = spawnSync(
      "curl.exe",
      [
        "-sL",
        "--max-time",
        "120",
        "-A",
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
        "-H",
        `Referer: ${ORIGIN}/`,
        "-H",
        "Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        "-o",
        dest,
        "-w",
        "%{http_code}",
        url,
      ],
      { encoding: "utf8" }
    );
    const code = String(r.stdout || "").trim();
    if (r.status === 0 && code.startsWith("2") && fs.existsSync(dest) && fs.statSync(dest).size > 40) {
      const head = fs.readFileSync(dest).subarray(0, 64).toString("utf8");
      const looksHtml = head.includes("<!DOCTYPE") || head.includes("<html");
      if (looksHtml && !allowHtml) {
        fs.unlinkSync(dest);
      } else {
        return true;
      }
    }
    spawnSync("ping", ["-n", "2", "127.0.0.1"], { stdio: "ignore" });
  }
  try {
    if (fs.existsSync(dest)) fs.unlinkSync(dest);
  } catch {}
  console.log("FAIL", url);
  return false;
}

function localPathFor(url) {
  const u = new URL(url);
  const host = u.host.replace(/\./g, "-");
  let p = decodeURIComponent(u.pathname).replace(/^\/+/, "");
  if (!p || p.endsWith("/")) p = `${p}index.html`.replace(/^\/+/, "");
  return path.join(ASSETS, host, ...p.split("/"));
}

function assetUrl(absFile) {
  return `/assets/${path.relative(ASSETS, absFile).split(path.sep).join("/")}`;
}

function shouldSkip(url) {
  try {
    const u = new URL(url);
    if (url.includes("{search_term_string}")) return true;
    if (u.pathname === "/" || u.pathname === "") return true; // don't store homepage as asset
    if (
      [
        "cdn.tolt.io",
        "app.getterms.io",
        "www.google-analytics.com",
        "www.googletagmanager.com",
        "connect.facebook.net",
        "www.facebook.com",
        "youtube.com",
        "www.youtube.com",
        "drive.google.com",
        "www.google.com",
      ].includes(u.host)
    )
      return true;
    return false;
  } catch {
    return true;
  }
}

function normalize(raw) {
  let u = String(raw || "")
    .trim()
    .replace(/\\+$/g, "")
    .replace(/[),;]+$/g, "");
  u = u.replace(/&amp;/g, "&").split("#")[0];
  if (!u || u.startsWith("data:") || u.startsWith("mailto:") || u.startsWith("tel:")) return null;
  if (u.startsWith("//")) u = "https:" + u;
  if (u.startsWith("/")) u = ORIGIN + u;
  if (!/^https?:/i.test(u)) return null;
  return u;
}

function canonicalize(url) {
  const u = new URL(url);
  u.hash = "";
  u.search = "";
  return u.toString();
}

function isSizedVariant(url) {
  // Skip WP responsive derivatives like file-300x200.png(.webp)
  return /-\d+x\d+\.(?:png|jpe?g|webp|avif|gif)(?:\.webp)?$/i.test(url);
}

function collectUrls(text, { includeSrcset = false } = {}) {
  const out = new Set();
  const add = (raw) => {
    const n = normalize(raw);
    if (!n) return;
    if (isSizedVariant(n)) return;
    out.add(n);
  };
  for (const m of text.matchAll(/(?:href|src|data-src|content|poster)=["']([^"']+)["']/gi)) add(m[1]);
  if (includeSrcset) {
    for (const m of text.matchAll(/srcset=["']([^"']+)["']/gi)) {
      for (const part of m[1].split(",")) add(part.trim().split(/\s+/)[0]);
    }
  }
  for (const m of text.matchAll(/url\((?:'|")?([^'")\s]+)(?:'|")?\)/gi)) add(m[1]);
  for (const m of text.matchAll(/https:\/\/musclerecovery\.com\/app\/(?:themes|uploads)\/[^"'\\\s)]+/g)) add(m[0]);
  for (const m of text.matchAll(/["'](\/app\/(?:themes|uploads)\/[^"']+)["']/g)) add(m[1]);
  return out;
}

function resolveCssRelative(cssFile, rel) {
  if (!rel || rel.startsWith("data:")) return null;
  try {
    const abs = path.resolve(path.dirname(cssFile), rel);
    const root = path.join(ASSETS, "musclerecovery-com");
    const relPath = path.relative(root, abs).split(path.sep).join("/");
    if (relPath.startsWith("..")) return null;
    return `${ORIGIN}/${relPath}`;
  } catch {
    return null;
  }
}

function rewriteHtml(html, urlMap) {
  html = html.replace(/(href|src|data-src|content|poster)=(["'])([^"']+)\2/gi, (full, attr, q, value) => {
    if (value.startsWith("/assets/")) return full;
    const candidates = [value, value.split("?")[0]];
    if (value.startsWith("/")) candidates.push(ORIGIN + value.split("?")[0]);
    if (value.startsWith("//musclerecovery.com")) candidates.push("https:" + value.split("?")[0]);
    for (const c of candidates) {
      if (urlMap[c]) return `${attr}=${q}${urlMap[c]}${q}`;
    }
    return full;
  });

  // Collapse srcset to locally available full-size assets only
  html = html.replace(/srcset=(["'])([^"']+)\1/gi, (full, q, value) => {
    const mappedParts = [];
    for (const part of value.split(",")) {
      const bit = part.trim();
      if (!bit) continue;
      const toks = bit.split(/\s+/);
      let url = toks[0];
      const rest = toks.slice(1).join(" ");
      // Prefer non-sized original
      const base = url.replace(/-\d+x\d+(?=\.(?:png|jpe?g|webp|avif|gif)(?:\.webp)?)/i, "");
      const mapped =
        urlMap[url] ||
        urlMap[url.split("?")[0]] ||
        urlMap[base] ||
        urlMap[base.split("?")[0]] ||
        (url.startsWith("/") ? urlMap[ORIGIN + url.split("?")[0]] : null) ||
        (base.startsWith("/") ? urlMap[ORIGIN + base.split("?")[0]] : null) ||
        (url.startsWith("http") ? urlMap[ORIGIN + new URL(base).pathname] : null);
      if (mapped) mappedParts.push((mapped + (rest ? " " + rest : "")).trim());
    }
    // dedupe by url
    const seen = new Set();
    const uniq = [];
    for (const p of mappedParts) {
      const u = p.split(/\s+/)[0];
      if (seen.has(u)) continue;
      seen.add(u);
      uniq.push(p);
    }
    if (!uniq.length) return full;
    return `srcset=${q}${uniq.join(", ")}${q}`;
  });

  for (const [remote, local] of Object.entries(urlMap).sort((a, b) => b[0].length - a[0].length)) {
    if (remote.startsWith("http")) html = html.split(remote).join(local);
  }
  return html;
}

function rewriteCss(text, cssFile, urlMap) {
  return text.replace(/url\((?:'|")?([^'")\s]+)(?:'|")?\)/g, (full, raw) => {
    if (raw.startsWith("data:")) return full;
    if (raw.startsWith("http")) {
      const mapped = urlMap[raw] || urlMap[raw.split("?")[0]];
      return mapped ? `url(${mapped})` : full;
    }
    if (raw.startsWith("/")) {
      const mapped = urlMap[ORIGIN + raw.split("?")[0]];
      return mapped ? `url(${mapped})` : full;
    }
    const abs = resolveCssRelative(cssFile, raw);
    if (abs && urlMap[abs]) return `url(${urlMap[abs]})`;
    return full;
  });
}

function walkFiles(dir, pred) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkFiles(p, pred));
    else if (pred(p)) out.push(p);
  }
  return out;
}

console.log("Cleaning…");
rmrf(path.join(SITE, "assets"));
rmrf(SITE);
rmrf(ASSETS);
ensureDir(RAW);
ensureDir(ASSETS);
ensureDir(SITE);

console.log("Fetching homepage…");
const homePath = path.join(RAW, "index.html");
if (!curlGet(ORIGIN + "/", homePath, { allowHtml: true })) {
  console.error("homepage failed");
  process.exit(1);
}
const html = fs.readFileSync(homePath, "utf8");

const pending = collectUrls(html, { includeSrcset: false });
for (const u of [
  `${ORIGIN}/app/themes/muscle-recovery/public/app.2b7accfd.css`,
  `${ORIGIN}/app/themes/muscle-recovery/public/app.463700b3.js`,
  `${ORIGIN}/app/themes/muscle-recovery/resources/scripts/hubspot-form.js`,
  `${ORIGIN}/wp/wp-includes/js/jquery/jquery.min.js`,
  `${ORIGIN}/wp/wp-includes/js/jquery/jquery-migrate.min.js`,
])
  pending.add(u);

const downloaded = new Map();
const seen = new Set();

while (pending.size) {
  const url = pending.values().next().value;
  pending.delete(url);
  let key;
  try {
    key = canonicalize(url);
  } catch {
    continue;
  }
  if (seen.has(key)) continue;
  seen.add(key);
  if (shouldSkip(key)) continue;

  let host;
  try {
    host = new URL(key).host;
  } catch {
    continue;
  }
  if (host !== ORIGIN_HOST && host !== `www.${ORIGIN_HOST}`) continue;

  const dest = localPathFor(key);
  process.stdout.write(`GET ${key}\n`);
  if (!curlGet(key, dest)) continue;
  downloaded.set(key, dest);

  const ext = path.extname(dest).toLowerCase();
  if ([".css", ".js", ".webmanifest", ".json"].includes(ext)) {
    const text = fs.readFileSync(dest, "utf8");
    for (const u of collectUrls(text)) {
      try {
        const k = canonicalize(u);
        if (!seen.has(k)) pending.add(u);
      } catch {}
    }
    if (ext === ".css") {
      for (const m of text.matchAll(/url\((?:'|")?(\.\.?\/[^'")\s]+)(?:'|")?\)/g)) {
        const abs = resolveCssRelative(dest, m[1]);
        if (abs && !seen.has(abs)) pending.add(abs);
      }
    }
  }
}

const urlMap = {};
for (const [remote, file] of downloaded.entries()) {
  const local = assetUrl(file);
  urlMap[remote] = local;
  try {
    urlMap[new URL(remote).pathname] = local;
  } catch {}
}

for (const css of walkFiles(ASSETS, (p) => p.endsWith(".css"))) {
  const text = fs.readFileSync(css, "utf8");
  const next = rewriteCss(text, css, urlMap);
  if (next !== text) {
    fs.writeFileSync(css, next);
    console.log("rewrote css", path.relative(ASSETS, css));
  }
}
for (const js of walkFiles(ASSETS, (p) => p.endsWith(".js"))) {
  let text = fs.readFileSync(js, "utf8");
  let next = text;
  for (const [remote, local] of Object.entries(urlMap).sort((a, b) => b[0].length - a[0].length)) {
    if (remote.startsWith("http")) next = next.split(remote).join(local);
  }
  if (next !== text) {
    fs.writeFileSync(js, next);
    console.log("rewrote js", path.relative(ASSETS, js));
  }
}

let siteHtml = rewriteHtml(html, urlMap);
siteHtml = siteHtml.replace(/<script[^>]+src="https:\/\/cdn\.tolt\.io\/[^"]+"[^>]*>\s*<\/script>/gi, "<!-- tolt omitted -->");
siteHtml = siteHtml.replace(/<script[^>]+src="https:\/\/app\.getterms\.io\/[^"]+"[^>]*>\s*<\/script>/gi, "<!-- getterms omitted -->");
siteHtml = siteHtml.replace(/<script[^>]+src="\/cdn-cgi\/scripts\/[^"]+"[^>]*>\s*<\/script>/gi, "<!-- cf email-decode omitted -->");
const inject = '<script src="/js/local-forms.js"></script><script src="/js/local-runtime.js"></script></body>';
siteHtml = siteHtml.includes("</body>") ? siteHtml.replace("</body>", inject) : siteHtml + inject;
fs.writeFileSync(path.join(SITE, "index.html"), siteHtml);

spawnSync("cmd", ["/c", `mklink /J "${path.join(SITE, "assets")}" "${ASSETS}"`], { stdio: "ignore" });

const missing = [];
for (const u of collectUrls(html)) {
  try {
    const key = canonicalize(u);
    if (new URL(key).host !== ORIGIN_HOST) continue;
    if (shouldSkip(key)) continue;
    if (!downloaded.has(key)) missing.push(key);
  } catch {}
}
fs.writeFileSync(path.join(ROOT, "download-failures.txt"), missing.join("\n") + (missing.length ? "\n" : ""));
fs.writeFileSync(
  path.join(ROOT, "mirror-map.json"),
  JSON.stringify(Object.fromEntries(Object.entries(urlMap).filter(([k]) => k.startsWith("http")).sort()), null, 2)
);
console.log(`Done. files=${walkFiles(ASSETS, () => true).length} mapped=${downloaded.size} missing=${missing.length}`);
