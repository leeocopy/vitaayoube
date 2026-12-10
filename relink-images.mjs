import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const ASSETS = path.join(ROOT, "assets", "musclerecovery-com");
const RAW = path.join(ROOT, "_raw", "index.html");
const OUT = path.join(ROOT, "site", "index.html");

function exists(rel) {
  const p = path.join(ASSETS, rel.replace(/^\/+/, "").replace(/\//g, path.sep));
  return fs.existsSync(p) && fs.statSync(p).size > 40;
}

function localFor(pathname) {
  const clean = pathname.split("?")[0];
  const candidates = [clean, `${clean}.webp`];
  // also unsized if sized missing
  const unsized = clean.replace(/-\d+x\d+(?=\.(?:png|jpe?g|webp|gif|avif))/i, "");
  if (unsized !== clean) candidates.push(unsized, `${unsized}.webp`);
  for (const c of candidates) {
    if (exists(c)) return `/assets/musclerecovery-com${c}`;
  }
  // fallback absolute original path via server /app rewrite
  if (clean.startsWith("/app/")) return clean;
  return null;
}

function mapUrl(u) {
  if (!u) return u;
  if (u.startsWith("/assets/")) return u;
  if (u.startsWith("data:")) return u;
  try {
    if (u.startsWith("//")) u = "https:" + u;
    if (u.startsWith("/")) {
      const mapped = localFor(u);
      return mapped || u;
    }
    if (u.includes("musclerecovery.com")) {
      const url = new URL(u);
      const mapped = localFor(url.pathname);
      return mapped || u;
    }
  } catch {}
  return u;
}

let html = fs.readFileSync(RAW, "utf8");

html = html.replace(/(href|src|data-src|content|poster)=(["'])([^"']+)\2/gi, (full, attr, q, value) => {
  if (!/\.(png|jpe?g|webp|gif|avif|svg|ico)(\.webp)?(\?|$)/i.test(value) && !value.includes("/app/") && !value.includes("musclerecovery.com")) {
    // still map first-party scripts/css
    if (value.includes("musclerecovery.com") || value.startsWith("/app/") || value.startsWith("/wp/")) {
      return `${attr}=${q}${mapUrl(value)}${q}`;
    }
    return full;
  }
  return `${attr}=${q}${mapUrl(value)}${q}`;
});

html = html.replace(/srcset=(["'])([^"']+)\1/gi, (full, q, value) => {
  const parts = value.split(",").map((part) => {
    const bit = part.trim();
    if (!bit) return bit;
    const toks = bit.split(/\s+/);
    const mapped = mapUrl(toks[0]);
    return mapped + (toks.length > 1 ? " " + toks.slice(1).join(" ") : "");
  });
  return `srcset=${q}${parts.join(", ")}${q}`;
});

// scripts/css absolute
html = html.replace(
  /https:\/\/musclerecovery\.com\/(app|wp)\//g,
  (m, a) => {
    // leave schema/og if needed; for resource paths prefer local
    return `/assets/musclerecovery-com/${a}/`;
  }
);
// Fix over-replacement in JSON-LD / text that shouldn't be assets — restore website URLs in schema carefully
html = html.replaceAll(
  '"/assets/musclerecovery-com/app/',
  '"/assets/musclerecovery-com/app/'
);

// HubSpot / jquery
html = html.replace(
  /\/assets\/musclerecovery-com\/wp\/wp-admin\/admin-ajax\.php/g,
  "/api/forms"
);
html = html.replace(
  /"ajaxUrl":"https:\/\/musclerecovery\.com\/wp\/wp-admin\/admin-ajax\.php"/g,
  '"ajaxUrl":"/api/forms"'
);
html = html.replace(
  /"ajaxUrl":"\/assets\/musclerecovery-com\/wp\/wp-admin\/admin-ajax\.php"/g,
  '"ajaxUrl":"/api/forms"'
);

// Ensure module app path correct
html = html.replace(
  /src="\/assets\/musclerecovery-com\/app\/themes\/muscle-recovery\/public\/app\.[^"]+\.js"/,
  'src="/assets/musclerecovery-com/app/themes/muscle-recovery/public/app.463700b3.js"'
);

// omit trackers
html = html.replace(/<script[^>]+src="https:\/\/cdn\.tolt\.io\/[^"]+"[^>]*>\s*<\/script>/gi, "<!-- tolt omitted -->");
html = html.replace(/<script[^>]+src="https:\/\/app\.getterms\.io\/[^"]+"[^>]*>\s*<\/script>/gi, "<!-- getterms omitted -->");
html = html.replace(/<script[^>]+src="\/cdn-cgi\/scripts\/[^"]+"[^>]*>\s*<\/script>/gi, "<!-- cf omitted -->");
html = html.replace(/<script[^>]+src="https:\/\/musclerecovery\.com\/cdn-cgi\/[^"]+"[^>]*>\s*<\/script>/gi, "<!-- cf omitted -->");

// SAL CSS
if (!html.includes("sal-local")) {
  const salCss = `<style id="sal-local">[data-sal]{transition-duration:var(--sal-duration,.2s);transition-delay:var(--sal-delay,0s);transition-timing-function:var(--sal-easing,ease)}
[data-sal][data-sal-duration="200"]{--sal-duration:.2s}[data-sal][data-sal-duration="300"]{--sal-duration:.3s}[data-sal][data-sal-duration="400"]{--sal-duration:.4s}[data-sal][data-sal-duration="500"]{--sal-duration:.5s}[data-sal][data-sal-duration="600"]{--sal-duration:.6s}[data-sal][data-sal-duration="700"]{--sal-duration:.7s}[data-sal][data-sal-duration="800"]{--sal-duration:.8s}[data-sal][data-sal-duration="900"]{--sal-duration:.9s}[data-sal][data-sal-duration="1000"]{--sal-duration:1s}
[data-sal][data-sal-delay="50"]{--sal-delay:.05s}[data-sal][data-sal-delay="100"]{--sal-delay:.1s}[data-sal][data-sal-delay="150"]{--sal-delay:.15s}[data-sal][data-sal-delay="200"]{--sal-delay:.2s}[data-sal][data-sal-delay="250"]{--sal-delay:.25s}[data-sal][data-sal-delay="300"]{--sal-delay:.3s}[data-sal][data-sal-delay="350"]{--sal-delay:.35s}[data-sal][data-sal-delay="400"]{--sal-delay:.4s}[data-sal][data-sal-delay="450"]{--sal-delay:.45s}[data-sal][data-sal-delay="500"]{--sal-delay:.5s}
[data-sal|=fade]{opacity:0;transition-property:opacity,transform}[data-sal|=fade].sal-animate,body.sal-disabled [data-sal|=fade]{opacity:1;transform:none}
[data-sal=fade-up]{transform:translateY(20%)}[data-sal=fade-down]{transform:translateY(-20%)}[data-sal=fade-left]{transform:translateX(20%)}[data-sal=fade-right]{transform:translateX(-20%)}
[data-sal|=slide]{opacity:0;transition-property:opacity,transform}[data-sal|=slide].sal-animate,body.sal-disabled [data-sal|=slide]{opacity:1;transform:none}
[data-sal=slide-up]{transform:translateY(100%)}[data-sal=slide-down]{transform:translateY(-100%)}[data-sal=slide-left]{transform:translateX(100%)}[data-sal=slide-right]{transform:translateX(-100%)}
[data-sal|=zoom]{opacity:0;transition-property:opacity,transform}[data-sal|=zoom].sal-animate,body.sal-disabled [data-sal|=zoom]{opacity:1;transform:none}
[data-sal=zoom-in]{transform:scale(.5)}[data-sal=zoom-out]{transform:scale(1.1)}
[data-sal|=flip]{transition-property:transform}[data-sal=flip-left]{transform:perspective(2000px) rotateY(-91deg)}[data-sal=flip-right]{transform:perspective(2000px) rotateY(91deg)}[data-sal=flip-up]{transform:perspective(2000px) rotateX(-91deg)}[data-sal=flip-down]{transform:perspective(2000px) rotateX(91deg)}
[data-sal|=flip].sal-animate,body.sal-disabled [data-sal|=flip]{transform:none}
</style>`;
  html = html.replace("</head>", salCss + "</head>");
}

const inject = '<script src="/js/local-forms.js"></script><script src="/js/local-runtime.js"></script></body>';
if (!html.includes("local-forms.js")) {
  html = html.includes("</body>") ? html.replace("</body>", inject) : html + inject;
}

fs.writeFileSync(OUT, html);

// stats
const still = [...html.matchAll(/https:\/\/musclerecovery\.com\/app\/[^"'\\\s]+/g)].map((m) => m[0]);
const localImgs = [...html.matchAll(/\/assets\/musclerecovery-com\/app\/uploads\/[^"'\\\s]+/g)].map((m) => m[0]);
console.log("local upload refs:", new Set(localImgs).size);
console.log("remaining remote app:", new Set(still).size);
console.log([...new Set(still)].slice(0, 20).join("\n"));
