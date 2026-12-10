import fs from "fs";
import path from "path";

const ROOT = path.resolve("site");
const LOGO = "/brand/vita-logo.jpg";

const imageSwaps = [
  // common hero / lifestyle replacements when present as absolute site paths
  ["/brand/vita-hero.jpg", "hero"],
  ["/brand/vita-doctor.jpg", "doctor"],
  ["/brand/vita-smile.jpg", "smile"],
  ["/brand/vita-clinic.jpg", "clinic"],
  ["/brand/vita-treatment-1.jpg", "treatment"],
];

function walk(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, out);
    else if (/\.(html|js|css|json)$/i.test(ent.name)) out.push(p);
  }
  return out;
}

let files = 0;
for (const file of walk(ROOT)) {
  let html = fs.readFileSync(file, "utf8");
  const before = html;

  // Replace every muscle-recovery logo variant (png/webp/srcset sizes)
  html = html.replace(
    /\/assets\/musclerecovery-com\/app\/uploads\/2023\/04\/muscle-recovery-logo[^"' )\s]*/g,
    LOGO
  );
  html = html.replace(
    /assets\/musclerecovery-com\/app\/uploads\/2023\/04\/muscle-recovery-logo[^"' )\s]*/g,
    LOGO.replace(/^\//, "")
  );

  // Favicon / apple touch if any muscle branding
  html = html.replace(
    /(rel="(?:icon|apple-touch-icon)"[^>]*href=")[^"]+"/gi,
    `$1${LOGO}"`
  );

  if (html !== before) {
    fs.writeFileSync(file, html);
    files++;
    console.log("updated", path.relative(ROOT, file));
  }
}

// Also inject CSS logo override for any leftover background logos
const cssPath = path.join(ROOT, "brand", "vita-theme.css");
let css = fs.readFileSync(cssPath, "utf8");
if (!css.includes("/* logo override */")) {
  css += `

/* logo override */
img[src*="muscle-recovery-logo"],
img[src*="vita-logo"],
source[srcset*="muscle-recovery-logo"] {
  content: url("${LOGO}");
}
header img[src*="logo"],
.site-logo img,
[class*="logo"] img {
  max-height: 3.5rem;
  width: auto;
  object-fit: contain;
}
`;
  fs.writeFileSync(cssPath, css);
  console.log("css logo override added");
}

console.log("files", files);
console.log("image assets ready:", imageSwaps.map((x) => x[0]).join(", "));
