/* Selva-style Trittico (Nos soins) — hover/click + responsive auto-advance */
(function () {
  var fine = window.matchMedia("(hover:hover) and (pointer:fine)");
  var desktop = window.matchMedia("(min-width:900px)");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var row = document.getElementById("sr-row");
  var pin = document.getElementById("sr-tripin");
  if (!row || !pin) return;

  var ps = [].slice.call(row.querySelectorAll(".sr-tp"));
  if (!ps.length) return;

  var activeIdx = ps.findIndex(function (x) {
    return x.classList.contains("is-open");
  });
  if (activeIdx < 0) activeIdx = 0;

  var paused = false;
  var inView = true;
  var timer = null;

  function openIdx(idx) {
    activeIdx = ((idx % ps.length) + ps.length) % ps.length;
    ps.forEach(function (x, i) {
      x.classList.toggle("is-open", i === activeIdx);
    });
    if (!desktop.matches) {
      var card = ps[activeIdx];
      if (card) {
        row.scrollTo({
          left: Math.max(0, card.offsetLeft - 16),
          behavior: "smooth",
        });
      }
    }
  }

  ps.forEach(function (p, i) {
    p.addEventListener("mouseenter", function () {
      if (fine.matches) openIdx(i);
    });
    p.addEventListener("focus", function () {
      openIdx(i);
    });
    p.addEventListener("click", function () {
      openIdx(i);
    });
  });

  pin.addEventListener("mouseenter", function () {
    paused = true;
  });
  pin.addEventListener("mouseleave", function () {
    paused = false;
  });
  row.addEventListener(
    "touchstart",
    function () {
      paused = true;
    },
    { passive: true }
  );
  row.addEventListener(
    "touchend",
    function () {
      setTimeout(function () {
        paused = false;
      }, 2000);
    },
    { passive: true }
  );

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      function (entries) {
        inView = entries[0] ? entries[0].isIntersecting : true;
      },
      { threshold: 0.15 }
    ).observe(pin);
  }

  if (!reduce) {
    timer = setInterval(function () {
      if (paused || !inView) return;
      openIdx(activeIdx + 1);
    }, 3800);
  }
})();
