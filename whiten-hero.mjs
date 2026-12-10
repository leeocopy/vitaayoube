import fs from "fs";
import sharp from "sharp";

const SRC = "site/brand/vita-dentist-hero.png";
const OUT = "site/brand/vita-dentist-hero.png";

const { data, info } = await sharp(SRC)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const px = Buffer.from(data);
for (let i = 0; i < px.length; i += 4) {
  const a = px[i + 3];
  if (a === 0) continue;
  // keep alpha (line strength), force RGB to white
  px[i] = 255;
  px[i + 1] = 255;
  px[i + 2] = 255;
}

await sharp(px, {
  raw: { width: info.width, height: info.height, channels: 4 },
})
  .png()
  .toFile(OUT);

console.log("whitened", OUT);

// bump cache + ensure CSS doesn't recolor
let h = fs.readFileSync("site/index.html", "utf8");
h = h.replace(
  /href="\/brand\/vita-theme\.css[^"]*"/,
  'href="/brand/vita-theme.css?v=15"'
);
// remove any invert filter if present; keep simple drop-shadow
h = h.replace(
  /filter:\s*brightness\(0\)\s*invert\(1\)[^;]*;/g,
  "filter:drop-shadow(0 10px 24px rgba(0,0,0,.18));"
);
h = h.replace(
  /filter:\s*drop-shadow\([^)]+\);/g,
  "filter:drop-shadow(0 10px 24px rgba(0,0,0,.18));"
);
fs.writeFileSync("site/index.html", h);
console.log("cache v15");
