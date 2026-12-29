/* Notesy Theme Studio (20+ Instant Palettes from Photo 4), Planner Covers, Soft Pop Tap Sounds & Light Points XP */
window.Notesy = window.Notesy || {};

window.Notesy.Themes = (() => {
  const PALETTES = [
    /* DARK */
    { id: "burgundy", group: "DARK", name: "Burgundy", sub: "wine and soft pink", mode: "dark", sw: ["#2E0C17", "#7A1426", "#DA6C81"], vars: null },
    { id: "midnight", group: "DARK", name: "Midnight", sub: "plum and pink", mode: "dark", sw: ["#181024", "#4C1D95", "#F472B6"], vars: { "--bg-page": "#160F24", "--bg-card": "rgba(232,213,255,0.09)", "--bg-card-solid": "#261A3A", "--bg-subtle": "rgba(232,213,255,0.12)", "--bg-sidebar": "linear-gradient(180deg, rgba(42,22,72,0.72) 0%, rgba(28,15,48,0.82) 100%)", "--rose-600": "#EC4899", "--rose-500": "#F472B6", "--grad-brand": "linear-gradient(135deg,#F472B6 0%,#9333EA 100%)", "--grad-dark-card": "linear-gradient(135deg,#4C1D95 0%,#831843 100%)" } },
    { id: "ocean", group: "DARK", name: "Ocean", sub: "deep blue and aqua", mode: "dark", sw: ["#0B1D2E", "#0E7490", "#67E8F9"], vars: { "--bg-page": "#0B1B2B", "--bg-card": "rgba(186,230,253,0.09)", "--bg-card-solid": "#132A40", "--bg-subtle": "rgba(186,230,253,0.12)", "--bg-sidebar": "linear-gradient(180deg, rgba(14,50,76,0.75) 0%, rgba(11,27,43,0.85) 100%)", "--rose-600": "#22D3EE", "--rose-500": "#67E8F9", "--grad-brand": "linear-gradient(135deg,#06B6D4 0%,#0369A1 100%)", "--grad-dark-card": "linear-gradient(135deg,#155E75 0%,#0C4A6E 100%)" } },
    { id: "graphite", group: "DARK", name: "Graphite", sub: "charcoal and lime", mode: "dark", sw: ["#18181B", "#3F3F46", "#A3E635"], vars: { "--bg-page": "#18181B", "--bg-card": "rgba(244,244,245,0.08)", "--bg-card-solid": "#27272A", "--bg-subtle": "rgba(244,244,245,0.11)", "--bg-sidebar": "linear-gradient(180deg, rgba(39,39,42,0.85) 0%, rgba(24,24,27,0.92) 100%)", "--rose-600": "#84CC16", "--rose-500": "#A3E635", "--grad-brand": "linear-gradient(135deg,#84CC16 0%,#4D7C0F 100%)", "--grad-dark-card": "linear-gradient(135deg,#3F3F46 0%,#18181B 100%)" } },
    { id: "mocha", group: "DARK", name: "Mocha", sub: "coffee and caramel", mode: "dark", sw: ["#231710", "#78350F", "#F59E0B"], vars: { "--bg-page": "#21150F", "--bg-card": "rgba(254,243,199,0.09)", "--bg-card-solid": "#362319", "--bg-subtle": "rgba(254,243,199,0.12)", "--bg-sidebar": "linear-gradient(180deg, rgba(64,38,24,0.82) 0%, rgba(33,21,15,0.9) 100%)", "--rose-600": "#D97706", "--rose-500": "#FBBF24", "--grad-brand": "linear-gradient(135deg,#F59E0B 0%,#92400E 100%)", "--grad-dark-card": "linear-gradient(135deg,#78350F 0%,#451A03 100%)" } },
    { id: "forest", group: "DARK", name: "Forest", sub: "deep green and gold", mode: "dark", sw: ["#0F221A", "#14532D", "#FACC15"], vars: { "--bg-page": "#0E2018", "--bg-card": "rgba(220,252,231,0.09)", "--bg-card-solid": "#173326", "--bg-subtle": "rgba(220,252,231,0.12)", "--bg-sidebar": "linear-gradient(180deg, rgba(20,58,42,0.82) 0%, rgba(14,32,24,0.9) 100%)", "--rose-600": "#34D399", "--rose-500": "#6EE7B7", "--grad-brand": "linear-gradient(135deg,#10B981 0%,#065F46 100%)", "--grad-dark-card": "linear-gradient(135deg,#065F46 0%,#064E3B 100%)" } },
    { id: "berry", group: "DARK", name: "Berry", sub: "bold pink and violet", mode: "dark", sw: ["#2A0E24", "#A21CAF", "#F472B6"], vars: { "--bg-page": "#260D22", "--bg-card": "rgba(250,204,255,0.1)", "--bg-card-solid": "#3E1738", "--bg-subtle": "rgba(250,204,255,0.13)", "--bg-sidebar": "linear-gradient(180deg, rgba(84,22,74,0.75) 0%, rgba(38,13,34,0.9) 100%)", "--rose-600": "#E879F9", "--rose-500": "#F0ABFC", "--grad-brand": "linear-gradient(135deg,#EC4899 0%,#9333EA 100%)", "--grad-dark-card": "linear-gradient(135deg,#86198F 0%,#4A044E 100%)" } },

    /* LIGHT */
    { id: "cherry", group: "LIGHT", name: "Cherry", sub: "cream and red", mode: "light", sw: ["#FDF4F5", "#F7C4CC", "#B51F35"], vars: null },
    { id: "blush", group: "LIGHT", name: "Blush", sub: "pink and bright", mode: "light", sw: ["#FFF0F6", "#FBCFE8", "#DB2777"], vars: { "--bg-page": "#FFF1F7", "--bg-canvas": "#FFF5FA", "--bg-subtle": "#FCE7F3", "--bg-sidebar": "linear-gradient(180deg,#FDF2F8 0%,#FCE7F3 100%)", "--text-primary": "#500724", "--rose-600": "#DB2777", "--rose-500": "#EC4899", "--rose-100": "#FCE7F3", "--grad-brand": "linear-gradient(135deg,#EC4899 0%,#BE185D 100%)", "--grad-dark-card": "linear-gradient(135deg,#BE185D 0%,#831843 100%)" } },
    { id: "lavender", group: "LIGHT", name: "Lavender", sub: "soft lilac", mode: "light", sw: ["#F5F3FF", "#DDD6FE", "#7C3AED"], vars: { "--bg-page": "#F6F3FF", "--bg-canvas": "#FAF8FF", "--bg-subtle": "#EDE9FE", "--bg-sidebar": "linear-gradient(180deg,#F5F3FF 0%,#EDE9FE 100%)", "--text-primary": "#2E1065", "--text-secondary": "#5B438A", "--rose-600": "#7C3AED", "--rose-500": "#8B5CF6", "--rose-400": "#A78BFA", "--rose-100": "#EDE9FE", "--border-subtle": "rgba(124,58,237,0.14)", "--grad-brand": "linear-gradient(135deg,#8B5CF6 0%,#6D28D9 100%)", "--grad-dark-card": "linear-gradient(135deg,#6D28D9 0%,#4C1D95 100%)" } },
    { id: "peach", group: "LIGHT", name: "Peach", sub: "warm and sunny", mode: "light", sw: ["#FFF7ED", "#FED7AA", "#EA580C"], vars: { "--bg-page": "#FFF8F1", "--bg-canvas": "#FFFBF7", "--bg-subtle": "#FFEDD5", "--bg-sidebar": "linear-gradient(180deg,#FFF7ED 0%,#FFEDD5 100%)", "--text-primary": "#5A240C", "--text-secondary": "#9A5130", "--rose-600": "#EA580C", "--rose-500": "#F97316", "--rose-400": "#FB923C", "--rose-100": "#FFEDD5", "--border-subtle": "rgba(234,88,12,0.14)", "--grad-brand": "linear-gradient(135deg,#FB923C 0%,#C2410C 100%)", "--grad-dark-card": "linear-gradient(135deg,#C2410C 0%,#7C2D12 100%)" } },
    { id: "sage", group: "LIGHT", name: "Sage", sub: "green and calm", mode: "light", sw: ["#F2F8F4", "#BBF7D0", "#2F6F55"], vars: { "--bg-page": "#F3F8F5", "--bg-canvas": "#F7FBF8", "--bg-subtle": "#E2F0E8", "--bg-sidebar": "linear-gradient(180deg,#EEF6F1 0%,#E3EFE8 100%)", "--text-primary": "#163829", "--text-secondary": "#436B58", "--rose-600": "#2F6F55", "--rose-500": "#46896E", "--rose-400": "#7AB39B", "--rose-100": "#DCF0E6", "--border-subtle": "rgba(47,111,85,0.15)", "--grad-brand": "linear-gradient(135deg,#46896E 0%,#235742 100%)", "--grad-dark-card": "linear-gradient(135deg,#235742 0%,#14382A 100%)" } },
    { id: "sky", group: "LIGHT", name: "Sky", sub: "fresh light blue", mode: "light", sw: ["#F0F9FF", "#BAE6FD", "#0284C7"], vars: { "--bg-page": "#F1F8FE", "--bg-canvas": "#F7FBFF", "--bg-subtle": "#E0F2FE", "--bg-sidebar": "linear-gradient(180deg,#F0F9FF 0%,#E0F2FE 100%)", "--text-primary": "#0C3554", "--text-secondary": "#3C698A", "--rose-600": "#0284C7", "--rose-500": "#0EA5E9", "--rose-400": "#38BDF8", "--rose-100": "#E0F2FE", "--border-subtle": "rgba(2,132,199,0.14)", "--grad-brand": "linear-gradient(135deg,#38BDF8 0%,#0369A1 100%)", "--grad-dark-card": "linear-gradient(135deg,#0369A1 0%,#0C4A6E 100%)" } },
    { id: "champagne", group: "LIGHT", name: "Champagne", sub: "gold and rose", mode: "light", sw: ["#FBF8F3", "#F3E5D0", "#9F6B43"], vars: { "--bg-page": "#FBF8F3", "--bg-canvas": "#FDFBF7", "--bg-subtle": "#F4EADF", "--bg-sidebar": "linear-gradient(180deg,#FAF5EC 0%,#F3E9DB 100%)", "--text-primary": "#4A311E", "--text-secondary": "#816148", "--rose-600": "#A36B42", "--rose-500": "#C48A5E", "--rose-100": "#F3E5D5", "--border-subtle": "rgba(163,107,66,0.16)", "--grad-brand": "linear-gradient(135deg,#C48A5E 0%,#8C5530 100%)", "--grad-dark-card": "linear-gradient(135deg,#8C5530 0%,#5C361C 100%)" } },

    /* BOLD & EDITORIAL */
    { id: "bordeaux", group: "BOLD & EDITORIAL", name: "Bordeaux", sub: "wine and cream", mode: "light", sw: ["#FBF5F3", "#7A1426", "#4A0A17"], vars: { "--bg-page": "#FAF4F2", "--bg-canvas": "#FCF8F6", "--bg-subtle": "#F3E4E6", "--bg-sidebar": "linear-gradient(180deg,#F7ECEE 0%,#F4EAE6 100%)", "--text-primary": "#450A16", "--text-secondary": "#7A3442", "--rose-600": "#7A1426", "--rose-500": "#9E1B32", "--rose-100": "#F4DDE1", "--border-subtle": "rgba(122,20,38,0.16)", "--grad-brand": "linear-gradient(135deg,#8E162B 0%,#5B000A 100%)", "--grad-dark-card": "linear-gradient(135deg,#6D0F21 0%,#420612 100%)" } },
    { id: "forest-wine", group: "BOLD & EDITORIAL", name: "Forest & wine", sub: "green, cream and wine", mode: "light", sw: ["#F8F6F1", "#1E4D3B", "#7A1426"], vars: { "--bg-page": "#F8F6F1", "--bg-canvas": "#FBF9F5", "--bg-subtle": "#E9EFEA", "--bg-sidebar": "linear-gradient(180deg,#F2F5F0 0%,#F5EEEA 100%)", "--text-primary": "#1A382B", "--text-secondary": "#5C4748", "--rose-600": "#1E4D3B", "--rose-500": "#7A1426", "--rose-100": "#E2EDE7", "--border-subtle": "rgba(30,77,59,0.16)", "--grad-brand": "linear-gradient(135deg,#1E4D3B 0%,#7A1426 100%)", "--grad-dark-card": "linear-gradient(135deg,#1E4D3B 0%,#123125 100%)" } },
    { id: "olive", group: "BOLD & EDITORIAL", name: "Olive", sub: "olive and cream", mode: "light", sw: ["#F9F8F2", "#6B7B32", "#3D471C"], vars: { "--bg-page": "#F9F8F2", "--bg-canvas": "#FCFBF7", "--bg-subtle": "#ECEEE0", "--bg-sidebar": "linear-gradient(180deg,#F3F4E9 0%,#ECEEE0 100%)", "--text-primary": "#2E3614", "--text-secondary": "#5E6837", "--rose-600": "#6B7B32", "--rose-500": "#81943E", "--rose-100": "#E7EBD5", "--border-subtle": "rgba(107,123,50,0.16)", "--grad-brand": "linear-gradient(135deg,#7A8D39 0%,#4C5921 100%)", "--grad-dark-card": "linear-gradient(135deg,#4C5921 0%,#2E3614 100%)" } },
    { id: "ink", group: "BOLD & EDITORIAL", name: "Ink", sub: "black and white", mode: "light", sw: ["#F8F8F8", "#18181B", "#52525B"], vars: { "--bg-page": "#F7F7F8", "--bg-canvas": "#FAFAFA", "--bg-subtle": "#ECECEE", "--bg-sidebar": "linear-gradient(180deg,#F4F4F5 0%,#ECECEE 100%)", "--text-primary": "#111113", "--text-secondary": "#52525B", "--rose-600": "#18181B", "--rose-500": "#3F3F46", "--rose-100": "#E4E4E7", "--border-subtle": "rgba(24,24,27,0.12)", "--grad-brand": "linear-gradient(135deg,#27272A 0%,#09090B 100%)", "--grad-dark-card": "linear-gradient(135deg,#27272A 0%,#111113 100%)" } },
    { id: "navy", group: "BOLD & EDITORIAL", name: "Navy", sub: "navy, red and white", mode: "light", sw: ["#F6F8FC", "#1E3A5F", "#DC2626"], vars: { "--bg-page": "#F6F8FC", "--bg-canvas": "#FAFBFF", "--bg-subtle": "#E6ECF5", "--bg-sidebar": "linear-gradient(180deg,#EEF2F9 0%,#E6ECF5 100%)", "--text-primary": "#102542", "--text-secondary": "#435E80", "--rose-600": "#1E3A5F", "--rose-500": "#DC2626", "--rose-100": "#E2EAF6", "--border-subtle": "rgba(30,58,95,0.14)", "--grad-brand": "linear-gradient(135deg,#1E3A5F 0%,#102542 100%)", "--grad-dark-card": "linear-gradient(135deg,#1E3A5F 0%,#0F223D 100%)" } },
    { id: "hot-pink", group: "BOLD & EDITORIAL", name: "Hot pink", sub: "magenta and white", mode: "light", sw: ["#FFF5F9", "#E11D68", "#86198F"], vars: { "--bg-page": "#FFF5FA", "--bg-canvas": "#FFF9FC", "--bg-subtle": "#FCE3EE", "--bg-sidebar": "linear-gradient(180deg,#FFF0F6 0%,#FCE4EF 100%)", "--text-primary": "#5B0A2D", "--text-secondary": "#9D2B59", "--rose-600": "#E11D68", "--rose-500": "#F43F85", "--rose-100": "#FBD8E7", "--border-subtle": "rgba(225,29,104,0.15)", "--grad-brand": "linear-gradient(135deg,#F43F85 0%,#C81058 100%)", "--grad-dark-card": "linear-gradient(135deg,#C81058 0%,#7A0836 100%)" } }
  ];

  const COVERS = [
    { id: "hills", name: "Strawberry Hills", desc: "Default illustrated horizon", preview: "linear-gradient(135deg,#F7C5CD,#FCE4DF,#D46A7D)" },
    { id: "bloom", name: "Spring Meadow", desc: "Soft pastel floral gradient", preview: "linear-gradient(135deg,#DCE7F9,#F8D6E4,#C7E6D5)" },
    { id: "sunset", name: "Warm Sunset", desc: "Golden peach & rose sky", preview: "linear-gradient(135deg,#FCD5B5,#F4A3B3,#B96488)" },
    { id: "velvet", name: "Starry Velvet", desc: "Deep evening burgundy glow", preview: "linear-gradient(135deg,#430B18,#7D3B51,#CFA0AC)" }
  ];

  const ALL_VAR_KEYS = [
    "--bg-page", "--bg-canvas", "--bg-card", "--bg-card-solid", "--bg-subtle",
    "--bg-sidebar", "--text-primary", "--text-secondary", "--rose-600",
    "--rose-500", "--rose-400", "--rose-100", "--border-subtle",
    "--grad-brand", "--grad-dark-card"
  ];

  function applyPalette(paletteId) {
    const root = document.documentElement;
    ALL_VAR_KEYS.forEach(k => root.style.removeProperty(k));
    const p = PALETTES.find(x => x.id === paletteId);
    if (!p) return;
    root.dataset.theme = p.mode;
    if (p.vars) {
      Object.entries(p.vars).forEach(([k, v]) => root.style.setProperty(k, v));
    }
    const metaTheme = document.getElementById("meta-theme-color");
    if (metaTheme) metaTheme.setAttribute("content", p.sw[0]);
  }

  /* Web Audio Soft-Pop Sound Synthesizer (Photo 4 "Tap sounds: on/off") */
  let audioCtx = null;
  function playPop(pitch = 560) {
    const state = window.Notesy.Store?.get();
    if (!state?.preferences?.tapSounds) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(pitch * 1.45, now + 0.065);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    } catch (_) {}
  }

  /* Light Points Level Gamification (Photo 1 "Your level: Star • light points") */
  const LEVELS = [
    { name: "Seed", min: 0, max: 200 },
    { name: "Sprout", min: 200, max: 500 },
    { name: "Bloom", min: 500, max: 1200 },
    { name: "Glow", min: 1200, max: 2500 },
    { name: "Star", min: 2500, max: 5000 },
    { name: "Luminary", min: 5000, max: 10000 }
  ];

  function getLevelInfo(pts) {
    const p = Math.max(0, Number(pts) || 0);
    let lvl = LEVELS[0];
    for (const l of LEVELS) {
      if (p >= l.min) lvl = l;
    }
    const span = Math.max(1, lvl.max - lvl.min);
    const pct = Math.min(100, Math.round(((p - lvl.min) / span) * 100));
    return { name: lvl.name, points: p, nextAt: lvl.max, pct };
  }

  function addLightPoints(amount = 15) {
    const Store = window.Notesy.Store;
    if (!Store) return;
    Store.update(s => {
      s.lightPoints = (s.lightPoints || 0) + amount;
    });
    const el = document.getElementById("sb-level-pts");
    const bar = document.getElementById("sb-level-bar");
    const nameEl = document.getElementById("sb-level-name");
    if (el || bar || nameEl) {
      const info = getLevelInfo(Store.get().lightPoints);
      if (el) el.textContent = `${info.points.toLocaleString()} light points`;
      if (bar) bar.style.width = `${info.pct}%`;
      if (nameEl) nameEl.textContent = info.name;
    }
  }

  /* Open Colors Studio Modal (Photo 4!) */
  function openColorsModal(app) {
    const Store = window.Notesy.Store;
    const state = Store.get();
    const activeId = state.accentPalette && state.accentPalette !== "default"
      ? state.accentPalette
      : (state.theme === "dark" ? "burgundy" : "cherry");
    const tapOn = Boolean(state.preferences.tapSounds);
    const groups = ["DARK", "LIGHT", "BOLD & EDITORIAL"];

    app.openModal(`
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
        <div>
          <h3 style="font-size:20px;font-weight:700;line-height:1.15;">Colors</h3>
          <span style="font-size:11px;font-weight:700;color:var(--text-muted);letter-spacing:0.06em;">TAP TO TRY, IT CHANGES RIGHT AWAY</span>
        </div>
        <button type="button" class="icon-btn" id="clr-close" style="width:34px;height:34px;">${window.Notesy.Icons.get("close", 16)}</button>
      </div>

      ${groups.map(grp => `
        <div style="margin-bottom:14px;">
          <div style="font-size:10.5px;font-weight:800;letter-spacing:0.08em;color:var(--text-muted);margin-bottom:7px;">${grp}</div>
          <div class="color-studio-grid">
            ${PALETTES.filter(p => p.group === grp).map(p => `
              <button type="button" class="color-swatch-card ${activeId === p.id ? "active" : ""}" data-pal-pick="${p.id}">
                <div class="color-swatch-preview" style="background:linear-gradient(135deg,${p.sw[0]} 0%,${p.sw[1]} 55%,${p.sw[2]} 100%);"></div>
                <strong>${p.name}</strong>
                <span>${p.sub}</span>
              </button>
            `).join("")}
          </div>
        </div>
      `).join("")}

      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:12px;border-top:1px solid var(--border-subtle);flex-wrap:wrap;">
        <button type="button" class="pill-btn ${tapOn ? "brand" : ""}" id="btn-tap-sound" style="font-size:12px;">
          🔔 Tap sounds: ${tapOn ? "on" : "off"}
        </button>
        <span style="font-size:11px;color:var(--text-muted);flex:1;">a soft pop every time you tick something</span>
        <button type="button" class="pill-btn brand" id="clr-done">Done</button>
      </div>
    `, (mEl) => {
      mEl.querySelector("#clr-close")?.addEventListener("click", () => app.closeModal());
      mEl.querySelector("#clr-done")?.addEventListener("click", () => app.closeModal());

      mEl.querySelectorAll("[data-pal-pick]").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.palPick;
          const p = PALETTES.find(x => x.id === id);
          if (!p) return;
          Store.update(s => {
            s.accentPalette = id;
            s.theme = p.mode;
          });
          applyPalette(id);
          playPop(620);
          mEl.querySelectorAll("[data-pal-pick]").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          app.toast(`🎨 Theme: ${p.name}`);
          app.render(true);
        });
      });

      mEl.querySelector("#btn-tap-sound")?.addEventListener("click", (e) => {
        Store.update(s => { s.preferences.tapSounds = !s.preferences.tapSounds; });
        const nowOn = Store.get().preferences.tapSounds;
        e.currentTarget.textContent = `🔔 Tap sounds: ${nowOn ? "on" : "off"}`;
        e.currentTarget.classList.toggle("brand", nowOn);
        if (nowOn) playPop(640);
        app.toast(nowOn ? "🔔 Tap sounds enabled!" : "Tap sounds muted");
      });
    });
  }

  /* Open Planner Cover Modal (Photo 1 sidebar "Cover" button!) */
  function openCoverModal(app) {
    const Store = window.Notesy.Store;
    const activeCover = Store.get().preferences.coverStyle || "hills";
    app.openModal(`
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
        <div>
          <h3 style="font-size:19px;font-weight:700;">Planner Cover</h3>
          <span style="font-size:11.5px;color:var(--text-secondary);">Choose your header atmosphere</span>
        </div>
        <button type="button" class="icon-btn" id="cv-close" style="width:34px;height:34px;">${window.Notesy.Icons.get("close", 16)}</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;">
        ${COVERS.map(c => `
          <button type="button" class="color-swatch-card ${activeCover === c.id ? "active" : ""}" data-cv-pick="${c.id}">
            <div class="color-swatch-preview" style="height:56px;background:${c.preview};"></div>
            <strong>${c.name}</strong>
            <span>${c.desc}</span>
          </button>
        `).join("")}
      </div>
      <button type="button" class="btn-primary" id="cv-done">Done</button>
    `, (mEl) => {
      mEl.querySelector("#cv-close")?.addEventListener("click", () => app.closeModal());
      mEl.querySelector("#cv-done")?.addEventListener("click", () => app.closeModal());
      mEl.querySelectorAll("[data-cv-pick]").forEach(btn => {
        btn.addEventListener("click", () => {
          Store.update(s => { s.preferences.coverStyle = btn.dataset.cvPick; });
          playPop(600);
          mEl.querySelectorAll("[data-cv-pick]").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          document.documentElement.dataset.cover = btn.dataset.cvPick;
          app.toast("✨ Cover updated!");
          app.render(true);
        });
      });
    });
  }

  return {
    PALETTES, COVERS,
    applyPalette, playPop,
    getLevelInfo, addLightPoints,
    openColorsModal, openCoverModal
  };
})();
