import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const ASSETS = path.join(ROOT, "assets", "musclerecovery-com");
const htmlPath = path.join(ROOT, "site", "index.html");

function exists(rel) {
  return fs.existsSync(path.join(ASSETS, rel.replace(/^\/+/, "").replace(/\//g, path.sep)));
}

function mapUrl(u) {
  if (!u || !u.includes("musclerecovery.com")) return u;
  try {
    const url = new URL(u, "https://musclerecovery.com");
    if (url.hostname !== "musclerecovery.com") return u;
    const p = url.pathname;
    const unsized = p.replace(/-\d+x\d+(?=\.)/, "");
    const candidates = [p, `${p}.webp`, unsized, `${unsized}.webp`];
    for (const c of candidates) {
      if (exists(c)) return `/assets/musclerecovery-com${c}`;
    }
  } catch {}
  return u;
}

let html = fs.readFileSync(htmlPath, "utf8");

html = html.replace(/(href|src)=(["'])(https:\/\/musclerecovery\.com[^"']+)\2/g, (m, a, q, u) => {
  return `${a}=${q}${mapUrl(u)}${q}`;
});

html = html.replace(/srcset=(["'])([^"']+)\1/g, (m, q, val) => {
  const parts = val.split(",").map((part) => {
    const t = part.trim().split(/\s+/);
    const mapped = mapUrl(t[0]);
    return mapped + (t.length > 1 ? " " + t.slice(1).join(" ") : "");
  });
  return `srcset=${q}${parts.join(", ")}${q}`;
});

// Ensure local hubspot + jquery-migrate
html = html.replace(
  /https:\/\/musclerecovery\.com\/app\/themes\/muscle-recovery\/resources\/scripts\/hubspot-form\.js(?:\?[^"']*)?/g,
  "/assets/musclerecovery-com/app/themes/muscle-recovery/resources/scripts/hubspot-form.js"
);
html = html.replace(
  /https:\/\/musclerecovery\.com\/wp\/wp-includes\/js\/jquery\/jquery-migrate\.min\.js(?:\?[^"']*)?/g,
  "/assets/musclerecovery-com/wp/wp-includes/js/jquery/jquery-migrate.min.js"
);

// Inject SAL base CSS if missing (styles not in main CSS file; SAL needs them)
if (!html.includes("sal.css") && !html.includes("/* sal-local */")) {
  const salCss = `
<style id="sal-local">/* sal-local */
[data-sal]{transition-duration:.2s;transition-delay:0s;transition-duration:var(--sal-duration,0.2s);transition-delay:var(--sal-delay,0s);transition-timing-function:var(--sal-easing,ease)}
[data-sal][data-sal-duration="200"]{--sal-duration:.2s}[data-sal][data-sal-duration="300"]{--sal-duration:.3s}[data-sal][data-sal-duration="400"]{--sal-duration:.4s}[data-sal][data-sal-duration="500"]{--sal-duration:.5s}[data-sal][data-sal-duration="600"]{--sal-duration:.6s}[data-sal][data-sal-duration="700"]{--sal-duration:.7s}[data-sal][data-sal-duration="800"]{--sal-duration:.8s}[data-sal][data-sal-duration="900"]{--sal-duration:.9s}[data-sal][data-sal-duration="1000"]{--sal-duration:1s}[data-sal][data-sal-duration="1500"]{--sal-duration:1.5s}[data-sal][data-sal-duration="2000"]{--sal-duration:2s}
[data-sal][data-sal-delay="50"]{--sal-delay:.05s}[data-sal][data-sal-delay="100"]{--sal-delay:.1s}[data-sal][data-sal-delay="150"]{--sal-delay:.15s}[data-sal][data-sal-delay="200"]{--sal-delay:.2s}[data-sal][data-sal-delay="250"]{--sal-delay:.25s}[data-sal][data-sal-delay="300"]{--sal-delay:.3s}[data-sal][data-sal-delay="350"]{--sal-delay:.35s}[data-sal][data-sal-delay="400"]{--sal-delay:.4s}[data-sal][data-sal-delay="450"]{--sal-delay:.45s}[data-sal][data-sal-delay="500"]{--sal-delay:.5s}
[data-sal|=fade]{opacity:0;transition-property:opacity,transform}
[data-sal|=fade].sal-animate,body.sal-disabled [data-sal|=fade]{opacity:1}
[data-sal=fade]{transform:none}[data-sal=fade-up]{transform:translateY(20%)}[data-sal=fade-down]{transform:translateY(-20%)}[data-sal=fade-left]{transform:translateX(20%)}[data-sal=fade-right]{transform:translateX(-20%)}
[data-sal|=fade].sal-animate,body.sal-disabled [data-sal|=fade]{transform:none}
[data-sal|=slide]{opacity:0;transition-property:opacity,transform}
[data-sal|=slide].sal-animate,body.sal-disabled [data-sal|=slide]{opacity:1;transform:none}
[data-sal=slide-up]{transform:translateY(100%)}[data-sal=slide-down]{transform:translateY(-100%)}[data-sal=slide-left]{transform:translateX(100%)}[data-sal=slide-right]{transform:translateX(-100%)}
[data-sal|=zoom]{opacity:0;transition-property:opacity,transform}
[data-sal|=zoom].sal-animate,body.sal-disabled [data-sal|=zoom]{opacity:1;transform:none}
[data-sal=zoom-in]{transform:scale(.5)}[data-sal=zoom-out]{transform:scale(1.1)}
[data-sal|=flip]{transition-property:opacity,transform}
[data-sal=flip-left]{transform:perspective(2000px) rotateY(-91deg)}[data-sal=flip-right]{transform:perspective(2000px) rotateY(91deg)}[data-sal=flip-up]{transform:perspective(2000px) rotateX(-91deg)}[data-sal=flip-down]{transform:perspective(2000px) rotateX(91deg)}
[data-sal|=flip].sal-animate,body.sal-disabled [data-sal|=flip]{transform:none}
@media (prefers-reduced-motion){ [data-sal]{ transition:none!important; opacity:1!important; transform:none!important } }
</style>`;
  html = html.replace("</head>", salCss + "</head>");
}

fs.writeFileSync(htmlPath, html);
const left = [...html.matchAll(/https:\/\/musclerecovery\.com\/(?:app|wp)\/[^"'\\\s]+/g)].map((m) => m[0]);
console.log("remaining first-party urls:", new Set(left).size);
for (const u of [...new Set(left)].slice(0, 30)) console.log(u);
