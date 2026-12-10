import fs from "fs";
const h = fs.readFileSync("site/index.html", "utf8");
const i = h.lastIndexOf("<footer");
console.log(h.slice(i, i + 2500).replace(/\s+/g, " ").slice(0, 2000));
const j = h.indexOf("Contact via Instagram");
console.log("\n--- around IG contact ---");
console.log(JSON.stringify(h.slice(j - 100, j + 400)));
