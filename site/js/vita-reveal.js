/* Centre Dentaire VITA — Before/After (Reveal1) comparison slider */
(function () {
  function init(slider) {
    if (slider.__vitaRevealReady) return;
    slider.__vitaRevealReady = true;

    var beforeLayer = slider.querySelector("[data-reveal-before]");
    var divider = slider.querySelector("[data-reveal-divider]");
    if (!beforeLayer || !divider) return;

    var pos = Number(slider.getAttribute("aria-valuenow")) || 50;
    var dragging = false;

    function setPos(pct) {
      pos = Math.max(0, Math.min(100, pct));
      beforeLayer.style.clipPath = "inset(0 " + (100 - pos) + "% 0 0)";
      beforeLayer.style.webkitClipPath = "inset(0 " + (100 - pos) + "% 0 0)";
      divider.style.left = pos + "%";
      slider.setAttribute("aria-valuenow", String(Math.round(pos)));
    }

    function moveTo(clientX) {
      var rect = slider.getBoundingClientRect();
      if (!rect.width) return;
      setPos(((clientX - rect.left) / rect.width) * 100);
    }

    function start(clientX) {
      dragging = true;
      slider.setAttribute("data-dragging", "true");
      moveTo(clientX);
    }

    function stop() {
      if (!dragging) return;
      dragging = false;
      slider.removeAttribute("data-dragging");
    }

    setPos(pos);

    if (window.PointerEvent) {
      slider.addEventListener("pointerdown", function (e) {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        try { slider.setPointerCapture(e.pointerId); } catch (err) {}
        start(e.clientX);
      });
      slider.addEventListener("pointermove", function (e) {
        if (dragging) {
          e.preventDefault();
          moveTo(e.clientX);
        }
      });
      slider.addEventListener("pointerup", stop);
      slider.addEventListener("pointercancel", stop);
      slider.addEventListener("lostpointercapture", stop);
    } else {
      slider.addEventListener("mousedown", function (e) {
        e.preventDefault();
        start(e.clientX);
      });
      document.addEventListener("mousemove", function (e) {
        if (dragging) moveTo(e.clientX);
      });
      document.addEventListener("mouseup", stop);
      slider.addEventListener("touchstart", function (e) {
        if (e.touches[0]) start(e.touches[0].clientX);
      }, { passive: true });
      slider.addEventListener("touchmove", function (e) {
        if (dragging && e.touches[0]) {
          e.preventDefault();
          moveTo(e.touches[0].clientX);
        }
      }, { passive: false });
      slider.addEventListener("touchend", stop);
    }

    // Prevent native image drag ghosting
    slider.querySelectorAll("img").forEach(function (img) {
      img.setAttribute("draggable", "false");
      img.addEventListener("dragstart", function (e) { e.preventDefault(); });
    });

    slider.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); setPos(pos - 5); }
      else if (e.key === "ArrowRight") { e.preventDefault(); setPos(pos + 5); }
    });
  }

  function boot() {
    document.querySelectorAll("[data-reveal-slider]").forEach(init);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

