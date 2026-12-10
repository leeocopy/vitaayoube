import fs from "fs";

const p = "site/index.html";
let h = fs.readFileSync(p, "utf8");

function removeSectionContaining(html, needle) {
  const i = html.indexOf(needle);
  if (i < 0) {
    console.log("missing", needle);
    return html;
  }
  const start = html.lastIndexOf("<section", i);
  const end = html.indexOf("</section>", i);
  if (start < 0 || end < 0) {
    console.log("no section bounds", needle);
    return html;
  }
  const close = end + "</section>".length;
  console.log("removed", needle.slice(0, 40), "chars", close - start);
  return html.slice(0, start) + html.slice(close);
}

h = removeSectionContaining(h, "Les problèmes dentaires");
h = removeSectionContaining(h, "Chaque patient mérite un suivi dentaire sérieux");

fs.writeFileSync(p, h);
console.log("left problèmes?", h.includes("Les problèmes dentaires"));
console.log("left Chaque patient?", h.includes("Chaque patient mérite"));
console.log("still has hero?", h.includes("Soins dentaires modernes"));
console.log("still has Centre Dentaire VITA h2?", h.includes("C’est pourquoi nous avons créé") || h.includes("Centre Dentaire VITA"));
