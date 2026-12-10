import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const htmlPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "site", "index.html");
let h = fs.readFileSync(htmlPath, "utf8");

h = h.replace(
  /"ajaxUrl":"https:\/\/musclerecovery\.com\/wp\/wp-admin\/admin-ajax\.php"/g,
  '"ajaxUrl":"/api/forms"'
);
h = h.split("https://musclerecovery.com/wp/wp-admin/admin-ajax.php").join("/api/forms");

const footerLocal =
  "/assets/musclerecovery-com/app/uploads/2023/04/footer-\u0441ertifications-image.png.webp";
h = h.replace(
  /https:\/\/musclerecovery\.com\/app\/uploads\/2023\/04\/footer-[^"'\\\s]+/g,
  footerLocal
);

fs.writeFileSync(htmlPath, h);
console.log("ajaxUrl local:", h.includes('"ajaxUrl":"/api/forms"'));
console.log("admin-ajax left:", h.includes("admin-ajax.php"));
console.log("sal-local css:", h.includes("sal-local"));
