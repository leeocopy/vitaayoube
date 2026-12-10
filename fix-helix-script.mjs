import fs from "fs";

const p = "site/index.html";
let h = fs.readFileSync(p, "utf8");

h = h.replace(
  /<script[^>]*src="\/helix\/helix\.js"[^>]*><\/script>/g,
  ""
);
h = h.replace(
  "</body>",
  `<script type="module" src="/helix/helix.js"></script>\n</body>`
);

fs.writeFileSync(p, h);
console.log(
  "script ok",
  (h.match(/helix\/helix\.js/g) || []).length,
  h.includes('type="module"')
);
console.log("helix root", h.includes("vita-helix-root"));
console.log("header kept", h.includes('data-component="header"'));
