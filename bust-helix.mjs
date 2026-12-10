import fs from "fs";
let h = fs.readFileSync("site/index.html", "utf8");
h = h.replace(/src="\/helix\/helix\.js[^"]*"/, 'src="/helix/helix.js?v=19"');
// ensure scroll smoother still disabled
if (!h.includes("full-page-scroll-off")) {
  h = h.replace(
    'data-component="full-page-scroll"',
    'data-component="full-page-scroll-off" data-vita-native-scroll="1"'
  );
}
fs.writeFileSync("site/index.html", h);
console.log("ok", h.includes("helix.js?v=19"), h.includes("full-page-scroll-off"));
