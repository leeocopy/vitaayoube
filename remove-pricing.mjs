import fs from "fs";

let h = fs.readFileSync("site/index.html", "utf8");
let i = 0,
  c = 0;
while ((i = h.indexOf("Formule Essentielle", i)) >= 0 && c < 6) {
  console.log("---", c, i);
  console.log(JSON.stringify(h.slice(i - 100, i + 80)));
  i++;
  c++;
}
console.log("pricing id", h.includes('id="pricing"'));
console.log("modal-form", h.includes("modal-form"));

// Remove modal plan cards block if present (duplicate pricing UI)
const modalNeedle = "Parcours de soins Centre Dentaire VITA";
const mi = h.indexOf(modalNeedle);
if (mi >= 0) {
  console.log("modal plans at", mi);
  console.log(JSON.stringify(h.slice(mi - 120, mi + 100)));
}
