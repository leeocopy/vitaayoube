import fs from "fs";
const h = fs.readFileSync("site/index.html", "utf8");

const i = h.indexOf("vita-helix");
console.log(JSON.stringify(h.slice(i - 200, i + 400)));

console.log("\n--- after helix ---");
const after = h.indexOf("vita-helix-root");
const next = h.indexOf("<section", after);
console.log(JSON.stringify(h.slice(after, next + 250)));

console.log("\nfull-page-scroll", h.includes("full-page-scroll"));
console.log("smooth-wrapper", h.includes("smooth-wrapper"));
console.log("data-full-page-scroll-item count", (h.match(/data-full-page-scroll-item/g) || []).length);
