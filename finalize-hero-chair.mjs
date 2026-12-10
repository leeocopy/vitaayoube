import fs from "fs";

let h = fs.readFileSync("site/index.html", "utf8");

// Ensure img points to png with opacity style
h = h.replace(
  /(src="\/brand\/vita-dentist-hero\.png")([^>]*)>/g,
  (_, src, rest) => {
    let r = rest
      .replace(/\s*style="[^"]*"/g, "")
      .replace(/\s*data-component="sal"/g, "")
      .replace(/\s*data-sal="[^"]*"/g, "")
      .replace(/\s*data-sal-delay="[^"]*"/g, "");
    return `${src}${r} style="opacity:1;transform:none">`;
  }
);

const cssBlock = `
#about.bg-primary-light,[data-vita-hero="1"]{
  background-color:#099EC8 !important;
  background-image:linear-gradient(135deg,#066a8a 0%,#099EC8 45%,#5fd0f5 100%) !important;
}
[data-vita-hero="1"] img[src*="vita-dentist-hero"],
img[src*="vita-dentist-hero"]{
  opacity:1 !important;
  transform:none !important;
  visibility:visible !important;
  object-fit:contain !important;
  max-height:82vh;
  width:auto;
  margin-left:auto;
  filter:drop-shadow(0 14px 28px rgba(6,47,58,.22));
}
[class*="FADCDC"]{background-color:#d6f3fc !important}
[class*="CAEEAA"]{background-color:#c8e8ef !important}
[class*="F5C398"]{background-color:#b8e6f5 !important}
[class*="350707"],[class*="1C3208"],[class*="230C2D"]{color:#0b4151 !important}
.bg-gradient-button-cta,[class*="bg-gradient-button-cta"]{background-image:linear-gradient(90deg,#0b4151 0%,#00aeef 100%) !important}
.text-primary{color:#0b4151 !important}
button[type="submit"],[data-component="cta-button"]{background-color:#00aeef !important;color:#fff !important}
`;

if (h.includes('id="vita-inline-theme"')) {
  h = h.replace(
    /<style id="vita-inline-theme">[\s\S]*?<\/style>/,
    `<style id="vita-inline-theme">${cssBlock}</style>`
  );
} else {
  h = h.replace("</head>", `<style id="vita-inline-theme">${cssBlock}</style></head>`);
}

h = h.replace(
  /href="\/brand\/vita-theme\.css[^"]*"/,
  'href="/brand/vita-theme.css?v=14"'
);

fs.writeFileSync("site/index.html", h);

let css = fs.readFileSync("site/brand/vita-theme.css", "utf8");
css = css.replace(/img\[src\*="vita-dentist-hero"\][\s\S]*?(?=\n\/\*|\nbody |\nheader |\n$)/g, "");
css += `
/* Hero dental chair sketch (transparent PNG) */
[data-vita-hero="1"] img[src*="vita-dentist-hero"],
img[src*="vita-dentist-hero"] {
  opacity: 1 !important;
  transform: none !important;
  visibility: visible !important;
  object-fit: contain !important;
  max-height: 82vh;
  width: auto;
  margin-left: auto;
  filter: drop-shadow(0 14px 28px rgba(6, 47, 58, 0.22));
}
`;
fs.writeFileSync("site/brand/vita-theme.css", css);

console.log("png", (h.match(/vita-dentist-hero\.png/g) || []).length);
console.log("style ok", h.includes("opacity:1;transform:none"));
console.log("file exists", fs.existsSync("site/brand/vita-dentist-hero.png"));
