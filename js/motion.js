/* Notesy Interactive Motion Engine
   Lightweight 60fps Particle Bursts (Cherry Petals / Water Droplets / Gold Stars / Garden Leaves),
   Tactile Button Ripples, 3D Magnetic Card Tilt & Smooth Route Stagger Transitions.
   Zero idle CPU cost & respects prefers-reduced-motion. */
window.Notesy = window.Notesy || {};

window.Notesy.Motion = (() => {
  const prefersReduced = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let canvas = null;
  let ctx = null;
  let particles = [];
  let rafId = null;

  const PRESETS = {
    cherry: {
      colors: ["#E47D8E", "#B51F35", "#F7C4CC", "#F5E9D0", "#DA6C81"],
      shapes: ["petal", "circle", "star"],
      count: 22
    },
    water: {
      colors: ["#9ED6FF", "#6B7E9E", "#DCE0EB", "#FFFFFF", "#7CC4FA"],
      shapes: ["drop", "circle"],
      count: 18
    },
    gold: {
      colors: ["#F5E9D0", "#FBBF24", "#E47D8E", "#FFFFFF", "#F472B6"],
      shapes: ["star", "circle", "petal"],
      count: 28
    },
    garden: {
      colors: ["#5E917D", "#A2EDD2", "#F5E9D0", "#E88695", "#86EFAC"],
      shapes: ["petal", "circle", "star"],
      count: 22
    }
  };

  function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement("canvas");
    canvas.id = "notesy-fx-canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText =
      "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;";
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });
  }

  function resizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawStar(c, r) {
    c.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const b = a + Math.PI / 5;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      c.lineTo(Math.cos(b) * (r * 0.45), Math.sin(b) * (r * 0.45));
    }
    c.closePath();
    c.fill();
  }

  function drawPetal(c, r) {
    c.beginPath();
    c.ellipse(0, 0, r * 1.25, r * 0.65, 0, 0, Math.PI * 2);
    c.fill();
  }

  function drawDrop(c, r) {
    c.beginPath();
    c.moveTo(0, -r * 1.3);
    c.bezierCurveTo(r, 0, r, r, 0, r);
    c.bezierCurveTo(-r, r, -r, 0, 0, -r * 1.3);
    c.fill();
  }

  function tick() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += 1;
      p.vx *= 0.965;
      p.vy = p.vy * 0.97 + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;

      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      if (alpha <= 0.01) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;

      if (p.shape === "star") drawStar(ctx, p.size);
      else if (p.shape === "drop") drawDrop(ctx, p.size);
      else if (p.shape === "petal") drawPetal(ctx, p.size);
      else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (particles.length > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function burst(x, y, presetName = "cherry", countOverride = null) {
    if (prefersReduced()) return;
    ensureCanvas();
    const preset = PRESETS[presetName] || PRESETS.cherry;
    const count = countOverride || preset.count;
    const cx = typeof x === "number" && !Number.isNaN(x) ? x : window.innerWidth / 2;
    const cy = typeof y === "number" && !Number.isNaN(y) ? y : window.innerHeight * 0.35;

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.55;
      const speed = 2.4 + Math.random() * 5.2;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        gravity: 0.14 + Math.random() * 0.08,
        size: 3.5 + Math.random() * 4.2,
        color: preset.colors[i % preset.colors.length],
        shape: preset.shapes[i % preset.shapes.length],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.22,
        life: 0,
        maxLife: 38 + Math.floor(Math.random() * 24)
      });
    }

    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function burstFromEl(el, presetName = "cherry", countOverride = null) {
    if (!el || !el.getBoundingClientRect) {
      burst(window.innerWidth / 2, window.innerHeight * 0.3, presetName, countOverride);
      return;
    }
    const r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, presetName, countOverride);
  }

  /* Tactile Ripple Effect */
  function spawnRipple(target, e) {
    if (prefersReduced() || !target) return;
    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.4;
    const rx = (e.clientX || rect.left + rect.width / 2) - rect.left - size / 2;
    const ry = (e.clientY || rect.top + rect.height / 2) - rect.top - size / 2;

    const span = document.createElement("span");
    span.className = "fx-ripple";
    span.style.width = `${size}px`;
    span.style.height = `${size}px`;
    span.style.left = `${rx}px`;
    span.style.top = `${ry}px`;

    const prevPos = getComputedStyle(target).position;
    if (prevPos === "static") target.style.position = "relative";
    target.classList.add("fx-ripple-host");
    target.appendChild(span);
    setTimeout(() => span.remove(), 520);
  }

  /* Subtle 3D Tilt on Desktop Hero / Feature Cards */
  function attachTilt(root) {
    if (prefersReduced()) return;
    if (window.matchMedia && !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const cards = (root || document).querySelectorAll(
      ".vision-card, .envelope-card, .boarding-pass, .medal-card.unlocked"
    );
    cards.forEach(card => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = "1";
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(700px) rotateY(${(px * 7).toFixed(2)}deg) rotateX(${(-py * 7).toFixed(2)}deg) translateY(-3px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* Staggered Entrance on Fresh Route Change (never on preserveScroll updates) */
  function animateEntrance(viewport) {
    if (prefersReduced() || !viewport) return;
    const screen = viewport.querySelector(".screen");
    if (!screen) return;
    screen.classList.add("fx-screen-enter");

    const items = screen.querySelectorAll(
      ".day-hero, .kpi-card, .card, .mode-card, .ws-card, .vision-card, .envelope-card, .boarding-pass, .medal-card, .habit-card, .course-card"
    );
    items.forEach((el, idx) => {
      if (idx > 14) return;
      el.classList.add("fx-stagger-item");
      el.style.animationDelay = `${Math.min(idx * 32, 340)}ms`;
    });
    attachTilt(viewport);
  }

  /* Delegated Global Celebrations & Ripples */
  let initialized = false;
  function init() {
    if (initialized) return;
    initialized = true;

    document.addEventListener("pointerdown", (e) => {
      const btn = e.target.closest(
        ".btn-primary, .pill-btn, .kpi-card, .mode-card, .life-os-card, .sticker-btn, .nospend-dot, .score-dot, .seg-tab"
      );
      if (btn) spawnRipple(btn, e);
    }, { passive: true });

    document.addEventListener("click", (e) => {
      const target = e.target;
      const cx = e.clientX || window.innerWidth / 2;
      const cy = e.clientY || window.innerHeight / 2;

      // Water celebrations
      if (target.closest("#kpi-water-tap, #water-glass-tap, #btn-w-glass, #btn-w-bottle")) {
        burst(cx, cy, "water", 16);
        window.Notesy.Themes?.playPop(680);
        window.Notesy.Themes?.addLightPoints(10);
        return;
      }

      // Gold milestone celebrations
      if (target.closest("#pom-complete, #btn-hero-plan, #btn-timeline-plan, #sch-plan-btn, #btn-close-day, [data-wl-bought], [data-jar-add]")) {
        burst(cx, cy, "gold", 26);
        window.Notesy.Themes?.playPop(740);
        window.Notesy.Themes?.addLightPoints(25);
        return;
      }

      // Garden / Self-care celebrations
      if (target.closest("#btn-pull-jar, #workout-slide, [data-room-clean], #ath-add-km")) {
        burst(cx, cy, "garden", 20);
        window.Notesy.Themes?.playPop(610);
        window.Notesy.Themes?.addLightPoints(15);
        return;
      }

      // Cherry celebrations on checking items / stickers / wishlist save / no-spend / goals / roadmap
      const checkRow = target.closest(
        "[data-ci-item], [data-tp-toggle], [data-close-chk], [data-dl-toggle], [data-to-id], [data-q-id], [data-rm-toggle], [data-kp-id], [data-pm-id], [data-bill-id], [data-scc-id], [data-pack-idx], [data-grc-id], [data-toggle-today], [data-sch-item], [data-block-id], [data-dw-inc], [data-nb-top], [data-nb-extra]"
      );
      if (checkRow) {
        const alreadyDone =
          checkRow.classList.contains("is-done") ||
          checkRow.classList.contains("done") ||
          Boolean(checkRow.querySelector(".check-box.checked"));
        if (!alreadyDone || target.closest("[data-dw-inc]")) {
          burst(cx, cy, "cherry", 16);
          window.Notesy.Themes?.playPop(580);
          window.Notesy.Themes?.addLightPoints(15);
        }
        return;
      }

      if (target.closest("[data-wl-save], [data-ag-inc], [data-wr-inc], [data-bk-inc], [data-open-letter], .nospend-dot:not(.active), .sticker-btn:not(.active)")) {
        burst(cx, cy, "cherry", 15);
        window.Notesy.Themes?.playPop(620);
        window.Notesy.Themes?.addLightPoints(10);
      }
    }, true);
  }

  return { init, burst, burstFromEl, animateEntrance, attachTilt };
})();
