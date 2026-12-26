/* Selva-style Trittico (Nos soins) — hover/click + responsive auto-advance */
(function () {
  var fine = window.matchMedia("(hover:hover) and (pointer:fine)");
  var desktop = window.matchMedia("(min-width:900px)");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var row = document.getElementById("sr-row");
  var pin = document.getElementById("soins");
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

/* Intro section scroll-driven slide + parallax + typewriter title */
(function () {
  var section = document.querySelector(".vita-intro-section");
  if (!section) return;

  var textEl = section.querySelector(".vita-intro-text");
  var mediaEl = section.querySelector(".vita-intro-media");
  var titleEl = section.querySelector(".vita-intro-title");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fullText = titleEl ? titleEl.textContent.trim() : "";
  var started = false;

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function runTypewriter() {
    if (!titleEl || !fullText) return;
    if (reduce) {
      titleEl.textContent = fullText;
      return;
    }
    titleEl.textContent = "";
    var span = document.createElement("span");
    var cursor = document.createElement("span");
    cursor.className = "vita-type-cursor";
    cursor.setAttribute("aria-hidden", "true");
    titleEl.appendChild(span);
    titleEl.appendChild(cursor);

    var i = 0;
    var iv = setInterval(function () {
      i += 1;
      span.textContent = fullText.slice(0, i);
      if (i >= fullText.length) {
        clearInterval(iv);
        setTimeout(function () {
          cursor.classList.add("is-done");
        }, 700);
      }
    }, 55);
  }

  function reveal() {
    if (started) return;
    started = true;
    section.classList.add("is-visible");
  }

  if (reduce) {
    reveal();
    return;
  }

  var raf = 0;
  var introInView = true;
  function updateScroll() {
    raf = 0;
    if (!introInView) return;
    var rect = section.getBoundingClientRect();
    var vh = window.innerHeight || 1;

    // 0 when section top enters near bottom of viewport, 1 when comfortably in view
    var rawEnter = clamp((vh * 0.95 - rect.top) / (vh * 0.72), 0, 1);
    var enter = easeOutCubic(rawEnter);

    // Subtle vertical parallax drift (-1 to +1) as user scrolls through
    var centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
    var drift = clamp(centerOffset, -1, 1);

    if (rawEnter > 0.22) reveal();

    var isMobile = window.innerWidth < 768;
    var xSpan = isMobile ? 28 : 64;

    if (textEl) {
      var tx = (1 - enter) * -xSpan;
      var ty = (1 - enter) * 26 + drift * -14;
      textEl.style.opacity = String(0.15 + 0.85 * enter);
      textEl.style.transform = "translate3d(" + tx.toFixed(2) + "px," + ty.toFixed(2) + "px,0)";
    }

    if (mediaEl) {
      var mx = (1 - enter) * xSpan;
      var my = (1 - enter) * 32 + drift * 18;
      var scale = 0.92 + 0.08 * enter;
      mediaEl.style.opacity = String(0.15 + 0.85 * enter);
      mediaEl.style.transform =
        "translate3d(" + mx.toFixed(2) + "px," + my.toFixed(2) + "px,0) scale(" + scale.toFixed(4) + ")";
    }
  }

  function onScroll() {
    if (!introInView) return;
    if (!raf) raf = requestAnimationFrame(updateScroll);
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      function (entries) {
        introInView = !!(entries[0] && entries[0].isIntersecting);
        if (introInView) onScroll();
      },
      { rootMargin: "200px 0px" }
    ).observe(section);
  }

  updateScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  /* Dynamic mouse-tracking sheen on the photo */
  if (mediaEl) {
    mediaEl.addEventListener("mousemove", function (e) {
      var rect = mediaEl.getBoundingClientRect();
      mediaEl.style.setProperty("--mouse-x", e.clientX - rect.left + "px");
      mediaEl.style.setProperty("--mouse-y", e.clientY - rect.top + "px");
    });
  }
})();

/* ZoomParallax scroll-driven 7-layer scale engine */
(function () {
  var root = document.querySelector("[data-vita-zp]");
  if (!root) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var runway = root.querySelector(".vita-zp-runway");
  var layers = [].slice.call(root.querySelectorAll(".vita-zp-layer"));
  if (!runway || !layers.length) return;

  var maxScales = [4, 5, 6, 5, 6, 8, 9];
  var raf = 0;

  function clamp01(v) {
    return Math.min(1, Math.max(0, v));
  }

  function update() {
    raf = 0;
    var rect = runway.getBoundingClientRect();
    var vh = window.innerHeight || 1;
    var p = clamp01(-rect.top / (rect.height - vh || 1));

    layers.forEach(function (layer, i) {
      var target = maxScales[i % maxScales.length];
      var s = 1 + p * (target - 1);
      layer.style.transform = "scale(" + s.toFixed(4) + ")";
    });
  }

  var zpInView = false;
  function onScroll() {
    if (!zpInView) return;
    if (!raf) raf = requestAnimationFrame(update);
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      function (entries) {
        zpInView = !!(entries[0] && entries[0].isIntersecting);
        if (zpInView) onScroll();
      },
      { rootMargin: "200px 0px" }
    ).observe(runway);
  } else {
    zpInView = true;
  }

  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
})();

