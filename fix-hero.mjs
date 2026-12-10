import fs from "fs";
import path from "path";

const htmlPath = "site/index.html";
let h = fs.readFileSync(htmlPath, "utf8");

// Swap hero image to dentist illustration
h = h.split("/brand/vita-hero.jpg").join("/brand/vita-dentist-hero.jpg");

// Remove mix-blend that hides the illustration on blue bg
h = h.replace(
  'mix-blend-multiply md:mix-blend-normal',
  'mix-blend-normal'
);

// Mark hero section for targeting
if (!h.includes('data-vita-hero="1"')) {
  h = h.replace(
    'id="about" data-full-page-scroll-item=""',
    'id="about" data-full-page-scroll-item="" data-vita-hero="1"'
  );
}

// Cache bust theme
h = h.replace(
  /href="\/brand\/vita-theme\.css[^"]*"/,
  'href="/brand/vita-theme.css?v=11"'
);

// Update inline theme with hero gradient
const heroCss = `
#about.bg-primary-light,
[data-vita-hero="1"] {
  background-color: #099EC8 !important;
  background-image: linear-gradient(135deg, #066a8a 0%, #099EC8 45%, #5fd0f5 100%) !important;
}
[data-vita-hero="1"] img[src*="vita-dentist-hero"] {
  object-fit: contain !important;
  max-height: 90vh;
  filter: drop-shadow(0 18px 40px rgba(6, 47, 58, 0.28));
}
`;

if (h.includes("vita-inline-theme")) {
  h = h.replace(
    /<style id="vita-inline-theme">[\s\S]*?<\/style>/,
    (block) => {
      if (block.includes("data-vita-hero")) {
        return block.replace(
          /#about\.bg-primary-light[\s\S]*?vita-dentist-hero\][\s\S]*?\}/,
          heroCss.trim()
        );
      }
      return block.replace("</style>", heroCss + "</style>");
    }
  );
} else {
  h = h.replace(
    "</head>",
    `<style id="vita-inline-theme">${heroCss}</style></head>`
  );
}

fs.writeFileSync(htmlPath, h);

// Append to vita-theme.css as well
const cssPath = "site/brand/vita-theme.css";
let css = fs.readFileSync(cssPath, "utf8");
if (!css.includes("data-vita-hero")) {
  css += `

/* Hero — gradient #099EC8 + dentist illustration */
#about.bg-primary-light,
[data-vita-hero="1"],
body .bg-primary-light {
  background-color: #099EC8 !important;
  background-image: linear-gradient(135deg, #066a8a 0%, #099EC8 48%, #5fd0f5 100%) !important;
}
[data-vita-hero="1"] .mix-blend-multiply {
  mix-blend-mode: normal !important;
}
[data-vita-hero="1"] img[src*="vita-dentist-hero"] {
  object-fit: contain !important;
  max-height: 92vh;
  width: auto;
  margin-left: auto;
  filter: drop-shadow(0 20px 45px rgba(6, 47, 58, 0.3));
}
`;
  fs.writeFileSync(cssPath, css);
}

console.log("hero img", (h.match(/vita-dentist-hero/g) || []).length);
console.log("vita-hero left", (h.match(/vita-hero\.jpg/g) || []).length);
console.log("data-vita-hero", h.includes('data-vita-hero="1"'));
console.log("mix-blend-multiply left in hero?", /mix-blend-multiply/.test(h.slice(h.indexOf('data-vita-hero'), h.indexOf('data-vita-hero') + 2500)));
