import fs from "fs";

let h = fs.readFileSync("site/index.html", "utf8");

// Remove SAL delay/hide on the dentist hero image so it shows immediately
h = h.replace(
  /(<img[^>]*src="\/brand\/vita-dentist-hero\.jpg"[^>]*?) data-component="sal" data-sal="slide-up" data-sal-delay="300"/,
  '$1'
);

// Also ensure CSS forces visibility
const force = `
[data-vita-hero="1"] img[src*="vita-dentist-hero"],
[data-vita-hero="1"] [data-sal] img[src*="vita-dentist-hero"],
img[src*="vita-dentist-hero"] {
  opacity: 1 !important;
  transform: none !important;
  visibility: visible !important;
}
[data-vita-hero="1"] .absolute.md\\:relative,
[data-vita-hero="1"] picture {
  opacity: 1 !important;
}
`;

if (h.includes("vita-inline-theme")) {
  h = h.replace(
    /<style id="vita-inline-theme">([\s\S]*?)<\/style>/,
    (_, css) => {
      const cleaned = css.includes("vita-dentist-hero")
        ? css
        : css;
      const next = cleaned.includes("opacity: 1 !important")
        ? cleaned
        : cleaned + force;
      return `<style id="vita-inline-theme">${next}</style>`;
    }
  );
}

// bump cache
h = h.replace(
  /href="\/brand\/vita-theme\.css[^"]*"/,
  'href="/brand/vita-theme.css?v=12"'
);

fs.writeFileSync("site/index.html", h);

let css = fs.readFileSync("site/brand/vita-theme.css", "utf8");
if (!css.includes("opacity: 1 !important")) {
  css += `
img[src*="vita-dentist-hero"] {
  opacity: 1 !important;
  transform: none !important;
  visibility: visible !important;
}
`;
  fs.writeFileSync("site/brand/vita-theme.css", css);
}

console.log("sal stripped", !/vita-dentist-hero\.jpg"[^>]*data-sal=/.test(h));
console.log("force css", h.includes("opacity: 1 !important"));