/* Scroll Gradient Reveal (WebGL Rising Hill) for Votre praticien */
(function () {
  var root = document.querySelector("[data-vita-sgr]");
  if (!root) return;

  var track = root.querySelector(".vita-praticien-track");
  var stage = root.querySelector(".vita-praticien-stage");
  var canvas = root.querySelector(".vita-sgr-canvas");
  var fallback = root.querySelector(".vita-sgr-fallback");
  if (!track || !stage || !canvas) return;

  var MAX_COLORS = 8;
  var colorList = ["#ffffff", "#e2f6fd", "#8fe0fb", "#00aeef", "#0b4151", "#062f3a"];
  var waveHeight = 0.58;
  var waveWidth = 0.48;
  var wavePosition = 0.5;
  var softness = 0.42;
  var grain = 4;
  var smoothness = 0.14;

  function clamp01(v) {
    return Math.min(1, Math.max(0, v));
  }
  function revealOf(raw) {
    return clamp01(raw / 0.85);
  }

  function hexToRGB(hex) {
    var n = parseInt(hex.slice(1, 7), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  var VERT = "attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }";
  var FRAG = [
    "precision highp float;",
    "uniform vec2 uRes;",
    "uniform float uP;",
    "uniform vec3 uCol[" + MAX_COLORS + "];",
    "uniform float uCount;",
    "uniform float uAmp;",
    "uniform float uWidth;",
    "uniform float uCenter;",
    "uniform float uBand;",
    "uniform float uGrain;",
    "float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }",
    "vec3 ramp(float t){",
    "  float seg = t * (uCount - 1.0);",
    "  vec3 c = uCol[0];",
    "  for (int i = 1; i < " + MAX_COLORS + "; i++) {",
    "    if (float(i) < uCount) {",
    "      float k = clamp(seg - float(i - 1), 0.0, 1.0);",
    "      c = mix(c, uCol[i], k);",
    "    }",
    "  }",
    "  return c;",
    "}",
    "void main(){",
    "  vec2 uv = gl_FragCoord.xy / uRes;",
    "  float p = clamp(uP, 0.0, 1.0);",
    "  float g = clamp(p / 0.5, 0.0, 1.0);",
    "  float grow = 1.0 - (1.0 - g) * (1.0 - g);",
    "  float rise = p * p * (3.0 - 2.0 * p);",
    "  rise = pow(rise, 1.35);",
    "  float aspect = uRes.x / uRes.y;",
    "  float w = uWidth * clamp(1.6 / aspect, 1.0, 1.9);",
    "  float a = (uv.x - uCenter) / max(w, 0.01);",
    "  float bell = exp(-a * a);",
    "  float edge = rise * (1.0 + uBand + 0.02) + uAmp * grow * bell;",
    "  float t = clamp((edge - uv.y) / max(uBand, 0.001), 0.0, 1.0);",
    "  t = t * t * (3.0 - 2.0 * t);",
    "  vec3 col = ramp(t);",
    "  col += (hash(gl_FragCoord.xy + fract(uP * 97.0)) - 0.5) * (uGrain / 255.0);",
    "  gl_FragColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  function compile(gl, type, src) {
    var sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function initGL() {
    var gl = canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false });
    if (!gl) return null;
    var vs = compile(gl, gl.VERTEX_SHADER, VERT);
    var fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    var prog = vs && fs ? gl.createProgram() : null;
    if (!vs || !fs || !prog) return null;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    var buf = gl.createBuffer();
    if (!buf) return null;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var u = {};
    ["uRes", "uP", "uCol", "uCount", "uAmp", "uWidth", "uCenter", "uBand", "uGrain"].forEach(function (n) {
      u[n] = gl.getUniformLocation(prog, n);
    });
    return { gl: gl, u: u };
  }

  var state = initGL();
  if (!state) {
    canvas.style.display = "none";
    if (fallback) fallback.style.display = "block";
  }

  var colors = new Float32Array(MAX_COLORS * 3);
  colorList.forEach(function (hex, idx) {
    colors.set(hexToRGB(hex), idx * 3);
  });

  var shown = 0;
  var target = 0;
  var raf = 0;
  var visible = true;
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  function draw() {
    var rev = revealOf(shown);
    if (rev > 0.28) {
      stage.classList.add("is-dark");
    } else {
      stage.classList.remove("is-dark");
    }
    if (!state) {
      if (fallback) fallback.style.opacity = String(rev);
      return;
    }
    var dpr = Math.min(window.devicePixelRatio || 1, 1);
    var w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    var h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    var c = state.gl;
    var u = state.u;
    c.viewport(0, 0, w, h);
    c.uniform2f(u.uRes, w, h);
    c.uniform1f(u.uP, rev);
    c.uniform3fv(u.uCol, colors);
    c.uniform1f(u.uCount, colorList.length);
    c.uniform1f(u.uAmp, waveHeight);
    c.uniform1f(u.uWidth, waveWidth);
    c.uniform1f(u.uCenter, wavePosition);
    c.uniform1f(u.uBand, Math.max(0.02, softness));
    c.uniform1f(u.uGrain, grain);
    c.drawArrays(c.TRIANGLES, 0, 3);
  }

  function read() {
    var rect = track.getBoundingClientRect();
    var total = rect.height - stage.offsetHeight;
    target = total > 0 ? clamp01(-rect.top / total) : 0;
  }

  function tick() {
    raf = 0;
    var k = mq && mq.matches ? 1 : 1 - clamp01(smoothness) * 0.9;
    var diff = target - shown;
    shown = Math.abs(diff) < 0.0005 ? target : shown + diff * k;
    draw();
    if (shown !== target) raf = requestAnimationFrame(tick);
  }

  function kick() {
    if (!visible) return;
    read();
    if (!raf) raf = requestAnimationFrame(tick);
  }

  if (typeof IntersectionObserver !== "undefined") {
    var io = new IntersectionObserver(function (entries) {
      visible = !!(entries[0] && entries[0].isIntersecting);
      if (visible) kick();
    });
    io.observe(track);
  }

  canvas.addEventListener("webglcontextlost", function (e) {
    e.preventDefault();
    state = null;
    canvas.style.display = "none";
    if (fallback) fallback.style.display = "block";
  });

  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", kick);
  read();
  shown = target;
  tick();
})();

/* Hero Shutter Text Animation for all section headings */
(function () {
  var selectors = [
    ".vita-intro-title",
    "#sr-t7",
    ".vita-zp-title",
    ".vita-praticien-title",
    "#testimonials h2",
    "#symptomes h2",
    "#instagram h2",
    "#faq h2",
    "#cta-sourire h2",
    "#localisation-contact h2"
  ].join(", ");

  var headings = [].slice.call(document.querySelectorAll(selectors));
  if (!headings.length) return;

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  headings.forEach(function (el) {
    var raw = el.textContent.replace(/\s+/g, " ").trim();
    if (!raw) return;

    el.setAttribute("aria-label", raw);
    el.classList.add("vita-shutter-heading");
    el.textContent = "";

    var words = raw.split(" ");
    var idx = 0;

    words.forEach(function (word) {
      var wordWrap = document.createElement("span");
      wordWrap.className = "vita-shutter-word";
      wordWrap.setAttribute("aria-hidden", "true");

      Array.from(word).forEach(function (ch) {
        var cell = document.createElement("span");
        cell.className = "vita-shutter-char";
        cell.style.setProperty("--ch-i", String(idx));

        var main = document.createElement("span");
        main.className = "vita-shutter-main";
        main.textContent = ch;

        var s1 = document.createElement("span");
        s1.className = "vita-shutter-slice vita-shutter-s1";
        s1.textContent = ch;

        var s2 = document.createElement("span");
        s2.className = "vita-shutter-slice vita-shutter-s2";
        s2.textContent = ch;

        var s3 = document.createElement("span");
        s3.className = "vita-shutter-slice vita-shutter-s3";
        s3.textContent = ch;

        cell.appendChild(main);
        cell.appendChild(s1);
        cell.appendChild(s2);
        cell.appendChild(s3);
        wordWrap.appendChild(cell);
        idx += 1;
      });

      el.appendChild(wordWrap);
      idx += 1;
    });
  });

  if (!("IntersectionObserver" in window)) {
    headings.forEach(function (el) {
      el.classList.add("is-shuttered");
    });
    return;
  }

  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-shuttered");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18 }
  );

  headings.forEach(function (el) {
    io.observe(el);
  });
})();

