import fs from "fs";
const h = fs.readFileSync("site/index.html", "utf8");
const logos = [...h.matchAll(/src="([^"]*logo[^"]*)"/gi)].map((m) => m[1]);
console.log("logo srcs:", logos.slice(0, 30));
console.log("vita-logo count", (h.match(/vita-logo/g) || []).length);
console.log("muscle-recovery-logo", (h.match(/muscle-recovery-logo/g) || []).length);
console.log("brand/vita refs", h.match(/\/brand\/vita[^\s"']+/g));
console.log("webp logos", h.match(/[^"'\s]*logo[^"'\s]*\.(webp|png|svg|jpg|jpeg)/gi)?.slice(0, 20));
