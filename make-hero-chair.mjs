import fs from "fs";
import path from "path";
import sharp from "sharp";

const SRC =
  "C:/Users/PC/.cursor/projects/c-Users-PC-Desktop-web-vi/assets/image-42d2a283-1a8b-4b6b-ad67-e3d62d18f93f.png";
const OUT = path.resolve("site/brand/vita-dentist-hero.png");

const { data, info } = await sharp(SRC)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const px = Buffer.from(data);
for (let i = 0; i < px.length; i += 4) {
  const r = px[i];
  const g = px[i + 1];
  const b = px[i + 2];
  // near-white → transparent (keep grey/black sketch strokes)
  const brightness = (r + g + b) / 3;
  if (brightness > 235) {
    px[i + 3] = 0;
  } else if (brightness > 200) {
    // soft edge fade
    px[i + 3] = Math.round(((235 - brightness) / 35) * 255);
  }
}

await sharp(px, {
  raw: { width: info.width, height: info.height, channels: 4 },
})
  .png()
  .toFile(OUT);

console.log("wrote", OUT, info.width, "x", info.height);

// Point hero at transparent PNG (replace jpg refs)
const htmlPath = "site/index.html";
let h = fs.readFileSync(htmlPath, "utf8");
h = h.split("/brand/vita-dentist-hero.jpg").join("/brand/vita-dentist-hero.png");
h = h.split("/brand/vita-hero.jpg").join("/brand/vita-dentist-hero.png");

// Ensure picture source type is png not webp for this asset
h = h.replace(
  /(<source srcset="\/brand\/vita-dentist-hero\.png[^"]*" sizes='[^']*' type=")image\/webp(")/g,
  '$1image/png$2'
);

// Force white-ish sketch lines to read on cyan: optional invert via CSS filter
// Better: tint sketch to white/light for contrast on #099EC8
h = h.replace(
  /href="\/brand\/vita-theme\.css[^"]*"/,
  'href="/brand/vita-theme.css?v=13"'
);

const heroImgCss = `
[data-vita-hero="1"] img[src*="vita-dentist-hero"] {
  opacity: 1 !important;
  transform: none !important;
  visibility: visible !important;
  object-fit: contain !important;
  max-height: 85vh;
  width: auto;
  margin-left: auto;
  filter: drop-shadow(0 14px 28px rgba(6,47,58,.22));
}
`;

if (h.includes("vita-inline-theme")) {
  // refresh dentist hero rules
  if (!h.includes("brightness(0) invert(1)")) {
    h = h.replace(
      /<style id="vita-inline-theme">([\s\S]*?)<\/style>/,
      (_, css) =>
        `<style id="vita-inline-theme">${css}\n${heroImgCss}</style>`
    );
  }
}

fs.writeFileSync(htmlPath, h);

let css = fs.readFileSync("site/brand/vita-theme.css", "utf8");
if (!css.includes("brightness(0) invert(1)")) {
  css += heroImgCss;
  fs.writeFileSync("site/brand/vita-theme.css", css);
}

console.log("html png refs", (h.match(/vita-dentist-hero\.png/g) || []).length);
console.log("jpg left", (h.match(/vita-dentist-hero\.jpg/g) || []).length);
