import fs from "fs";
const h = fs.readFileSync("site/index.html", "utf8");

// Find hero area near the H1
const i = h.indexOf("Soins dentaires modernes");
console.log("h1 idx", i);
console.log(JSON.stringify(h.slice(i - 800, i + 1200)).slice(0, 3500));

console.log("\n--- brand hero ---");
console.log("vita-hero refs", (h.match(/vita-hero/g) || []).length);
console.log("hero-image refs", (h.match(/hero-image/g) || []).length);
