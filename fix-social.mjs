import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const p = path.join(path.dirname(fileURLToPath(import.meta.url)), "site", "index.html");
let h = fs.readFileSync(p, "utf8");
const ig = "https://www.instagram.com/dr.ayoub_el_harradi/";

h = h.replace(/href="https?:\/\/(?:www\.)?(?:twitter|x)\.com[^"]*"/gi, `href="${ig}"`);
h = h.replace(/href="https?:\/\/(?:www\.)?facebook\.com[^"]*"/gi, `href="${ig}"`);
h = h.replace(/href="https?:\/\/(?:www\.)?youtube\.com[^"]*"/gi, `href="${ig}"`);
h = h.replace(/href="https?:\/\/(?:www\.)?instagram\.com[^"]*"/gi, `href="${ig}"`);

// phone / email contact anchors → Instagram
h = h.replace(/href="tel:[^"]*"/gi, `href="${ig}"`);
h = h.replace(/href="mailto:[^"]*"/gi, `href="${ig}"`);

// SVG brand gradient
h = h.replace(/stop-color="#CD334F"/g, 'stop-color="#0B4151"');
h = h.replace(/stop-color="#EB692C"/g, 'stop-color="#00AEEF"');
h = h.replace(/#CD334F/g, "#0B4151");
h = h.replace(/#EB692C/g, "#00AEEF");

if (!h.includes("instagram.com/dr.ayoub_el_harradi")) {
  h = h.replace(
    "</body>",
    `<a href="${ig}" target="_blank" rel="noopener" style="position:fixed;right:1rem;bottom:1rem;z-index:50;background:#00aeef;color:#fff;padding:.75rem 1rem;border-radius:999px;font-weight:700;text-decoration:none;box-shadow:0 8px 24px rgba(0,174,239,.35)">Instagram</a></body>`
  );
}

fs.writeFileSync(p, h);
console.log("ig refs", (h.match(/instagram\.com\/dr\.ayoub_el_harradi/g) || []).length);