/* Interactive Hover Links ("Dites-nous où vous avez mal") — letter wave + mouse-tracked floating photo */
(function () {
  var root = document.querySelector("[data-vita-hover-links]");
  if (!root) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  root.querySelectorAll("[data-hl-heading]").forEach(function (el) {
    var txt = el.textContent.trim();
    if (!txt || reduce) return;
    el.setAttribute("aria-label", txt);
    el.textContent = "";
    Array.from(txt).forEach(function (ch, idx) {
      var sp = document.createElement("span");
      sp.className = "vita-hl-ch";
      sp.setAttribute("aria-hidden", "true");
      sp.style.setProperty("--hl-i", String(idx));
      sp.textContent = ch === " " ? "\u00A0" : ch;
      el.appendChild(sp);
    });
  });

  if (reduce) return;

  root.querySelectorAll(".vita-hl-row").forEach(function (row) {
    var img = row.querySelector(".vita-hl-img");
    if (!img) return;
    row.addEventListener("mousemove", function (e) {
      var rect = row.getBoundingClientRect();
      var xPct = (e.clientX - rect.left) / (rect.width || 1) - 0.5;
      var yPct = (e.clientY - rect.top) / (rect.height || 1) - 0.5;
      var leftPct = 50 - xPct * 20; // maps [-0.5, 0.5] -> [60%, 40%]
      var topPct = 50 - yPct * 20;  // maps [-0.5, 0.5] -> [60%, 40%]
      img.style.setProperty("--hl-x", leftPct.toFixed(2) + "%");
      img.style.setProperty("--hl-y", topPct.toFixed(2) + "%");
    });
    row.addEventListener("mouseleave", function () {
      img.style.setProperty("--hl-x", "55%");
      img.style.setProperty("--hl-y", "50%");
    });
  });
})();

