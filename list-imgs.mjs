import fs from "fs";
const h = fs.readFileSync("site/index.html", "utf8");
const u = [
  ...new Set(h.match(/\/assets\/musclerecovery-com\/app\/uploads\/[^"' )\s]+/g) || []),
].filter((x) => !/logo|icon|svg|sticker|sketch/i.test(x));
const bases = [
  ...new Set(
    u.map((x) =>
      x
        .replace(/-\d+x\d+/g, "")
        .replace(/\.webp$/i, "")
        .replace(/\.(png|jpe?g)$/i, "")
    )
  ),
];
console.log(bases.slice(0, 60).join("\n"));
console.log("brand hits", (h.match(/\/brand\/vita-/g) || []).length);
console.log("hero left", /hero-image/.test(h));
