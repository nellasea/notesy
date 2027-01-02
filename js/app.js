/* Notesy App Controller v2 — Adaptive Desktop Sidebar + Mobile Glass Nav + Smart Assistant + Pomodoro */
(() => {
  const { Store, Icons, Screens } = window.Notesy;

  const viewport = document.getElementById("app-viewport");
  const sidebar = document.getElementById("desktop-sidebar");
  const mobileTopbar = document.getElementById("mobile-topbar");
  const sidebarScrim = document.getElementById("sidebar-scrim");
  const navWrap = document.getElementById("bottom-nav-wrap");
  const assistantEl = document.getElementById("assistant-panel");
  const modalRoot = document.getElementById("modal-root");
  const toastRoot = document.getElementById("toast-container");
  const statusTime = document.getElementById("status-time");

  const AUTH_ROUTES = new Set(["login", "signup", "welcome"]);
  function isAuthed() {
    return Boolean(window.Notesy.Cloud?.getStatus().signedIn || Store.get().loggedIn);
  }

  let currentRoute = isAuthed() ? "home" : "signup";
  let currentParams = {};
  let assistantOpen = false;
  let drawerOpen = false;
  let pomInterval = null;

  function setDrawer(open) {
    drawerOpen = Boolean(open);
    if (drawerOpen && sidebar) sidebar.scrollTop = 0;
    sidebar?.classList.toggle("drawer-open", drawerOpen);
    sidebarScrim?.classList.toggle("open", drawerOpen);
    sidebarScrim?.setAttribute("aria-hidden", String(!drawerOpen));
  }

  sidebarScrim?.addEventListener("click", () => setDrawer(false));

  function applyTheme() {
    const state = Store.get();
    const pal = state.accentPalette;
    if (pal && pal !== "default" && window.Notesy.Themes) {
      window.Notesy.Themes.applyPalette(pal);
      const appliedMode = document.documentElement.dataset.theme || "light";
      if (state.theme !== appliedMode) {
        Store.update(s => { s.theme = appliedMode; }, { skipCloudPush: true });
      }
    } else {
      const theme = state.theme || "light";
      document.documentElement.dataset.theme = theme;
      const metaTheme = document.getElementById("meta-theme-color");
      if (metaTheme) metaTheme.setAttribute("content", theme === "dark" ? "#2E0C17" : "#FDF4F5");
    }
    const isDark = document.documentElement.dataset.theme === "dark";
    const lbl = document.getElementById("ctrl-theme-label");
    const ico = document.getElementById("ctrl-theme-icon");
    if (lbl) lbl.textContent = isDark ? "Cherry Cream" : "Burgundy Velvet";
    if (ico) ico.innerHTML = Icons.get(isDark ? "sun" : "moon", 14);
  }

  function applyMobilePreview() {
    const isMobile = Boolean(Store.get().mobilePreview);
    document.body.classList.toggle("mobile-preview", isMobile);
    const modeLbl = document.getElementById("ctrl-mode-label");
    if (modeLbl) modeLbl.textContent = isMobile ? "Desktop App" : "Mobile Frame";
  }

  // Register Service Worker for offline PWA support & auto-check updates
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").then(reg => {
      reg.update().catch(() => {});
    }).catch(() => {});
  }

  function toggleTheme() {
    Store.update(s => {
      const next = s.theme === "dark" ? "light" : "dark";
      s.theme = next;
      s.accentPalette = next === "dark" ? "burgundy" : "cherry";
    });
    applyTheme();
    window.Notesy.Themes?.playPop(600);
    toast(Store.get().theme === "dark" ? "Switched to Burgundy Velvet" : "Switched to Cherry Cream");
  }

  function toast(message) {
    const t = document.createElement("div");
    t.className = "toast";
    t.textContent = window.Notesy.I18n ? window.Notesy.I18n.translateString(String(message || "")) : message;
    toastRoot.appendChild(t);
    setTimeout(() => {
      t.style.opacity = "0";
      t.style.transform = "translateY(-8px)";
      t.style.transition = "all 0.2s";
      setTimeout(() => t.remove(), 220);
    }, 2200);
  }

  function openModal(contentHtml, onMount) {
    modalRoot.innerHTML = `
      <div class="modal-sheet" role="dialog" aria-modal="true">
        <div class="sheet-handle"></div>
        ${contentHtml}
      </div>
    `;
    modalRoot.classList.add("open");
    modalRoot.setAttribute("aria-hidden", "false");
    window.Notesy.I18n?.apply(modalRoot);
    if (onMount) onMount(modalRoot);
  }

  function closeModal() {
    modalRoot.classList.remove("open");
    modalRoot.setAttribute("aria-hidden", "true");
  }

  modalRoot.addEventListener("click", (e) => {
    if (e.target === modalRoot) closeModal();
  });

  /* ================= DESKTOP GLASS SIDEBAR (Photo 1 Bloom Planner + 2027 Life OS) ================= */
  function renderSidebar(activeTab, hidden) {
    if (hidden) {
      sidebar.classList.add("hidden");
      return;
    }
    sidebar.classList.remove("hidden");
    const state = Store.get();
    const pendingTasks = state.tasks.filter(t => !t.done).length;
    const activeDl = (state.deadlines || []).filter(d => !d.done).length;
    const initials = state.user.name.split(" ").map(p => p[0]).join("").slice(0, 2).toUpperCase();
    const lvl = window.Notesy.Themes
      ? window.Notesy.Themes.getLevelInfo(state.lightPoints || 1240)
      : { name: "Glow", points: 1240, pct: 48 };

    const dailyPlannerViews = [
      { id: "home", label: "Today", icon: "sun", badge: pendingTasks > 0 ? pendingTasks : "" },
      { id: "week", label: "Week", icon: "calendar" },
      { id: "month", label: "Month", icon: "calendar" },
      { id: "year", label: "Year", icon: "layers" },
      { id: "schedule", label: "Schedule & Focus", icon: "clock" },
      { id: "notebook", label: "Agenda Notebook", icon: "book" },
      { id: "checkin", label: "Reminders & Check-in", icon: "bell", badge: activeDl > 0 ? activeDl : "" }
    ];

    const habitSelfCareViews = [
      { id: "habits", label: "Habit Tracker", icon: "sparkle" },
      { id: "journaling", label: "Journaling", icon: "book" },
      { id: "lifestyle", subTab: "selfcare", label: "Self-Care & Body", icon: "heart" },
      { id: "lifestyle", subTab: "garden", label: "Focus Garden", icon: "leaf" }
    ];

    const studyGoalsViews = [
      { id: "study", label: "Student Hub", icon: "gradCap", badge: `${state.study.examDaysLeft}d` },
      { id: "career", label: "Academic & Career", icon: "briefcase" },
      { id: "goals", label: "Goals & Roadmap", icon: "target" },
      { id: "editor", label: "Notes", icon: "file", badge: state.notes.length },
      { id: "vision", label: "Vision Board", icon: "image" },
      { id: "review", subTab: "review", label: "Review", icon: "feather" },
      { id: "review", subTab: "letters", label: "Letters", icon: "mail" }
    ];

    const financeLifeViews = [
      { id: "finance", label: "Finance", icon: "wallet" },
      { id: "wishlist", subTab: "budget", label: "Budget & Jars", icon: "sliders" },
      { id: "wishlist", subTab: "wishlist", label: "Wishlist", icon: "gift" },
      { id: "lifestyle", subTab: "home", label: "Home & Meal", icon: "home" },
      { id: "lifestyle", subTab: "books", label: "Books", icon: "book" },
      { id: "lifestyle", subTab: "travel", label: "Travel", icon: "plane" }
    ];

    const isItemActive = (it) => {
      if (it.subTab && it.id === "review") return activeTab === "review" && (state.reviews?.tab || "review") === it.subTab;
      if (it.subTab && it.id === "wishlist") return activeTab === "wishlist" && (state.wishlistBudget?.tab || "wishlist") === it.subTab;
      if (it.subTab && it.id === "lifestyle") return activeTab === "lifestyle" && (state.lifestyle?.tab || "selfcare") === it.subTab;
      return activeTab === it.id;
    };

    const renderNavList = (list) => list.map(it => {
      const act = isItemActive(it);
      return `
        <button class="sb-item ${act ? "active" : ""}" data-sb-nav="${it.id}" ${it.subTab ? `data-sb-sub="${it.subTab}"` : ""}>
          ${Icons.get(it.icon, 16, act ? 2.2 : 1.85)}
          <span>${it.label}</span>
          ${it.badge ? `<span class="sb-badge">${it.badge}</span>` : ""}
        </button>
      `;
    }).join("");

    sidebar.innerHTML = `
      <div class="sb-brand">
        <div class="sb-logo">${Icons.logoMark(24)}</div>
        <div>
          <strong>My 2027</strong>
          <span>Notesy • Planner & OS</span>
        </div>
        <button type="button" class="sb-close-btn" id="sb-close-drawer" aria-label="Close Menu">${Icons.get("close", 16)}</button>
      </div>

      <!-- Explore placed right at the top for quick discovery -->
      <button type="button" class="sb-explore-top ${activeTab === "search" ? "active" : ""}" data-sb-nav="search">
        ${Icons.get("search", 15, 2.2)}
        <span>Explore</span>
        <span class="sb-explore-hint">Cari fitur</span>
      </button>

      <div class="sb-section-label">Daily Planner</div>
      <nav class="sb-nav">${renderNavList(dailyPlannerViews)}</nav>

      <div class="sb-divider"></div>
      <div class="sb-section-label">Habit & Self-Care</div>
      <nav class="sb-nav">${renderNavList(habitSelfCareViews)}</nav>

      <div class="sb-divider"></div>
      <div class="sb-section-label">Study & Goals</div>
      <nav class="sb-nav">${renderNavList(studyGoalsViews)}</nav>

      <div class="sb-divider"></div>
      <div class="sb-section-label">Finance & Life</div>
      <nav class="sb-nav">${renderNavList(financeLifeViews)}</nav>

      <div class="sb-footer">
        <!-- Your Level XP Card (Photo 1 Signature!) -->
        <div class="sb-level-card">
          <span class="sb-level-kicker">Your level</span>
          <strong id="sb-level-name">${lvl.name}</strong>
          <span class="sb-level-pts" id="sb-level-pts">${lvl.points.toLocaleString()} light points</span>
          <div class="bar-track" style="height:5px;margin-top:6px;">
            <div class="bar-fill" id="sb-level-bar" style="width:${lvl.pct}%;background:var(--grad-brand);"></div>
          </div>
        </div>

        <!-- Cover & Colors Studio Buttons (Photo 1 & 4!) -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <button class="pill-btn" id="sb-open-cover" style="padding:7px 8px;font-size:11px;justify-content:center;">
            ${Icons.get("image", 13)} Cover
          </button>
          <button class="pill-btn" id="sb-open-colors" style="padding:7px 8px;font-size:11px;justify-content:center;">
            ${Icons.get("sliders", 13)} Colors
          </button>
        </div>

        <button class="sb-ai-cta" id="sb-open-ai">
          ${Icons.get("sparkle", 15)} Ask Notesy
        </button>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <button class="pill-btn" id="sb-toggle-theme" style="padding:6px 8px;font-size:11px;justify-content:center;">
            ${Icons.get(state.theme === "dark" ? "sun" : "moon", 13)} ${state.theme === "dark" ? "Light" : "Dark"}
          </button>
          <button class="pill-btn" id="sb-toggle-mobile" style="padding:6px 8px;font-size:11px;justify-content:center;">
            ${Icons.get("phone", 13)} Mobile
          </button>
        </div>

        <button class="sb-user-pill" data-sb-nav="profile">
          <div class="avatar-circle" style="width:34px;height:34px;font-size:${state.user.avatarEmoji ? "16px" : "11.5px"};overflow:hidden;padding:0;">
            ${state.user.avatar
              ? `<img src="${state.user.avatar}" alt="Avatar" class="profile-avatar-img" />`
              : (state.user.avatarEmoji || initials)}
          </div>
          <div style="min-width:0;flex:1;">
            <strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${state.user.name}</strong>
            <span>${window.Notesy.Cloud?.getStatus().signedIn ? "☁️ Cloud Synced" : "Account, Cloud & Backup"}</span>
          </div>
        </button>
      </div>
    `;

    sidebar.querySelectorAll("[data-sb-nav]").forEach(btn => {
      btn.addEventListener("click", () => {
        setDrawer(false);
        const dest = btn.dataset.sbNav;
        const sub = btn.dataset.sbSub;
        if (sub) {
          Store.update(s => {
            if (dest === "review") s.reviews.tab = sub;
            if (dest === "wishlist") s.wishlistBudget.tab = sub;
            if (dest === "lifestyle") s.lifestyle.tab = sub;
          });
        }
        window.Notesy.Themes?.playPop(540);
        navigate(dest);
      });
    });
    sidebar.querySelector("#sb-close-drawer")?.addEventListener("click", () => setDrawer(false));
    sidebar.querySelector("#sb-open-ai")?.addEventListener("click", () => {
      setDrawer(false);
      toggleAssistant(true);
    });
    sidebar.querySelector("#sb-open-colors")?.addEventListener("click", () => {
      setDrawer(false);
      window.Notesy.Themes?.openColorsModal(api);
    });
    sidebar.querySelector("#sb-open-cover")?.addEventListener("click", () => {
      setDrawer(false);
      window.Notesy.Themes?.openCoverModal(api);
    });
    sidebar.querySelector("#sb-toggle-theme")?.addEventListener("click", () => { toggleTheme(); render(true); });
    sidebar.querySelector("#sb-toggle-mobile")?.addEventListener("click", () => {
      setDrawer(false);
      Store.update(s => { s.mobilePreview = !s.mobilePreview; });
      applyMobilePreview();
      toast(Store.get().mobilePreview ? "Mobile Frame Preview" : "Desktop Full App");
    });
  }

  /* ================= MOBILE TOP BAR (Hamburger Drawer Trigger!) ================= */
  function renderMobileTopbar(hidden) {
    if (!mobileTopbar) return;
    if (hidden) {
      mobileTopbar.classList.add("hidden");
      return;
    }
    mobileTopbar.classList.remove("hidden");
    const isDark = Store.get().theme === "dark";
    mobileTopbar.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;">
        <button type="button" class="icon-btn" id="mob-open-menu" style="width:36px;height:36px;border-radius:11px;" aria-label="Open Navigation Menu">
          ${Icons.get("menu", 18, 2.2)}
        </button>
        <button type="button" class="mobile-brand-trigger" id="mob-brand-home">
          <span class="mobile-mini-logo">${Icons.logoMark(30)}</span>
          <strong style="font-size:15px;font-weight:700;letter-spacing:-0.2px;">Notesy</strong>
        </button>
      </div>
      <div style="display:flex;align-items:center;gap:7px;">
        <button type="button" class="icon-btn" id="mob-notif-btn" style="width:36px;height:36px;border-radius:11px;position:relative;" aria-label="Notifikasi">
          ${Icons.get("bell", 16)}
          <span class="notif-count-badge" data-notif-badge style="display:none;">0</span>
        </button>
        <button type="button" class="icon-btn" id="mob-theme-btn" style="width:36px;height:36px;border-radius:11px;" aria-label="Toggle Theme">
          ${Icons.get(isDark ? "sun" : "moon", 16)}
        </button>
        <button type="button" class="pill-btn brand" id="mob-ai-btn" style="padding:7px 11px;font-size:11.5px;">
          ${Icons.get("sparkle", 13)} Ask
        </button>
      </div>
    `;
    mobileTopbar.querySelector("#mob-open-menu")?.addEventListener("click", () => setDrawer(true));
    mobileTopbar.querySelector("#mob-brand-home")?.addEventListener("click", () => navigate("home"));
    mobileTopbar.querySelector("#mob-notif-btn")?.addEventListener("click", () => window.Notesy.Notifications?.openCenter(api));
    mobileTopbar.querySelector("#mob-theme-btn")?.addEventListener("click", () => { toggleTheme(); render(true); });
    mobileTopbar.querySelector("#mob-ai-btn")?.addEventListener("click", () => toggleAssistant(true));
  }

  /* ================= MOBILE GLASS BOTTOM NAV ================= */
  function renderMobileNav(activeTab, hidden) {
    if (hidden) {
      navWrap.classList.add("hidden");
      return;
    }
    navWrap.classList.remove("hidden");
    const activeDl = (Store.get().deadlines || []).filter(d => !d.done).length;
    const isLifeOsTab = ["checkin", "goals", "career", "wishlist", "review", "lifestyle"].includes(activeTab);

    navWrap.innerHTML = `
      <div class="nav-pill">
        <button class="nav-item ${activeTab === "home" ? "active" : ""}" data-nav="home">
          ${Icons.get("home", 19, activeTab === "home" ? 2.2 : 1.9)}
          <span>Today</span>
        </button>
        <button class="nav-item ${activeTab === "schedule" || activeTab === "study" ? "active" : ""}" data-nav="schedule">
          ${Icons.get("calendar", 19, activeTab === "schedule" ? 2.2 : 1.9)}
          <span>Plan</span>
        </button>
        <button class="nav-fab" data-nav="new-note" aria-label="New Note">
          ${Icons.get("plus", 22, 2.5)}
        </button>
        <button class="nav-item ${isLifeOsTab ? "active" : ""}" data-nav="checkin">
          <span class="nav-badge">
            ${Icons.get("compass", 19, isLifeOsTab ? 2.2 : 1.9)}
            ${activeDl > 0 ? '<span class="nav-dot"></span>' : ""}
          </span>
          <span>Check-in</span>
        </button>
        <button class="nav-item ${activeTab === "profile" ? "active" : ""}" data-nav="profile">
          ${Icons.get("user", 19, activeTab === "profile" ? 2.2 : 1.9)}
          <span>Account</span>
        </button>
      </div>
    `;

    navWrap.querySelectorAll("[data-nav]").forEach(btn => {
      btn.addEventListener("click", () => {
        const dest = btn.dataset.nav;
        if (dest === "new-note") navigate("editor", { noteId: "new" });
        else navigate(dest);
      });
    });
  }

  /* ================= SMART ASSISTANT ("Ask it" — Contoh 6!) ================= */
  function handleAssistantCommand(raw) {
    const text = raw.trim();
    if (!text) return;
    const lower = text.toLowerCase();
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    Store.update(s => {
      s.assistantMessages.push({ from: "me", text, time: now });
    });

    let reply = "";
    if (lower.includes("plan my day") || lower.includes("auto plan") || lower.includes("jadwal")) {
      const placed = Store.planMyDay();
      reply = placed > 0
        ? `Done! I placed ${placed} pending task${placed > 1 ? "s" : ""} into your free timeline gaps. Everything has a time now.`
        : "Your pending tasks are already slotted into your timeline! Add a new task and I can fit it in.";
    } else if (lower.includes("water") || lower.includes("air") || lower.includes("minum")) {
      Store.update(s => { s.water.glasses = Math.min(s.water.goal + 4, s.water.glasses + 1); });
      const w = Store.get().water;
      reply = `Logged +1 glass of water! You're now at ${w.glasses} of ${w.goal} glasses (${((w.glasses * w.mlPerGlass) / 1000).toFixed(2)}L).`;
    } else if (lower.includes("dark") || lower.includes("berry")) {
      if (Store.get().theme !== "dark") toggleTheme();
      reply = "Switched your workspace to Berry Glass dark mode.";
    } else if (lower.includes("light") || lower.includes("daylight")) {
      if (Store.get().theme !== "light") toggleTheme();
      reply = "Switched your workspace back to Daylight Pro light mode.";
    } else if (lower.includes("move ") && lower.includes(" to ")) {
      // Example: "move statistics to 4pm" or "move logika to 14"
      const m = lower.match(/move\s+(.+?)\s+to\s+(\d{1,2})\s*(am|pm)?/);
      if (m) {
        const keyword = m[1].trim();
        let hr = parseInt(m[2], 10);
        if (m[3] === "pm" && hr < 12) hr += 12;
        if (m[3] === "am" && hr === 12) hr = 0;
        let movedName = null;
        Store.update(s => {
          const course = s.courses.find(c => c.title.toLowerCase().includes(keyword));
          if (course) {
            course.startHour = hr;
            course.time = Store.formatHour(hr);
            movedName = course.title;
          } else {
            const task = s.tasks.find(t => t.text.toLowerCase().includes(keyword));
            if (task) {
              task.plannedHour = hr;
              movedName = task.text;
            }
          }
        });
        reply = movedName
          ? `Moved "${movedName}" to ${Store.formatHour(hr)} on your timeline.`
          : `I couldn't find an item matching "${keyword}" today. Try "Move Statistics to 4pm" or "Move Logika to 2pm".`;
      } else {
        reply = 'Try saying something like: "Move Statistics to 4pm" or "Move Logika to 2pm".';
      }
    } else if (lower.startsWith("add task ") || lower.startsWith("tambah ")) {
      const title = text.replace(/^(add task|tambah)\s+/i, "").trim();
      Store.update(s => {
        s.tasks.unshift({ id: "t" + Date.now(), text: title, category: "Quick", duration: 1, done: false, plannedHour: null, color: "#e11d62" });
      });
      reply = `Added "${title}" to your To Plan list. Ask me to "Plan my day" to slot it into a free gap!`;
    } else if (lower.includes("bad mood") || lower.includes("low energy")) {
      Store.update(s => { s.checkin.mode = "bad"; });
      currentRoute = "checkin";
      reply = "Switched Daily Check-in to Bad Mood / Low Energy mode (9 core essentials). Take it gently today!";
    } else if (lower.includes("good mood")) {
      Store.update(s => { s.checkin.mode = "good"; });
      currentRoute = "checkin";
      reply = "Switched Daily Check-in to Good Mood (Productive Day) mode!";
    } else if (lower.includes("free mode") || lower.includes("free condition")) {
      Store.update(s => { s.checkin.mode = "free"; });
      currentRoute = "checkin";
      reply = "Switched Daily Check-in to Free Day / Deep Work mode!";
    } else if (lower.includes("roadmap") || lower.includes("vision") || lower.includes("goal")) {
      currentRoute = "goals";
      reply = "Opened your Goals, Annual Roadmap & Vision Board!";
    } else if (lower.includes("semester") || lower.includes("career") || lower.includes("portfolio") || lower.includes("pm")) {
      currentRoute = "career";
      reply = "Opened Academic & Career Hub (Courses, Daily Learning, Skill Roadmap & Portfolio)!";
    } else if (lower.includes("wishlist") || lower.includes("budget") || lower.includes("saving")) {
      currentRoute = "wishlist";
      reply = "Opened Wishlist, Monthly Budget, Savings Jars & No-Spend Days!";
    } else if (lower.includes("self care") || lower.includes("yoga") || lower.includes("travel") || lower.includes("book")) {
      currentRoute = "lifestyle";
      reply = "Opened Self-Care & Life Spaces (Battery, Yoga, Travel, Books, Home & Garden)!";
    } else if (lower.includes("first") || lower.includes("focus") || lower.includes("priorit")) {
      const s = Store.get();
      const nextTask = s.tasks.find(t => !t.done);
      const lowWater = s.water.glasses < 4;
      reply = `Start with "${nextTask ? nextTask.text : "reviewing Kalkulus flashcards"}" — your ${s.study.examTitle} is in ${s.study.examDaysLeft} days.${lowWater ? ` Also grab a glass of water (you're at ${s.water.glasses}/${s.water.goal}).` : ""}`;
    } else {
      reply = `Got it! Try commands like "Plan my day", "Bad mood", "Open roadmap", "Open wishlist", "Move Statistics to 4pm", "Add 1 glass of water", or "Add task Finish essay".`;
    }

    Store.update(s => {
      s.assistantMessages.push({ from: "ai", text: reply, time: now });
    });
    render(true);
    renderAssistant();
  }

  function renderAssistant() {
    const state = Store.get();
    assistantEl.classList.toggle("open", assistantOpen);
    assistantEl.setAttribute("aria-hidden", String(!assistantOpen));
    if (!assistantOpen) return;

    const firstName = state.user.name.split(" ")[0];
    const prompts = [
      { label: "Plan my day", sub: "Fill free timeline gaps", cmd: "Plan my day", col: "#7c3aed", bg: "var(--violet-100)", ic: "wand" },
      { label: "Move Statistics to 4pm", sub: "Reschedule class live", cmd: "Move Statistics to 4pm", col: "#e11d62", bg: "var(--rose-100)", ic: "calendar" },
      { label: "Add 1 glass of water", sub: "Update hydration glass", cmd: "Add 1 glass of water", col: "#0284c7", bg: "var(--sky-100)", ic: "droplet" },
      { label: "What should I do first?", sub: "Smart priority advice", cmd: "What should I do first?", col: "#059669", bg: "var(--emerald-100)", ic: "sparkle" }
    ];

    assistantEl.innerHTML = `
      <div class="ai-head">
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="ai-orb"></div>
          <div>
            <strong style="font-size:14.5px;display:block;">Ask Notesy</strong>
            <span style="font-size:11px;color:var(--text-muted);">Live workspace assistant</span>
          </div>
        </div>
        <button class="icon-btn" id="ai-close" style="width:34px;height:34px;" aria-label="Close Assistant">${Icons.get("close", 16)}</button>
      </div>

      <div class="ai-body" id="ai-scroll">
        <div style="margin-bottom:4px;">
          <strong style="font-family:var(--font-serif);font-size:24px;font-weight:400;">Hey, ${firstName}.</strong>
          <p style="font-size:12px;color:var(--text-secondary);">Tap a shortcut or type a command to update your day.</p>
        </div>

        <div class="ai-prompts">
          ${prompts.map(p => `
            <button class="ai-prompt-btn" data-ai-cmd="${p.cmd}">
              <span class="ai-prompt-icon" style="background:${p.bg};color:${p.col};">${Icons.get(p.ic, 15)}</span>
              <div>
                <strong>${p.label}</strong>
                <span>${p.sub}</span>
              </div>
            </button>
          `).join("")}
        </div>

        ${state.assistantMessages.map(m => `
          <div class="ai-msg ${m.from}">${m.text}</div>
        `).join("")}
      </div>

      <form class="ai-composer" id="ai-form">
        <input id="ai-input" placeholder="e.g. Move Logika to 2pm..." autocomplete="off" />
        <button type="submit" class="send-btn" aria-label="Send">${Icons.get("send", 15)}</button>
      </form>
    `;

    assistantEl.querySelector("#ai-close").addEventListener("click", () => toggleAssistant(false));
    assistantEl.querySelectorAll("[data-ai-cmd]").forEach(btn => {
      btn.addEventListener("click", () => handleAssistantCommand(btn.dataset.aiCmd));
    });
    assistantEl.querySelector("#ai-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = assistantEl.querySelector("#ai-input");
      if (inp.value.trim()) {
        handleAssistantCommand(inp.value);
        inp.value = "";
      }
    });

    const sc = assistantEl.querySelector("#ai-scroll");
    if (sc) sc.scrollTop = sc.scrollHeight;
    window.Notesy.I18n?.apply(assistantEl);
  }

  function toggleAssistant(force) {
    assistantOpen = typeof force === "boolean" ? force : !assistantOpen;
    document.body.classList.toggle("assistant-open", assistantOpen);
    renderAssistant();
  }

  /* ================= POMODORO TICK ================= */
  function togglePomodoro() {
    Store.update(s => { s.pomodoro.running = !s.pomodoro.running; });
    if (Store.get().pomodoro.running) {
      if (!pomInterval) {
        pomInterval = setInterval(() => {
          const s = Store.get();
          if (!s.pomodoro.running) {
            clearInterval(pomInterval);
            pomInterval = null;
            return;
          }
          if (s.pomodoro.remainingSec > 0) {
            Store.update(st => { st.pomodoro.remainingSec -= 1; });
            const disp = document.getElementById("pom-display");
            if (disp) {
              const rem = Store.get().pomodoro.remainingSec;
              disp.textContent = `${String(Math.floor(rem / 60)).padStart(2, "0")}:${String(rem % 60).padStart(2, "0")}`;
            }
          } else {
            Store.update(st => {
              st.pomodoro.running = false;
              st.pomodoro.sessionsDone += 1;
              st.pomodoro.totalFocusMin += st.pomodoro.durationMin;
              st.pomodoro.remainingSec = st.pomodoro.durationMin * 60;
            });
            clearInterval(pomInterval);
            pomInterval = null;
            window.Notesy.Motion?.burst(window.innerWidth / 2, window.innerHeight * 0.3, "gold", 34);
            if (window.Notesy.Notifications) {
              window.Notesy.Notifications.fire({
                title: "🎉 Focus Sprint Selesai!",
                body: `Keren! Kamu baru menyelesaikan ${Store.get().pomodoro.durationMin} menit fokus. Istirahat sebentar ya.`,
                route: "schedule",
                tag: "notesy-pomodoro"
              });
            } else {
              toast("🎉 Focus sprint complete!");
            }
            render(true);
          }
        }, 1000);
      }
    } else if (pomInterval) {
      clearInterval(pomInterval);
      pomInterval = null;
    }
    render(true);
  }

  /* ================= ROUTER ================= */
  let cleanupCurrent = null;
  function render(preserveScroll = false) {
    if (typeof cleanupCurrent === "function") {
      try { cleanupCurrent(); } catch (_) {}
      cleanupCurrent = null;
    }
    if (!isAuthed() && !AUTH_ROUTES.has(currentRoute)) {
      currentRoute = "signup";
    }
    const prevScroll = viewport.scrollTop;
    const factory = Screens[currentRoute] || Screens.signup;
    const view = factory(currentParams);

    viewport.innerHTML = view.html;
    renderSidebar(view.activeTab || currentRoute, Boolean(view.hideNav));
    renderMobileTopbar(Boolean(view.hideNav));
    renderMobileNav(view.activeTab || currentRoute, Boolean(view.hideNav));

    if (view.bind) {
      const maybeCleanup = view.bind(viewport, api);
      if (typeof maybeCleanup === "function") cleanupCurrent = maybeCleanup;
    }
    viewport.scrollTop = preserveScroll ? prevScroll : 0;

    if (window.Notesy.Motion) {
      if (!preserveScroll) window.Notesy.Motion.animateEntrance(viewport);
      else window.Notesy.Motion.attachTilt(viewport);
    }
    window.Notesy.I18n?.apply(document.body);
    window.Notesy.Notifications?.updateBellBadges();
  }

  function navigate(route, params = {}, preserveScroll = false) {
    if (!isAuthed() && !AUTH_ROUTES.has(route)) {
      currentRoute = "signup";
      currentParams = {};
      render(false);
      return;
    }
    currentRoute = route;
    currentParams = params;
    render(preserveScroll);
  }

  const api = { navigate, render, toast, openModal, closeModal, toggleTheme, toggleAssistant, togglePomodoro };

  // Live Status Clock + Automatic Midnight Rollover (keeps all screens 100% on-time!)
  let lastLiveDateISO = Store.getTodayISO();
  function tickClock() {
    const d = new Date();
    const hm = Store.formatTimeNow(d);
    if (statusTime) statusTime.textContent = hm;
    document.querySelectorAll("[data-live-clock]").forEach(el => {
      el.textContent = hm;
    });
    const nowISO = Store.getTodayISO(d);
    if (nowISO !== lastLiveDateISO) {
      lastLiveDateISO = nowISO;
      Store.syncToToday(true);
      render(true);
    }
  }
  tickClock();
  setInterval(tickClock, 15000);

  // Floating Studio Controls (Desktop)
  document.getElementById("btn-ctrl-theme")?.addEventListener("click", () => {
    toggleTheme();
    render(true);
  });
  document.getElementById("btn-ctrl-assistant")?.addEventListener("click", () => toggleAssistant());
  document.getElementById("btn-ctrl-mode")?.addEventListener("click", () => {
    setDrawer(false);
    Store.update(s => { s.mobilePreview = !s.mobilePreview; });
    applyMobilePreview();
    toast(Store.get().mobilePreview ? "Mobile Frame Preview" : "Desktop Full App");
  });

  window.Notesy.Motion?.init();
  applyTheme();
  applyMobilePreview();

  // Support deep-link route from background Web Push click (e.g. /#checkin, /#schedule)
  const initialHashRoute = (window.location.hash || "").replace(/^#\/?/, "").trim();
  if (initialHashRoute && Screens[initialHashRoute] && isAuthed()) {
    currentRoute = initialHashRoute;
  }

  render();
  window.Notesy.Notifications?.init(api);

  // Initialize Supabase Cloud Sync & Live Realtime updates
  if (window.Notesy.Cloud) {
    Store.onExternalSync(() => {
      applyTheme();
      render(true);
    });
    window.Notesy.Cloud.onStatusChange((st) => {
      if (st.signedIn) {
        window.Notesy.Notifications?.syncPushSubscription?.();
      }
      if (st.signedIn && AUTH_ROUTES.has(currentRoute)) {
        const hashDest = (window.location.hash || "").replace(/^#\/?/, "").trim();
        navigate(hashDest && Screens[hashDest] ? hashDest : "home");
      } else if (!st.signedIn && !isAuthed() && !AUTH_ROUTES.has(currentRoute)) {
        navigate("signup");
      } else if (currentRoute === "profile") {
        render(true);
      } else {
        renderSidebar(currentRoute, AUTH_ROUTES.has(currentRoute));
      }
    });
    window.Notesy.Cloud.init();
  }
})();
