import fs from "fs";
let h = fs.readFileSync("site/index.html", "utf8");
h = h.replace(
  /href="\/brand\/vita-theme\.css[^"]*"/,
  'href="/brand/vita-theme.css?v=9"'
);
fs.writeFileSync("site/index.html", h);
console.log("ok", h.includes("vita-theme.css?v=9"));
