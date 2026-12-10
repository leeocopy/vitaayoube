import fs from "fs";
import sharp from "sharp";

const SRC =
  "C:/Users/PC/.cursor/projects/c-Users-PC-Desktop-web-vi/assets/image-2ef3b0bb-ee00-4676-872e-a39e0c4aa639.png";
const OUT = "site/brand/vita-dentist-hero.png";

// 1) Remove cyan/blue-ish background + near-white fill → transparent
// 2) Convert remaining sketch strokes to pure white (keep alpha)
const { data, info } = await sharp(SRC)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const px = Buffer.from(data);
for (let i = 0; i < px.length; i += 4) {
  const r = px[i];
  const g = px[i + 1];
  const b = px[i + 2];
  const a = px[i + 3];
  if (a < 8) {
    px[i + 3] = 0;
    continue;
  }

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const brightness = (r + g + b) / 3;
  const isCyanBg =
    b > 140 && g > 100 && r < 180 && b >= r + 20 && g >= r + 10;
  const isNearWhite = brightness > 228 && max - min < 40;

  if (isCyanBg || isNearWhite) {
    px[i + 3] = 0;
    continue;
  }

  // stroke / shading → white, alpha from darkness
  const ink = 1 - brightness / 255;
  const alpha = Math.max(40, Math.min(255, Math.round(ink * 1.35 * 255)));
  px[i] = 255;
  px[i + 1] = 255;
  px[i + 2] = 255;
  px[i + 3] = alpha;
}

await sharp(px, {
  raw: { width: info.width, height: info.height, channels: 4 },
})
  .png()
  .toFile(OUT);

// sanity
let opaque = 0;
for (let i = 3; i < px.length; i += 4) if (px[i] > 40) opaque++;
console.log("wrote", OUT, info.width, "x", info.height, "opaque~", opaque);

let h = fs.readFileSync("site/index.html", "utf8");
h = h.replace(
  /href="\/brand\/vita-theme\.css[^"]*"/,
  'href="/brand/vita-theme.css?v=16"'
);
// bust image cache via query on src if needed — add version to first img srcset path
if (!h.includes("vita-dentist-hero.png?v=16")) {
  h = h.split("/brand/vita-dentist-hero.png").join("/brand/vita-dentist-hero.png?v=16");
}
fs.writeFileSync("site/index.html", h);
console.log("cache busted");
