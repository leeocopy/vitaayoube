import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const ASSETS = path.join(ROOT, "assets");
const SITE = path.join(ROOT, "site");
const RAW = path.join(ROOT, "_raw", "index.html");
const ORIGIN = "https://musclerecovery.com";
const failures = fs
  .readFileSync(path.join(ROOT, "download-failures.txt"), "utf8")
  .split(/\r?\n/)
  .map((s) => s.trim())
  .filter(Boolean)
  .filter((u) => u.startsWith("http") && !u.includes("*") && !u.includes("cdn-cgi") && !u.endsWith("/"));

function curlGet(url, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  for (let i = 0; i < 4; i++) {
    const r = spawnSync(
      "curl.exe",
      [
        "-sL",
        "--max-time",
        "120",
        "-A",
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/122.0.0.0",
        "-H",
        `Referer: ${ORIGIN}/`,
        "-H",
        "Accept: image/webp,image/apng,image/*,*/*;q=0.8",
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
      const head = fs.readFileSync(dest).subarray(0, 32).toString("utf8");
      if (!head.includes("<!DOCTYPE") && !head.includes("<html")) return true;
      fs.unlinkSync(dest);
    }
    spawnSync("ping", ["-n", String(2 + i), "127.0.0.1"], { stdio: "ignore" });
  }
  try {
    if (fs.existsSync(dest)) fs.unlinkSync(dest);
  } catch {}
  return false;
}

function localPath(url) {
  const u = new URL(url);
  const host = u.host.replace(/\./g, "-");
  const p = decodeURIComponent(u.pathname).replace(/^\/+/, "");
  return path.join(ASSETS, host, ...p.split("/"));
}

function assetUrl(abs) {
  return `/assets/${path.relative(ASSETS, abs).split(path.sep).join("/")}`;
}

const got = new Map();
for (const url of failures) {
  const candidates = [];
  if (!url.endsWith(".webp")) candidates.push(url + ".webp");
  candidates.push(url);
  let ok = false;
  for (const c of candidates) {
    const dest = localPath(c);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 40) {
      got.set(url, dest);
      got.set(c, dest);
      ok = true;
      break;
    }
    console.log("RETRY", c);
    if (curlGet(c, dest)) {
      got.set(url, dest);
      got.set(c, dest);
      ok = true;
      break;
    }
  }
  if (!ok) console.log("STILL FAIL", url);
}

// Also retry fonts + jquery + hubspot from failures / known list
const extras = [
  `${ORIGIN}/wp/wp-includes/js/jquery/jquery.min.js`,
  `${ORIGIN}/wp/wp-includes/js/jquery/jquery-migrate.min.js`,
  `${ORIGIN}/app/themes/muscle-recovery/resources/scripts/hubspot-form.js`,
  `${ORIGIN}/app/themes/muscle-recovery/public/manifest/apple-touch-icon.png`,
  `${ORIGIN}/app/themes/muscle-recovery/public/manifest/safari-pinned-tab.svg`,
  `${ORIGIN}/app/themes/muscle-recovery/public/images/landing-hero-glow-effect.png`,
  `${ORIGIN}/app/themes/muscle-recovery/public/images/landing-hero-glow-effect.png.webp`,
];
for (const url of extras) {
  const dest = localPath(url);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 40) {
    got.set(url, dest);
    continue;
  }
  console.log("EXTRA", url);
  if (curlGet(url, dest)) got.set(url, dest);
}

// Build url map from ALL assets on disk
const urlMap = {};
function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p);
    else {
      const rel = path.relative(ASSETS, p).split(path.sep).join("/");
      const local = `/assets/${rel}`;
      if (rel.startsWith("musclerecovery-com/")) {
        const remote = ORIGIN + "/" + rel.slice("musclerecovery-com/".length);
        urlMap[remote] = local;
        urlMap["/" + rel.slice("musclerecovery-com/".length)] = local;
        // map png -> webp file if only webp exists
        if (remote.endsWith(".webp") && remote.includes(".png.webp")) {
          const png = remote.replace(/\.webp$/, "");
          if (!urlMap[png]) urlMap[png] = local;
        }
        if (remote.endsWith(".webp") && remote.includes(".jpg.webp")) {
          const jpg = remote.replace(/\.webp$/, "");
          if (!urlMap[jpg]) urlMap[jpg] = local;
        }
      }
    }
  }
}
walk(ASSETS);
for (const [u, f] of got) urlMap[u] = assetUrl(f);

