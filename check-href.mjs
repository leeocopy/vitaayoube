import fs from "fs";
const h = fs.readFileSync("site/index.html", "utf8");
const m = h.match(/vita-theme[^"']+/);
console.log("href in file:", m && m[0]);
const css = fs.readFileSync("site/brand/vita-theme.css", "utf8");
console.log("has class*=FADCDC", css.includes('class*="FADCDC"'));
console.log("has d6f3fc", css.includes("d6f3fc"));
