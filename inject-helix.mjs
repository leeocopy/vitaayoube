import fs from "fs";

const p = "site/index.html";
let h = fs.readFileSync(p, "utf8");

const about = h.indexOf('id="about"');
if (about < 0) throw new Error("about not found");
const heroStart = h.lastIndexOf("<section", about);
const heroEnd = h.indexOf("</section>", about) + "</section>".length;
if (heroStart < 0 || heroEnd < 10) throw new Error("hero bounds");

const replacement = `<div id="about" class="vita-helix-host" style="width:100%;position:relative;z-index:1"><div id="vita-helix-root" style="width:100%"></div></div>`;

h = h.slice(0, heroStart) + replacement + h.slice(heroEnd);

// Ensure helix script once before </body>
if (!h.includes("/helix/helix.js")) {
  h = h.replace(
    "</body>",
    `<script src="/helix/helix.js" defer></script>\n</body>`
  );
}

// CSS so host site navbar stays above helix, and helix doesn't fight overflow
const helixCss = `<style id="vita-helix-host-css">
.vita-helix-host{width:100%;isolation:isolate}
.vita-helix-host .hrh-root{z-index:1}
header[data-component="header"]{z-index:50 !important}
</style>`;

if (!h.includes("vita-helix-host-css")) {
  h = h.replace("</head>", helixCss + "</head>");
}

fs.writeFileSync(p, h);
console.log("hero replaced", heroEnd - heroStart, "->", replacement.length);
console.log("has helix root", h.includes("vita-helix-root"));
console.log("has script", h.includes("/helix/helix.js"));
console.log("old h1 gone", !h.includes("Soins dentaires modernes"));