let html = fs.readFileSync(RAW, "utf8");

function mapUrl(value) {
  if (!value || value.startsWith("/assets/")) return value;
  const clean = value.split("?")[0];
  const candidates = [value, clean];
  if (clean.startsWith("/")) candidates.push(ORIGIN + clean);
  if (clean.startsWith("https://musclerecovery.com")) {
    candidates.push(clean + ".webp");
    // sized -> unsized
    const unsized = clean.replace(/-\d+x\d+(?=\.(?:png|jpe?g|webp|avif|gif))/i, "");
    candidates.push(unsized, unsized + ".webp");
  }
  if (clean.startsWith("/")) {
    candidates.push(ORIGIN + clean + ".webp");
    const unsized = clean.replace(/-\d+x\d+(?=\.(?:png|jpe?g|webp|avif|gif))/i, "");
    candidates.push(ORIGIN + unsized, ORIGIN + unsized + ".webp");
  }
  for (const c of candidates) if (urlMap[c]) return urlMap[c];
  return value;
}

html = html.replace(/(href|src|data-src|content|poster)=(["'])([^"']+)\2/gi, (full, attr, q, value) => {
  const mapped = mapUrl(value);
  return `${attr}=${q}${mapped}${q}`;
});

html = html.replace(/srcset=(["'])([^"']+)\1/gi, (full, q, value) => {
  const parts = [];
  const seen = new Set();
  for (const part of value.split(",")) {
    const bit = part.trim();
    if (!bit) continue;
    const toks = bit.split(/\s+/);
    const mapped = mapUrl(toks[0]);
    if (!mapped.startsWith("/assets/")) continue;
    if (seen.has(mapped)) continue;
    seen.add(mapped);
    parts.push(mapped);
  }
  if (!parts.length) return full;
  return `srcset=${q}${parts.join(", ")}${q}`;
});

// absolute leftover replacements longest-first
for (const [remote, local] of Object.entries(urlMap).sort((a, b) => b[0].length - a[0].length)) {
  if (remote.startsWith("http")) html = html.split(remote).join(local);
}

html = html.replace(/<script[^>]+src="https:\/\/cdn\.tolt\.io\/[^"]+"[^>]*>\s*<\/script>/gi, "<!-- tolt omitted -->");
html = html.replace(/<script[^>]+src="https:\/\/app\.getterms\.io\/[^"]+"[^>]*>\s*<\/script>/gi, "<!-- getterms omitted -->");
html = html.replace(/<script[^>]+src="\/cdn-cgi\/scripts\/[^"]+"[^>]*>\s*<\/script>/gi, "<!-- cf email-decode omitted -->");

const inject = '<script src="/js/local-forms.js"></script><script src="/js/local-runtime.js"></script></body>';
html = html.includes("</body>") ? html.replace("</body>", inject) : html + inject;

fs.mkdirSync(SITE, { recursive: true });
fs.writeFileSync(path.join(SITE, "index.html"), html);
if (!fs.existsSync(path.join(SITE, "assets"))) {
  spawnSync("cmd", ["/c", `mklink /J "${path.join(SITE, "assets")}" "${ASSETS}"`], { stdio: "ignore" });
}

const stillRemote = [...html.matchAll(/https:\/\/musclerecovery\.com\/app\/[^"'\\\s]+/g)].map((m) => m[0]);
fs.writeFileSync(path.join(ROOT, "still-remote.txt"), [...new Set(stillRemote)].join("\n") + "\n");
console.log(`Retry done. mapped=${Object.keys(urlMap).length} stillRemoteApp=${new Set(stillRemote).size}`);
