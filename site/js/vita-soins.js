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

/* ScrollBurnText engine (exact lens approach + glyph burn + RGB chromatic split) */
(function () {
  var root = document.querySelector("[data-vita-burn]");
  if (!root) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var runway = root.querySelector(".vita-burn-runway");
  var counterEl = root.querySelector(".vita-burn-counter");
  var hintEl = root.querySelector(".vita-burn-hint");
  var blocks = [].slice.call(root.querySelectorAll(".vita-burn-block"));
  if (!runway || !blocks.length) return;

  var BURN_AT = 0.62;
  var BURN_SPAN = 0.38;
  var LEAD = 0.7;
  var DIM = 0.3;
  var OPEN = 0.22;
  var FAR = 4;
  var NEAR = 0.25;
  var RAMP = 0.09;

  function clamp01(v) {
    return Math.min(1, Math.max(0, v));
  }

  // Split each block into glyph spans
  blocks.forEach(function (block) {
    var txt = block.textContent.trim();
    block.textContent = "";
    Array.from(txt).forEach(function (ch) {
      if (ch === " ") {
        block.appendChild(document.createTextNode(" "));
      } else {
        var sp = document.createElement("span");
        sp.textContent = ch;
        block.appendChild(sp);
      }
    });
  });

  function measure() {
    blocks.forEach(function (block) {
      var w = block.offsetWidth || 1;
      var h = block.offsetHeight || 1;
      [].slice.call(block.children).forEach(function (node) {
        var x = (node.offsetLeft + node.offsetWidth / 2) / w;
        var y = (node.offsetTop + node.offsetHeight / 2) / h;
        var blob =
          0.5 +
          0.28 * Math.sin(x * 11.3 + y * 6.1 + 1.7) +
          0.22 * Math.sin(x * 5.7 - y * 13.9 + 4.2);
        var middle = Math.hypot(x - 0.5, (y - 0.5) * 1.15) / 0.62;
        node.style.setProperty("--t", String(clamp01(0.05 + 0.55 * middle + 0.45 * blob)));
      });
    });
  }

  var burnt = [];
  var active = -1;
  var raf = 0;

  function update() {
    raf = 0;
    var rect = runway.getBoundingClientRect();
    var vh = window.innerHeight || 1;
    var p = clamp01(-rect.top / (rect.height - vh || 1));
    var count = blocks.length;
    var t = -LEAD + p * (count - 1 + LEAD + BURN_AT);
    var front = 0;

    blocks.forEach(function (block, i) {
      var wrap = block.parentElement;
      if (!wrap) return;
      var q = t - i;
      if (q > 1) front = Math.min(i + 1, count - 1);

      var alpha = clamp01((q + LEAD + OPEN) / 0.45) * (DIM + (1 - DIM) * clamp01(q / 0.45));
      if (alpha <= 0 || q > 1) {
        wrap.style.visibility = "hidden";
        return;
      }
      wrap.style.visibility = "visible";
      wrap.style.opacity = String(alpha);

      var depth = Math.max(FAR - ((FAR - NEAR) * (q + LEAD)) / (1 + LEAD), NEAR);
      wrap.style.transform = "scale(" + 1 / depth + ")";

      var burn = clamp01((q - BURN_AT) / BURN_SPAN) * (1 + RAMP);
      if (burnt[i] !== burn) {
        burnt[i] = burn;
        block.style.setProperty("--b", String(burn));
        block.style.setProperty("--ab", String(0.35 + burn * 2.6));
      }
    });

    if (hintEl) {
      hintEl.style.opacity = String(clamp01(1 - p / 0.08));
    }
    if (active !== front) {
      active = front;
      if (counterEl) {
        counterEl.textContent =
          String(front + 1).padStart(2, "0") + " / " + String(count).padStart(2, "0");
      }
    }
  }

  var burnInView = false;
  function onScroll() {
    if (!burnInView) return;
    if (!raf) raf = requestAnimationFrame(update);
  }

  function onResize() {
    measure();
    if (burnInView) onScroll();
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      function (entries) {
        burnInView = !!(entries[0] && entries[0].isIntersecting);
        if (burnInView) onScroll();
      },
      { rootMargin: "200px 0px" }
    ).observe(runway);
  } else {
    burnInView = true;
  }

  measure();
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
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

/* Interactive Symptoms Selector ("Dites-nous où vous avez mal") */
(function () {
  var root = document.querySelector("[data-vita-symptoms]");
  if (!root) return;

  var data = {
    carie: {
      title: "Soins des caries & urgence douce",
      desc: "Une sensibilité au chaud, au froid ou une douleur lancinante mérite un diagnostic rapide. Nous traitons les caries sans douleur et préservons au maximum votre dent naturelle dès la première séance.",
      note: "Prise en charge rapide · Radiologie sur place · Anesthésie douce",
      msg: "Bonjour Dr. Ayoub El Harradi, j'ai une douleur ou carie et je souhaite prendre rendez-vous."
    },
    gencives: {
      title: "Détartrage & soins des gencives",
      desc: "Des gencives rouges, gonflées ou qui saignent au brossage signalent souvent une accumulation de tartre. Un détartrage doux et un bilan parodontal permettent de retrouver des gencives saines rapidement.",
      note: "Détartrage doux · Polissage · Conseils d’hygiène personnalisés",
      msg: "Bonjour Dr. Ayoub El Harradi, j'ai les gencives qui saignent et je souhaite prendre rendez-vous."
    },
    blanchiment: {
      title: "Blanchiment & esthétique du sourire",
      desc: "Éclaircissez votre sourire en toute sécurité avec un protocole adapté à votre émail, ou optez pour des facettes céramiques sur mesure pour un rendu naturel et lumineux.",
      note: "Teinte naturelle · Sensibilité maîtrisée · Résultat durable",
      msg: "Bonjour Dr. Ayoub El Harradi, je souhaite des informations pour un blanchiment ou des facettes."
    },
    implant: {
      title: "Implantologie & prothèses fixes",
      desc: "Une dent cassée ou manquante peut être remplacée durablement par un implant, une couronne céramique ou un bridge afin de retrouver confort de mastication et esthétique naturelle.",
      note: "Implantologie moderne · Couronnes céramiques · Devis clair",
      msg: "Bonjour Dr. Ayoub El Harradi, je souhaite consulter pour une dent cassée ou un implant dentaire."
    },
    ortho: {
      title: "Orthodontie & alignement discret",
      desc: "Pour enfants, adolescents et adultes : aligneurs transparents ou traitement orthodontique sur mesure pour corriger l’alignement des dents tout en douceur.",
      note: "Aligneurs transparents · Enfants & adultes · Suivi régulier",
      msg: "Bonjour Dr. Ayoub El Harradi, je souhaite prendre rendez-vous pour un bilan orthodontie / alignement."
    },
    controle: {
      title: "Bilan complet & prévention",
      desc: "Un contrôle régulier tous les 6 mois permet d’éviter les soins lourds : examen complet, radiologie si besoin et nettoyage professionnel pour garder un sourire en pleine santé.",
      note: "Bilan complet · Prévention famille · Accueil Guéliz Marrakech",
      msg: "Bonjour Dr. Ayoub El Harradi, je souhaite réserver un bilan dentaire et un détartrage."
    }
  };

  var chips = [].slice.call(root.querySelectorAll(".vita-sym-chip"));
  var titleEl = root.querySelector("[data-sym-title]");
  var descEl = root.querySelector("[data-sym-desc]");
  var noteEl = root.querySelector("[data-sym-note]");
  var waEl = root.querySelector("[data-sym-wa]");

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var key = chip.getAttribute("data-sym");
      var item = data[key];
      if (!item) return;

      chips.forEach(function (c) {
        var active = c === chip;
        c.classList.toggle("is-active", active);
        c.setAttribute("aria-selected", active ? "true" : "false");
      });

      if (titleEl) titleEl.textContent = item.title;
      if (descEl) descEl.textContent = item.desc;
      if (noteEl) noteEl.textContent = item.note;
      if (waEl) {
        waEl.setAttribute("href", "https://wa.me/212600000000?text=" + encodeURIComponent(item.msg));
      }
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

/* Instagram Reels & Stories Carousel controls + auto-advance + Reel tap-to-play */
(function () {
  var root = document.querySelector("[data-vita-ig]");
  if (!root) return;
  var track = root.querySelector("[data-ig-track]");
  var prev = root.querySelector("[data-ig-prev]");
  var next = root.querySelector("[data-ig-next]");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var paused = false;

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
    prev.addEventListener("click", function () {
      track.scrollBy({ left: -320, behavior: "smooth" });
    });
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
      if (paused) return;
      var rect = root.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      stepNext();
    }, 3400);
  }

  root.querySelectorAll("[data-ig-reel]").forEach(function (card) {
    var vid = card.querySelector("video");
    if (!vid) return;
    card.addEventListener("click", function (e) {
      if (e.target.closest("a")) return;
      if (vid.paused) {
        vid.play().catch(function () {});
      } else {
        vid.pause();
      }
    });
  });
})();

/* Performance: Play videos ONLY while visible in viewport, pause immediately off-screen */
(function () {
  var videos = [].slice.call(document.querySelectorAll("video"));
  if (!videos.length || !("IntersectionObserver" in window)) return;
  var vio = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        var v = entry.target;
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
