import fs from "fs";
const h = fs.readFileSync("site/index.html", "utf8");

const headerStart = h.indexOf('data-component="header"');
const headerTag = h.lastIndexOf("<", headerStart);
console.log("HEADER start", headerTag);
// find matching end - look for closing of header wrapper
const about = h.indexOf('id="about"');
const heroSec = h.lastIndexOf("<section", about);
console.log("HERO section", heroSec);

// print from header to end of hero section
const heroEnd = h.indexOf("</section>", about) + "</section>".length;
console.log("HERO end", heroEnd);

const chunk = h.slice(headerTag, heroEnd);
fs.writeFileSync("hero-chunk.html", chunk);
console.log("wrote hero-chunk.html", chunk.length);

// also find sticky nav separately
const sticky = h.indexOf("sticky-nav");
console.log("sticky context", JSON.stringify(h.slice(sticky - 80, sticky + 200)));