/* Add Google Reviews G-logo badge + 5 gold stars to every testimonial card */
(function () {
  var slider = document.querySelector('#testimonials [data-component="testimonials-slider"]');
  if (!slider) return;
  var gSvg = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09Z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"/></svg>';

  slider.querySelectorAll(".swiper-slide > div").forEach(function (card) {
    if (card.querySelector(".vita-g-card-badge")) return;

    var badge = document.createElement("span");
    badge.className = "vita-g-card-badge";
    badge.setAttribute("title", "Avis Google vérifié");
    badge.innerHTML = gSvg;
    card.appendChild(badge);

    var headerBlock = card.querySelector("div:not(.prose)");
    if (headerBlock) {
      var stars = document.createElement("div");
      stars.className = "vita-g-stars";
      stars.innerHTML = '<span class="vita-g-gold" aria-label="5 sur 5">★★★★★</span><span>Avis Google</span>';
      headerBlock.appendChild(stars);
    }
  });
})();

/* Instagram Reels & Stories Carousel + Full-Screen Lightbox Modal */
(function () {
  var root = document.querySelector("[data-vita-ig]");
  if (!root) return;
  var track = root.querySelector("[data-ig-track]");
  var prev = root.querySelector("[data-ig-prev]");
  var next = root.querySelector("[data-ig-next]");
  var cards = [].slice.call(root.querySelectorAll("[data-ig-item]"));
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var paused = false;
  var activeIndex = 0;

  function stepNext() {
    if (!track) return;
    var maxScroll = track.scrollWidth - track.clientWidth;
    if (track.scrollLeft >= maxScroll - 12) {
      track.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      track.scrollBy({ left: 320, behavior: "smooth" });
    }
  }

  if (track && prev && next) {
    prev.addEventListener("click", function () { track.scrollBy({ left: -320, behavior: "smooth" }); });
    next.addEventListener("click", stepNext);
  }

  if (track && !reduce) {
    ["mouseenter", "focusin", "touchstart"].forEach(function (ev) {
      track.addEventListener(ev, function () { paused = true; }, { passive: true });
    });
    ["mouseleave", "focusout", "touchend"].forEach(function (ev) {
      track.addEventListener(ev, function () { paused = false; }, { passive: true });
    });
    setInterval(function () {
      if (paused || document.body.classList.contains("vita-modal-open")) return;
      var rect = root.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      stepNext();
    }, 3800);
  }

  /* Full-Screen Reel / Story Lightbox */
  var lb = null;
  var lbVid = null;
  var lbRaf = 0;

  function ensureLightbox() {
    if (lb) return lb;
    lb = document.createElement("div");
    lb.className = "vita-ig-lb";
    lb.id = "vita-ig-lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Lecteur Instagram Centre Dentaire VITA");
    lb.hidden = true;
    lb.innerHTML =
      '<button type="button" class="vita-ig-lb-nav vita-ig-lb-prev" data-lb-prev aria-label="Précédent">‹</button>' +
      '<div class="vita-ig-lb-shell">' +
      '  <div class="vita-ig-lb-progress"><div class="vita-ig-lb-progress-fill" data-lb-progress></div></div>' +
      '  <div class="vita-ig-lb-topbar">' +
      '    <div class="vita-ig-lb-author"><span class="vita-ig-avatar"><img src="/brand/vita-logo.webp" alt="" /></span><span>dr.ayoub_el_harradi</span><span class="vita-ig-lb-kind" data-lb-badge></span></div>' +
      '    <div class="vita-ig-lb-top-actions">' +
      '      <button type="button" class="vita-ig-lb-ctrl" data-lb-play hidden aria-label="Lecture / Pause">⏸</button>' +
      '      <button type="button" class="vita-ig-lb-ctrl" data-lb-mute hidden aria-label="Activer ou couper le son">🔇</button>' +
      '      <button type="button" class="vita-ig-lb-ctrl vita-ig-lb-close" data-lb-close aria-label="Fermer">✕</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="vita-ig-lb-stage" data-lb-stage></div>' +
      '  <div class="vita-ig-lb-footer">' +
      '    <p class="vita-ig-lb-cap" data-lb-cap></p>' +
      '    <div class="vita-ig-lb-meta">' +
      '      <span class="vita-ig-lb-date" data-lb-date></span>' +
      '      <a class="vita-ig-lb-ext" href="https://www.instagram.com/dr.ayoub_el_harradi/" target="_blank" rel="noopener noreferrer">Voir @dr.ayoub_el_harradi sur Instagram ↗</a>' +
      '    </div>' +
      '  </div>' +
      '</div>' +
      '<button type="button" class="vita-ig-lb-nav vita-ig-lb-next" data-lb-next aria-label="Suivant">›</button>';

    document.body.appendChild(lb);

    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.closest("[data-lb-close]")) closeLb();
      else if (e.target.closest("[data-lb-prev]")) showItem(activeIndex - 1);
      else if (e.target.closest("[data-lb-next]")) showItem(activeIndex + 1);
      else if (e.target.closest("[data-lb-play]")) togglePlay();
      else if (e.target.closest("[data-lb-mute]")) toggleMute();
    });

    document.addEventListener("keydown", function (e) {
      if (!lb || lb.hidden) return;
      if (e.key === "Escape") closeLb();
      else if (e.key === "ArrowLeft") showItem(activeIndex - 1);
      else if (e.key === "ArrowRight") showItem(activeIndex + 1);
      else if (e.key === " ") { e.preventDefault(); togglePlay(); }
    });

    return lb;
  }

  function updateProgress() {
    if (!lb || lb.hidden || !lbVid) return;
    var fill = lb.querySelector("[data-lb-progress]");
    if (fill && lbVid.duration) {
      fill.style.width = ((lbVid.currentTime / lbVid.duration) * 100).toFixed(2) + "%";
    }
    lbRaf = requestAnimationFrame(updateProgress);
  }

  function togglePlay() {
    if (!lbVid) return;
    var btn = lb.querySelector("[data-lb-play]");
    if (lbVid.paused) {
      lbVid.play().catch(function () {});
      if (btn) btn.textContent = "⏸";
    } else {
      lbVid.pause();
      if (btn) btn.textContent = "▶";
    }
  }

  function toggleMute() {
    if (!lbVid) return;
    lbVid.muted = !lbVid.muted;
    var btn = lb.querySelector("[data-lb-mute]");
    if (btn) btn.textContent = lbVid.muted ? "🔇" : "🔊";
  }

  function showItem(idx) {
    if (!cards.length) return;
    activeIndex = (idx + cards.length) % cards.length;
    var card = cards[activeIndex];
    var modal = ensureLightbox();
    var stage = modal.querySelector("[data-lb-stage]");
    var playBtn = modal.querySelector("[data-lb-play]");
    var muteBtn = modal.querySelector("[data-lb-mute]");
    var fill = modal.querySelector("[data-lb-progress]");

    if (lbRaf) cancelAnimationFrame(lbRaf);
    if (lbVid) { lbVid.pause(); lbVid = null; }
    stage.innerHTML = "";
    if (fill) fill.style.width = "0%";

    var type = card.getAttribute("data-ig-type");
    var src = card.getAttribute("data-ig-src");
    var poster = card.getAttribute("data-ig-poster") || "";

    modal.querySelector("[data-lb-badge]").textContent = card.getAttribute("data-ig-badge") || "";
    modal.querySelector("[data-lb-cap]").textContent = card.getAttribute("data-ig-cap") || "";
    modal.querySelector("[data-lb-date]").textContent = card.getAttribute("data-ig-date") || "";

    if (type === "video") {
      var v = document.createElement("video");
      v.src = src;
      if (poster) v.poster = poster;
      v.autoplay = true;
      v.muted = true;
      v.loop = true;
      v.playsInline = true;
      v.className = "vita-ig-lb-media";
      v.addEventListener("click", togglePlay);
      stage.appendChild(v);
      lbVid = v;
      if (playBtn) { playBtn.hidden = false; playBtn.textContent = "⏸"; }
      if (muteBtn) { muteBtn.hidden = false; muteBtn.textContent = "🔇"; }
      v.play().catch(function () {});
      lbRaf = requestAnimationFrame(updateProgress);
    } else {
      var img = document.createElement("img");
      img.src = src;
      img.alt = card.getAttribute("data-ig-cap") || "Centre Dentaire VITA";
      img.className = "vita-ig-lb-media";
      stage.appendChild(img);
      if (playBtn) playBtn.hidden = true;
      if (muteBtn) muteBtn.hidden = true;
      if (fill) fill.style.width = "100%";
    }
  }

  function openLb(idx) {
    var modal = ensureLightbox();
    document.querySelectorAll("video").forEach(function (v) { if (!v.paused) v.pause(); });
    modal.hidden = false;
    document.body.classList.add("vita-modal-open");
    showItem(idx);
    var closeBtn = modal.querySelector("[data-lb-close]");
    if (closeBtn) closeBtn.focus();
  }

  function closeLb() {
    if (!lb) return;
    if (lbRaf) cancelAnimationFrame(lbRaf);
    if (lbVid) { lbVid.pause(); lbVid = null; }
    lb.hidden = true;
    document.body.classList.remove("vita-modal-open");
  }

  cards.forEach(function (card, i) {
    card.addEventListener("click", function (e) {
      e.preventDefault();
      openLb(i);
    });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLb(i);
      }
    });
  });
})();

/* FAQ dynamic aria-expanded synchronization */
(function () {
  document.querySelectorAll("#faq details.vita-faq-item").forEach(function (det) {
    var sum = det.querySelector("summary");
    if (!sum) return;
    sum.setAttribute("aria-expanded", det.open ? "true" : "false");
    det.addEventListener("toggle", function () {
      sum.setAttribute("aria-expanded", det.open ? "true" : "false");
    });
  });
})();

/* Performance: Play inline videos ONLY while visible in viewport, pause immediately off-screen */
(function () {
  var videos = [].slice.call(document.querySelectorAll("video"));
  if (!videos.length || !("IntersectionObserver" in window)) return;
  var vio = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        var v = entry.target;
        if (document.body.classList.contains("vita-modal-open")) return;
        if (entry.isIntersecting) {
          v.play().catch(function () {});
        } else if (!v.paused) {
          v.pause();
        }
      });
    },
    { threshold: 0.15 }
  );
  videos.forEach(function (v) {
    vio.observe(v);
  });
})();
