import fs from "fs";
const h = fs.readFileSync("site/index.html", "utf8");

const about = h.indexOf('id="about"');
const nav = h.indexOf("À propos");
console.log("about", about, "nav sample", nav);

// find header/nav structure near start of body app
const app = h.indexOf('id="app"');
console.log("\n--- early structure ---");
console.log(h.slice(app, app + 2500).replace(/\s+/g, " ").slice(0, 2000));

const sec = h.lastIndexOf("<section", about >= 0 ? about : 0);
console.log("\n--- hero section open ---");
console.log(h.slice(sec, sec + 400));

// find sticky nav / header
for (const s of ["sticky-nav", "header", "data-component=\"header\"", "site-header", "nav-"]) {
  console.log(s, h.includes(s), h.indexOf(s));
}
