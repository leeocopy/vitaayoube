/* HITIQ-style floating pill navbar controller */
(function () {
  var navbar = document.querySelector("[data-vita-navbar]");
  if (!navbar) return;

  var toggleBtn = navbar.querySelector("[data-vita-menu-toggle]");
  var menu = navbar.querySelector("[data-vita-menu]");

  function updateScroll() {
    if (window.scrollY > 36) {
      navbar.classList.add("is-scrolled");
    } else {
      navbar.classList.remove("is-scrolled");
    }
  }

  function closeMenu() {
    if (!menu || !toggleBtn) return;
    menu.classList.remove("is-open");
    navbar.classList.remove("is-open");
    document.body.classList.remove("vita-menu-open");
    toggleBtn.setAttribute("aria-expanded", "false");
    toggleBtn.setAttribute("aria-label", "Ouvrir le menu");
  }

  function openMenu() {
    if (!menu || !toggleBtn) return;
    menu.classList.add("is-open");
    navbar.classList.add("is-open");
    document.body.classList.add("vita-menu-open");
    toggleBtn.setAttribute("aria-expanded", "true");
    toggleBtn.setAttribute("aria-label", "Fermer le menu");
  }

  if (toggleBtn && menu) {
    toggleBtn.addEventListener("click", function (e) {
      e.preventDefault();
      var expanded = toggleBtn.getAttribute("aria-expanded") === "true";
      if (expanded) closeMenu();
      else openMenu();
    });

    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        closeMenu();
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });

    document.addEventListener("click", function (e) {
      if (!navbar.contains(e.target)) closeMenu();
    });
  }

  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();
})();

/* Auto-advance testimonials slider with smooth animation */
(function () {
  var sliderEl = document.querySelector('[data-component="testimonials-slider"]');
  if (!sliderEl) return;

  var timer = null;
  var paused = false;
  var inView = true;

  function step() {
    var sw = sliderEl.swiper;
    if (!sw || paused || !inView) return;
    if (sw.isEnd) {
      sw.slideTo(0, 750);
    } else {
      sw.slideNext(750);
    }
  }

  function startAuto(tries) {
    if (sliderEl.swiper) {
      if (timer) clearInterval(timer);
      timer = setInterval(step, 3500);
      return;
    }
    if (tries > 0) {
      setTimeout(function () { startAuto(tries - 1); }, 250);
    }
  }

  sliderEl.addEventListener("mouseenter", function () { paused = true; });
  sliderEl.addEventListener("mouseleave", function () { paused = false; });
  sliderEl.addEventListener("touchstart", function () { paused = true; }, { passive: true });
  sliderEl.addEventListener("touchend", function () {
    setTimeout(function () { paused = false; }, 1200);
  }, { passive: true });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[0] ? entries[0].isIntersecting : true;
    }, { threshold: 0.15 }).observe(sliderEl);
  }

  startAuto(20);
})();

