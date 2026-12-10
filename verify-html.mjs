import fs from "fs";
const h = fs.readFileSync("site/index.html", "utf8");

const bad = [
  "VITA.25]",
  "!h-auto\">",
  "désinscrire.12",
  "replying HELP",
  "I would run",
  "musclerecovery.com",
];
for (const s of bad) console.log(s, h.includes(s));

// Check Sara testimonial closes properly
const i = h.indexOf("recommande vivement le Centre Dentaire VITA");
console.log("\nSara end:", JSON.stringify(h.slice(i, i + 220)));

// Count swiper slides in testimonials area
const tStart = h.indexOf("Ce que disent nos patients");
const tChunk = h.slice(tStart, tStart + 12000);
console.log("slides in section", (tChunk.match(/swiper-slide/g) || []).length);
console.log("FADCDC", (h.match(/FADCDC/g) || []).length);
console.log("CAEEAA", (h.match(/CAEEAA/g) || []).length);
console.log("F5C398", (h.match(/F5C398/g) || []).length);
