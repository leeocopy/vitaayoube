import fs from "fs";
let h = fs.readFileSync("site/index.html", "utf8");
const i = h.indexOf("vita-dentist-hero.jpg");
console.log(JSON.stringify(h.slice(i - 80, i + 420)));

// brute: remove data-sal attrs near dentist hero img tags
h = h.replace(
  /(src="\/brand\/vita-dentist-hero\.jpg")([^>]*?)>/g,
  (full, src, rest) => {
    let r = rest
      .replace(/\s*data-component="sal"/g, "")
      .replace(/\s*data-sal="[^"]*"/g, "")
      .replace(/\s*data-sal-delay="[^"]*"/g, "");
    return `${src}${r} style="opacity:1;transform:none">`;
  }
);

fs.writeFileSync("site/index.html", h);
const j = h.indexOf("vita-dentist-hero.jpg");
console.log("AFTER", JSON.stringify(h.slice(j - 40, j + 350)));
