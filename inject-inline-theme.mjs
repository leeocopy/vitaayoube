import fs from "fs";

const p = "site/index.html";
let h = fs.readFileSync(p, "utf8");

const inline = `<style id="vita-inline-theme">
[class*="FADCDC"]{background-color:#d6f3fc !important}
[class*="CAEEAA"]{background-color:#c8e8ef !important}
[class*="F5C398"]{background-color:#b8e6f5 !important}
[class*="350707"],[class*="1C3208"],[class*="230C2D"]{color:#0b4151 !important}
.bg-gradient-button-cta,[class*="bg-gradient-button-cta"]{background-image:linear-gradient(90deg,#0b4151 0%,#00aeef 100%) !important}
.bg-gradient-blue-down{background-image:linear-gradient(180deg,rgba(11,65,81,.55) 0%,rgba(11,65,81,0) 100%) !important}
.text-primary{color:#0b4151 !important}
button[type="submit"],[data-component="cta-button"]{background-color:#00aeef !important;color:#fff !important}
</style>`;

if (h.includes("vita-inline-theme")) {
  h = h.replace(/<style id="vita-inline-theme">[\s\S]*?<\/style>/, inline);
} else {
  h = h.replace(
    /<link rel="stylesheet" href="\/brand\/vita-theme\.css[^"]*"\s*\/>/,
    (m) => m + inline
  );
}

// ensure cache bust
h = h.replace(
  /href="\/brand\/vita-theme\.css[^"]*"/,
  'href="/brand/vita-theme.css?v=10"'
);

fs.writeFileSync(p, h);
console.log("inline injected", h.includes("vita-inline-theme"));
console.log("cache", h.includes("vita-theme.css?v=10"));
