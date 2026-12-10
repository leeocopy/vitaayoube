import fs from "fs";

const p = "site/index.html";
let h = fs.readFileSync(p, "utf8");

// 1) Disable GSAP full-page-scroll / ScrollSmoother so Helix sticky works
h = h.replace(
  'data-component="full-page-scroll"',
  'data-component="full-page-scroll-off" data-vita-native-scroll="1"'
);

// 2) Ensure helix host is a real tall scroll runway (Helix fills it)
const hostOpen =
  '<div id="about" class="vita-helix-host" style="width:100%;position:relative;z-index:1"><div id="vita-helix-root" style="width:100%"></div></div>';
if (!h.includes("vita-helix-root")) {
  throw new Error("helix root missing");
}

// 3) Host CSS: no overflow clip, native scroll, sticky works
const css = `<style id="vita-helix-host-css">
html, body { overflow-x: hidden; }
.vita-helix-host {
  width: 100%;
  position: relative;
  z-index: 1;
  isolation: isolate;
  /* Helix root sets its own height (screens+1). Don't clip it. */
  overflow: visible;
  min-height: 100svh;
  background: #099EC8;
}
.vita-helix-host .hrh-root {
  z-index: 1;
  display: block;
}
header[data-component="header"] { z-index: 50 !important; }
/* Kill leftover smoother styles if any */
#smooth-wrapper, #smooth-content {
  transform: none !important;
  height: auto !important;
  overflow: visible !important;
  position: relative !important;
}
.ScrollSmoother-wrapper {
  transform: none !important;
  height: auto !important;
  overflow: visible !important;
}
</style>`;

if (h.includes("vita-helix-host-css")) {
  h = h.replace(/<style id="vita-helix-host-css">[\s\S]*?<\/style>/, css);
} else {
  h = h.replace("</head>", css + "</head>");
}

// 4) Guard script: destroy ScrollSmoother if it still boots
const guard = `<script id="vita-scroll-guard">
(function () {
  function killSmoother() {
    try {
      if (window.ScrollSmoother && ScrollSmoother.get) {
        var s = ScrollSmoother.get();
        if (s && s.kill) s.kill();
      }
    } catch (e) {}
    var w = document.getElementById("smooth-wrapper");
    var c = document.getElementById("smooth-content");
    if (w) { w.style.transform = "none"; w.style.height = "auto"; w.style.overflow = "visible"; }
    if (c) { c.style.transform = "none"; c.style.height = "auto"; }
  }
  killSmoother();
  window.addEventListener("load", killSmoother);
  setTimeout(killSmoother, 500);
  setTimeout(killSmoother, 1500);
  setTimeout(killSmoother, 3000);
})();
</script>`;

if (!h.includes("vita-scroll-guard")) {
  h = h.replace(
    '<script type="module" src="/helix/helix.js"></script>',
    guard + '\n<script type="module" src="/helix/helix.js"></script>'
  );
}

fs.writeFileSync(p, h);
console.log("full-page off", h.includes("full-page-scroll-off"));
console.log("guard", h.includes("vita-scroll-guard"));
console.log("css updated", h.includes("Kill leftover smoother"));
