import fs from "fs";

const h = fs.readFileSync("site/index.html", "utf8");
console.log("title:", (h.match(/<title>[^<]+/) || [])[0]);
console.log("ig:", h.match(/instagram\.com\/[^\s"'<>]+/g)?.slice(0, 5));
console.log("vita-theme:", h.includes("vita-theme"));
console.log("logo:", h.match(/brand\/[^\s"'<>]*logo[^\s"'<>]*/gi)?.slice(0, 5));
console.log("Ayoub:", h.match(/Ayoub[^<]{0,40}/g)?.slice(0, 5));
console.log("VITA count:", (h.match(/VITA/g) || []).length);
console.log("Centre Dentaire:", (h.match(/Centre Dentaire VITA/g) || []).length);
const m = [...h.matchAll(/<(h1|h2|h3)[^>]*>([\s\S]{0,160}?)<\/\1>/gi)].slice(0, 30);
for (const x of m) {
  const t = x[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 110);
  console.log(x[1] + ":", t);
}
