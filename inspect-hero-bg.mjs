import fs from "fs";
const h = fs.readFileSync("site/index.html", "utf8");
const i = h.indexOf("Soins dentaires modernes");
// walk back to section start
const sec = h.lastIndexOf("<section", i);
console.log(JSON.stringify(h.slice(sec, sec + 700)));
