/* Home (Today) Dashboard & Explore/Search Screens
   Fuses Contoh 6 (Day Planner Pro Hero, Day Ring, KPIs, Auto-Timeline) + Contoh 1 (Water Glass, Sleep Arc, Berry Glass) */
window.Notesy = window.Notesy || {};
window.Notesy.Screens = window.Notesy.Screens || {};

function buildDayRingSvg(timelineItems) {
  const r = 36;
  const cx = 46, cy = 46;
  const circ = 2 * Math.PI * r;
  const segments = timelineItems.slice(0, 6).map(item => {
    // Map hour 6..23 onto circle 0..1
    const startFrac = Math.max(0, Math.min(0.95, (item.startHour - 6) / 18));
    const durFrac = Math.max(0.04, Math.min(0.18, (item.duration || 1) / 18));
    const dashLen = durFrac * circ;
    const offset = -startFrac * circ;
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${item.color}" stroke-width="9"
      stroke-linecap="round" stroke-dasharray="${dashLen.toFixed(1)} ${circ.toFixed(1)}"
      stroke-dashoffset="${offset.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})" />`;
  }).join("");

  return `
    <svg class="day-ring-svg" viewBox="0 0 92 92" aria-hidden="true">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.28)" stroke-width="9" />
      ${segments}
      <circle cx="${cx}" cy="${cy}" r="26" fill="rgba(255,255,255,0.92)" />
      <text x="${cx}" y="${cy - 1}" text-anchor="middle" font-family="Poppins, sans-serif" font-size="10.5" font-weight="700" fill="#241e27">${timelineItems.length} blk</text>
      <text x="${cx}" y="${cy + 11}" text-anchor="middle" font-size="7.5" font-weight="700" fill="#6b5875">TODAY</text>
    </svg>
  `;
}

const SLEEP_MIN = 4;
const SLEEP_MAX = 9.5;
const SLEEP_CX = 110;
const SLEEP_CY = 110;
const SLEEP_R = 76;

function formatSleepHours(hours) {
  const whole = Math.floor(hours);
  const mins = Math.round((hours - whole) * 60);
  return `${whole}:${String(mins).padStart(2, "0")}h`;
}

function calcWakeTime(bedTimeStr, hours) {
  const [bh, bm] = (bedTimeStr || "23:00").split(":").map(Number);
  const totalMin = Math.round(((bh || 23) * 60 + (bm || 0) + hours * 60) % (24 * 60));
  const wh = Math.floor(totalMin / 60);
  const wm = totalMin % 60;
  return `${String(wh).padStart(2, "0")}:${String(wm).padStart(2, "0")}`;
}

function getSleepQuality(hours) {
  if (hours < 5.5) return "Poor";
  if (hours < 6.5) return "Fair";
  if (hours < 8) return "Good";
  return "Great";
}

function buildSleepArcSvg(hours) {
  const pct = Math.max(0, Math.min(1, (hours - SLEEP_MIN) / (SLEEP_MAX - SLEEP_MIN)));
  const halfCirc = Math.PI * SLEEP_R;
  const fillLen = pct * halfCirc;
  const angleRad = Math.PI * (1 - pct);
  const knobX = SLEEP_CX + SLEEP_R * Math.cos(angleRad);
  const knobY = SLEEP_CY - SLEEP_R * Math.sin(angleRad);
  return `
    <svg id="sleep-arc-svg" class="sleep-arc-svg" width="220" height="128" viewBox="0 0 220 128" role="slider" aria-label="Drag along arc to adjust sleep duration" aria-valuemin="${SLEEP_MIN}" aria-valuemax="${SLEEP_MAX}" aria-valuenow="${hours}">
      <defs>
        <linearGradient id="sleepGrad" x1="34" y1="110" x2="186" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#BF2B54"/>
          <stop offset="50%" stop-color="#DA6C81"/>
          <stop offset="100%" stop-color="#F2B8C4"/>
        </linearGradient>
      </defs>
      <!-- Invisible wide hit track for easy clicking/dragging along arc -->
      <path d="M 34 110 A 76 76 0 0 1 186 110" fill="none" stroke="transparent" stroke-width="34" stroke-linecap="round" />
      <path d="M 34 110 A 76 76 0 0 1 186 110" fill="none" stroke="var(--border-strong)" stroke-width="11" stroke-linecap="round" stroke-dasharray="3 6" />
      <path id="sleep-arc-fill" d="M 34 110 A 76 76 0 0 1 186 110" fill="none" stroke="url(#sleepGrad)" stroke-width="11" stroke-linecap="round"
        stroke-dasharray="${fillLen.toFixed(1)} ${halfCirc.toFixed(1)}" />
      <!-- Draggable Knob -->
      <g id="sleep-arc-knob" class="sleep-knob">
        <circle cx="${knobX.toFixed(1)}" cy="${knobY.toFixed(1)}" r="20" fill="transparent" />
        <circle class="sleep-knob-glow" cx="${knobX.toFixed(1)}" cy="${knobY.toFixed(1)}" r="13" fill="rgba(245, 233, 208, 0.25)" />
        <circle class="sleep-knob-core" cx="${knobX.toFixed(1)}" cy="${knobY.toFixed(1)}" r="9" fill="#F5E9D0" stroke="#5B000A" stroke-width="3.5" />
      </g>
      <text x="16" y="124" font-size="10" font-weight="600" fill="var(--text-muted)">Poor</text>
      <text x="110" y="15" text-anchor="middle" font-size="10" font-weight="600" fill="var(--text-muted)">Good</text>
      <text x="204" y="124" text-anchor="end" font-size="10" font-weight="600" fill="var(--text-muted)">Great</text>
    </svg>
  `;
}

window.Notesy.Screens.home = () => {
  const { Icons, Store } = window.Notesy;
  const state = Store.get();
  const isDark = state.theme === "dark";
  const hStats = Store.getHabitStats();
  const fin = Store.getFinanceSummary();
  const timeline = Store.getTimelineItems();
  const unplanned = state.tasks.filter(t => !t.done && (t.plannedHour === null || t.plannedHour === undefined));
  const pendingTasks = state.tasks.filter(t => !t.done).length;
  const firstName = state.user.name.split(" ")[0];

  const hourNow = new Date().getHours();
  const greetWord = hourNow < 12 ? "Good morning" : hourNow < 18 ? "Good afternoon" : "Good evening";

  const morningItems = timeline.filter(i => i.startHour < 12);
  const afternoonItems = timeline.filter(i => i.startHour >= 12 && i.startHour < 17);
  const eveningItems = timeline.filter(i => i.startHour >= 17);

  const waterPct = Math.min(100, Math.round((state.water.glasses / state.water.goal) * 100));
  const waterLiters = ((state.water.glasses * state.water.mlPerGlass) / 1000).toFixed(2);
  const goalLiters = ((state.water.goal * state.water.mlPerGlass) / 1000).toFixed(1);

  const sleepLabel = formatSleepHours(state.sleep.hours);
  const wakeTimeLive = calcWakeTime(state.sleep.bedTime, state.sleep.hours);

  const nextBlock = timeline.find(i => !i.done) || timeline[0];

  const boards = [
    {
      id: "study", tag: "Student Hub", title: "Flashcards & Grades",
      sub: `${state.study.examDaysLeft}d to ${state.study.examTitle}`,
      bg: "linear-gradient(135deg, #F5E9D0 0%, #E7D2B0 100%)", color: "#5B000A", ic: "gradCap"
    },
    {
      id: "journaling", tag: "Journal", title: "Journaling",
      sub: `Jul ${state.journal.selectedDate} • Mood: ${state.journal.mood}`,
      bg: "linear-gradient(135deg, #F4DFE3 0%, #DAA8B1 100%)", color: "#5B000A", ic: "book"
    },
    {
      id: "finance", tag: "Finance", title: "Financial Records",
      sub: `${Store.formatShortIDR(fin.balance)} balance`,
      bg: "linear-gradient(135deg, #ECEFF6 0%, #DCE0EB 100%)", color: "#49577A", ic: "wallet"
    },
    {
      id: "habits", tag: "Wellness", title: "Habits & Streaks",
      sub: `${hStats.doneToday}/${hStats.total} done today`,
      bg: "linear-gradient(135deg, #F2D3DA 0%, #DA6C81 100%)", color: "#5B000A", ic: "flame"
    }
  ];

  const toneCycle = ["tone-powdery", "tone-raspberry", "tone-pearl", "tone-vanilla", "tone-grapefruit", "tone-burgundy"];
  function pickTone(item, idx) {
    if (item.tone) return item.tone;
    const key = (item.title || "").toLowerCase();
    if (key.includes("kalkulus") && item.kind === "course") return "tone-raspberry";
    if (key.includes("logika")) return "tone-pearl";
    if (key.includes("statistics")) return "tone-burgundy";
    if (key.includes("yoga")) return "tone-powdery";
    if (key.includes("grocery") || key.includes("meal")) return "tone-grapefruit";
    if (key.includes("kalkulus")) return "tone-vanilla";
    return toneCycle[idx % toneCycle.length];
  }

  function renderSwimBlocks(list, offset = 0) {
    if (!list.length) return `<div class="swim-empty">Free gap — tap "Plan my day" to fill</div>`;
    return list.map((item, i) => `
      <div class="t-block ${pickTone(item, offset + i)} ${item.done ? "done" : ""}" data-block-id="${item.id}" data-block-kind="${item.kind}">
        <div class="t-block-top">
          <span>${item.timeLabel}</span>
          <span>${item.done ? "✓ DONE" : (item.kind === "course" ? "CLASS" : "TASK")}</span>
        </div>
        <strong>${item.title}</strong>
        <span>${item.subtitle}</span>
      </div>
    `).join("");
  }

  return {
    activeTab: "home",
    html: `
      <div class="screen">
        <!-- Mobile Top Utility Bar (Desktop uses Sidebar) -->
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:12px;font-weight:700;color:var(--text-secondary);">Today • ${state.selectedScheduleDay}</span>
            <span class="ws-tag" style="margin:0;">${isDark ? "Burgundy Velvet" : "Cherry Cream"}</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button class="icon-btn" id="btn-home-theme" title="Toggle Daylight / Berry Glass">
              ${Icons.get(isDark ? "sun" : "moon", 17)}
            </button>
            <button class="icon-btn accent" id="btn-home-ai" title="Ask Notesy Assistant">
              ${Icons.get("sparkle", 17)}
            </button>
            <button class="icon-btn" id="btn-home-notif" title="Notifications" style="position:relative;">
              ${Icons.get("bell", 17)}
              <span style="position:absolute;top:9px;right:10px;width:7px;height:7px;border-radius:50%;background:var(--rose-600);"></span>
            </button>
          </div>
        </div>

        <!-- ILLUSTRATED LIVING DAY HERO (Contoh 6!) -->
        <section class="day-hero">
          ${Icons.heroLandscape(isDark)}
          <div class="hero-overlay"></div>
          <div class="hero-top">
            <div>
              <div class="hero-date-pill">
                ${Icons.get("calendar", 12)} WEDNESDAY • ${state.selectedScheduleDay.toUpperCase()}
              </div>
              <h1 class="hero-greeting">${greetWord}, ${firstName}.</h1>
              <p class="hero-sub">${pendingTasks} tasks still ahead • ${state.study.examDaysLeft} days until ${state.study.examTitle}</p>
            </div>
            <div class="hero-ring-card" id="hero-ring-jump" style="cursor:pointer;" title="Open Full Schedule">
              ${buildDayRingSvg(timeline)}
              <div class="day-ring-meta">
                <small>Up Next</small>
                <strong>${nextBlock ? nextBlock.timeLabel : "Free"}</strong>
                <span title="${nextBlock ? nextBlock.title : "All clear!"}">${nextBlock ? nextBlock.title : "All clear!"}</span>
              </div>
            </div>
          </div>

          <form class="hero-capture-bar" id="hero-quick-form">
            <span style="color:var(--rose-500);display:grid;place-items:center;">${Icons.get("plus", 17, 2.4)}</span>
            <input id="hero-quick-input" type="text" placeholder="Add a task to your day (e.g. Finish Statistics quiz)..." autocomplete="off" />
            <button type="button" class="pill-btn violet" id="btn-hero-plan">
              ${Icons.get("wand", 13)} Plan my day
            </button>
          </form>
        </section>

        <!-- 4 PASTEL / GLASS KPI CARDS (Contoh 6!) -->
        <section class="kpi-grid">
          <button class="kpi-card water" id="kpi-water-tap" title="Tap to add +1 glass of water">
            <div class="kpi-head">
              <span>Water</span>
              <span class="kpi-dot-icon" style="color:var(--kpi-water-accent);">${Icons.get("droplet", 15)}</span>
            </div>
            <div class="kpi-val">${state.water.glasses}<span style="font-size:13px;opacity:0.65;">/${state.water.goal}</span></div>
            <div class="kpi-sub">${waterLiters}L • tap +1 glass</div>
            <div class="kpi-mini-bar"><div class="kpi-mini-fill" style="width:${waterPct}%;background:var(--kpi-water-accent);"></div></div>
          </button>

          <button class="kpi-card habit" data-open="habits">
            <div class="kpi-head">
              <span>Habits</span>
              <span class="kpi-dot-icon" style="color:var(--kpi-habit-accent);">${Icons.get("flame", 15)}</span>
            </div>
            <div class="kpi-val">${hStats.pct}%</div>
            <div class="kpi-sub">${hStats.doneToday} of ${hStats.total} done today</div>
            <div class="kpi-mini-bar"><div class="kpi-mini-fill" style="width:${hStats.pct}%;background:var(--kpi-habit-accent);"></div></div>
          </button>

          <button class="kpi-card study" data-open="study">
            <div class="kpi-head">
              <span>Focus</span>
              <span class="kpi-dot-icon" style="color:var(--kpi-study-accent);">${Icons.get("gradCap", 15)}</span>
            </div>
            <div class="kpi-val">${state.pomodoro.totalFocusMin}m</div>
            <div class="kpi-sub">${state.pomodoro.sessionsDone}/${state.pomodoro.sessionsGoal} sprints</div>
            <div class="kpi-mini-bar"><div class="kpi-mini-fill" style="width:${Math.min(100, Math.round((state.pomodoro.sessionsDone / state.pomodoro.sessionsGoal) * 100))}%;background:var(--kpi-study-accent);"></div></div>
          </button>

          <button class="kpi-card finance" data-open="finance">
            <div class="kpi-head">
              <span>Balance</span>
              <span class="kpi-dot-icon" style="color:var(--kpi-finance-accent);">${Icons.get("wallet", 15)}</span>
            </div>
            <div class="kpi-val" style="font-size:17px;">${Store.formatShortIDR(fin.balance)}</div>
            <div class="kpi-sub">${fin.incomePct}% saved this mo</div>
            <div class="kpi-mini-bar"><div class="kpi-mini-fill" style="width:${fin.incomePct}%;background:var(--kpi-finance-accent);"></div></div>
          </button>
        </section>

        <!-- YOUR DAY VISUAL TIMELINE (Contoh 6 "It plans for you"!) -->
        <section class="card timeline-card">
          <div class="timeline-head">
            <div>
              <h2>Your day</h2>
              <p>${timeline.length} blocks planned • ${unplanned.length} waiting in To Plan</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="pill-btn" data-open="schedule">${Icons.get("calendar", 13)} Full Schedule</button>
              <button class="pill-btn brand" id="btn-timeline-plan">${Icons.get("sparkle", 13)} Plan my day</button>
            </div>
          </div>

          ${unplanned.length ? `
            <div class="unplanned-strip">
              <span class="unplanned-label">To plan</span>
              ${unplanned.map(t => `
                <button class="unplanned-pill" data-plan-one="${t.id}" title="Click to schedule into next free slot">
                  <span class="unplanned-dot" style="background:${t.color || "#e11d62"};"></span>
                  ${t.text}
                </button>
              `).join("")}
            </div>
          ` : `
            <div class="unplanned-strip" style="justify-content:space-between;">
              <span style="font-size:12px;font-weight:700;color:var(--kpi-finance-accent);">✓ All tasks placed into your timeline!</span>
              <button class="section-link" id="btn-unplan-demo" style="font-size:11.5px;">Reset demo tasks</button>
            </div>
          `}

          <div class="swimlane">
            <div class="swim-label"><strong>Morning</strong><span>08:00–12:00</span></div>
            <div class="swim-blocks">${renderSwimBlocks(morningItems)}</div>
          </div>
          <div class="swimlane">
            <div class="swim-label"><strong>Afternoon</strong><span>12:00–17:00</span></div>
            <div class="swim-blocks">${renderSwimBlocks(afternoonItems)}</div>
          </div>
          <div class="swimlane">
            <div class="swim-label"><strong>Evening</strong><span>17:00–22:00</span></div>
            <div class="swim-blocks">${renderSwimBlocks(eveningItems)}</div>
          </div>
        </section>

        <!-- TACTILE WELLNESS ROW (Contoh 1 Signature: Water Glass + Sleep Arc!) -->
        <section class="wellness-row">
          <div class="card">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <div style="display:flex;align-items:center;gap:8px;">
                <span style="width:30px;height:30px;border-radius:10px;background:var(--sky-100);color:var(--kpi-water-accent);display:grid;place-items:center;">${Icons.get("droplet", 16)}</span>
                <strong style="font-size:15px;">Food & water</strong>
              </div>
              <span class="ws-tag" style="margin:0;background:var(--sky-100);color:var(--kpi-water-accent);">
                ${state.water.glasses >= state.water.goal ? "Goal hit! ✨" : "Getting there"}
              </span>
            </div>

            <div class="water-widget-body">
              <div class="glass-vessel" id="water-glass-tap" title="Tap glass to add +1">
                <div class="glass-liquid" style="height:${waterPct}%;"></div>
                <div class="glass-shine"></div>
              </div>
              <div class="water-readout">
                <div class="mono-big">${state.water.glasses} <span style="font-size:13px;font-weight:600;color:var(--text-muted);">of ${state.water.goal} glasses</span></div>
                <div style="font-size:12px;color:var(--text-secondary);margin-top:3px;">${waterLiters} of ${goalLiters} L daily goal</div>
                <div class="water-actions">
                  <button class="pill-btn brand" id="btn-w-glass">+ glass</button>
                  <button class="pill-btn" id="btn-w-bottle">+ 0.5L</button>
                  <button class="pill-btn" id="btn-w-undo">Undo</button>
                </div>
              </div>
            </div>
          </div>

          <div class="card">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <div style="display:flex;align-items:center;gap:8px;">
                <span style="width:30px;height:30px;border-radius:10px;background:var(--violet-100);color:var(--kpi-study-accent);display:grid;place-items:center;">${Icons.get("moon", 16)}</span>
                <strong style="font-size:15px;">Sleep</strong>
              </div>
              <span id="sleep-time-span" style="font-size:11.5px;color:var(--text-muted);font-variant-numeric:tabular-nums;">${state.sleep.bedTime} → ${wakeTimeLive}</span>
            </div>

            <div class="sleep-arc-wrap">
              ${buildSleepArcSvg(state.sleep.hours)}
              <div class="sleep-arc-readout">
                <strong id="sleep-hours-val">${sleepLabel}</strong>
                <span id="sleep-qual-val">${getSleepQuality(state.sleep.hours)}</span>
              </div>
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:4px;">
              ${state.sleep.checks.map(ch => `
                <button class="pill-btn ${ch.done ? "active-chip" : ""}" data-sleep-chk="${ch.id}" style="font-size:11px;padding:6px 10px;">
                  ${ch.done ? "✓" : "○"} ${ch.text}
                </button>
              `).join("")}
            </div>
          </div>
        </section>

        <!-- WORKSPACES + RECENT NOTES BENTO -->
        <section class="bento-2col">
          <div>
            <div class="section-row" style="margin-top:4px;">
              <h2>My Workspaces</h2>
              <button class="section-link" data-open="search">Explore all</button>
            </div>
            <div class="workspace-grid">
              ${boards.map(b => `
                <button class="ws-card" data-open="${b.id}">
                  <div class="ws-cover" style="background:${b.bg};">
                    <div class="ws-cover-icon" style="color:${b.color};">${Icons.get(b.ic, 17, 2.2)}</div>
                    <span style="font-size:10px;font-weight:800;color:${b.color};background:rgba(255,255,255,0.78);align-self:flex-end;padding:2px 8px;border-radius:999px;">Open ›</span>
                  </div>
                  <span class="ws-tag">${b.tag}</span>
                  <h3>${b.title}</h3>
                  <p>${b.sub}</p>
                </button>
              `).join("")}
            </div>
          </div>

          <div>
            <div class="section-row" style="margin-top:4px;">
              <h2>Recent Notes</h2>
              <button class="section-link" id="btn-new-note-link">+ New Note</button>
            </div>
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${state.notes.map(n => {
                const doneCount = n.checklist.filter(i => i.done).length;
                return `
                  <button class="card" data-note-id="${n.id}" style="text-align:left;display:flex;align-items:center;gap:12px;padding:13px 15px;">
                    <div style="width:40px;height:40px;border-radius:13px;background:var(--rose-100);color:var(--rose-600);display:grid;place-items:center;flex-shrink:0;">
                      ${Icons.get("file", 18)}
                    </div>
                    <div style="flex:1;min-width:0;">
                      <div style="display:flex;align-items:center;gap:6px;margin-bottom:2px;">
                        <strong style="font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${n.title}</strong>
                        <span class="ws-tag" style="margin:0;">${n.tag}</span>
                      </div>
                      <p style="font-size:11.5px;color:var(--text-secondary);">${doneCount}/${n.checklist.length} done • ${n.updated}</p>
                    </div>
                    <span style="color:var(--text-muted);">${Icons.get("arrowRight", 15)}</span>
                  </button>
                `;
              }).join("")}
            </div>
          </div>
        </section>

        <!-- 2027 LIFE OS HUB & COMING UP (Additive Notion + Video 1 & 2 Shortcuts) -->
        <section style="margin-top:18px;">
          <div class="section-row">
            <h2>2027 Life OS — Pusat Kendali Aktivitas</h2>
            <button class="section-link" id="btn-home-colors">🎨 Colors & Sounds</button>
          </div>
          <div class="life-os-grid">
            ${[
              { id: "notebook", title: "Agenda Notebook", sub: "Spiral hourly 06:00–21:00 & Top 3", ic: "book" },
              { id: "month", title: "Week / Month / Year", sub: "Kalender 2027 & peta 12 bulan", ic: "calendar" },
              { id: "vision", title: "Vision Board", sub: "Foto, wallpaper HP & 8 my folders", ic: "image" },
              { id: "checkin", title: "Daily Check-in", sub: `Mode: ${state.checkin?.mode === "bad" ? "Bad Mood (9)" : state.checkin?.mode === "free" ? "Free (12)" : "Good Mood (14)"}`, ic: "compass" },
              { id: "goals", title: "Goals & Roadmap", sub: `${(state.goals2027?.roadmap || []).filter(r => r.done).length}/12 bln • Kuartal & Ritme`, ic: "target" },
              { id: "career", title: "Academic & Career", sub: "Sem VI (17 SKS) • PM/AI & Portfolio", ic: "briefcase" },
              { id: "wishlist", title: "Wishlist & Budget+", sub: "Rp1,5jt • Savings Jar • No-Spend", ic: "gift" },
              { id: "review", title: "Review & Letters", sub: "Scorecard 1–5 & Surat Masa Depan", ic: "feather" },
              { id: "lifestyle", title: "Self-Care & Life", sub: "Yoga • Travel • Books • Home • Garden", ic: "leaf" }
            ].map(item => `
              <button class="card life-os-card" data-open="${item.id}">
                <span class="life-os-ic">${Icons.get(item.ic, 18)}</span>
                <div style="min-width:0;">
                  <strong>${item.title}</strong>
                  <span>${item.sub}</span>
                </div>
              </button>
            `).join("")}
          </div>

          ${(state.deadlines || []).filter(d => !d.done).length ? `
            <div class="card" style="margin-top:12px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <strong style="font-size:14px;">Coming Up — Deadlines 2027</strong>
                <button class="section-link" data-open="checkin">Lihat semua</button>
              </div>
              <div style="display:flex;flex-direction:column;gap:7px;">
                ${state.deadlines.filter(d => !d.done).slice(0, 3).map(d => `
                  <button class="coming-row" data-open="checkin">
                    <span class="prio-badge prio-${d.priority.toLowerCase()}">${d.priority}</span>
                    <span style="flex:1;text-align:left;font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${d.title}</span>
                    <span class="ws-tag" style="margin:0;">${d.area}</span>
                    <span style="font-size:11px;color:var(--text-muted);font-weight:600;">${d.deadline}</span>
                  </button>
                `).join("")}
              </div>
            </div>
          ` : ""}
        </section>
      </div>
    `,
    bind(el, app) {
      el.querySelector("#btn-home-theme")?.addEventListener("click", () => {
        app.toggleTheme();
        app.render(true);
      });
      el.querySelector("#btn-home-ai")?.addEventListener("click", () => app.toggleAssistant(true));
      el.querySelector("#btn-home-colors")?.addEventListener("click", () => window.Notesy.Themes?.openColorsModal(app));
      el.querySelector("#hero-ring-jump")?.addEventListener("click", () => app.navigate("schedule"));
      el.querySelector("#btn-new-note-link")?.addEventListener("click", () => app.navigate("editor", { noteId: "new" }));

      // Quick Capture Task
      el.querySelector("#hero-quick-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const inp = el.querySelector("#hero-quick-input");
        const val = inp.value.trim();
        if (!val) return;
        const colors = ["#e11d62", "#6366f1", "#10b981", "#f59e0b", "#8b5cf6"];
        Store.update(s => {
          s.tasks.unshift({
            id: "t" + Date.now(),
            text: val,
            category: "Quick",
            duration: 1,
            done: false,
            plannedHour: null,
            color: colors[s.tasks.length % colors.length]
          });
        });
        inp.value = "";
        app.toast("Added to To Plan — tap Plan my day!");
        app.render(true);
      });

      // Auto-Plan My Day
      const runPlan = () => {
        const count = Store.planMyDay();
        if (count > 0) app.toast(`✨ Auto-planned ${count} task${count > 1 ? "s" : ""} into free gaps!`);
        else app.toast("All pending tasks are already on your timeline!");
        app.render(true);
      };
      el.querySelector("#btn-hero-plan")?.addEventListener("click", runPlan);
      el.querySelector("#btn-timeline-plan")?.addEventListener("click", runPlan);

      // Click single unplanned pill to slot it
      el.querySelectorAll("[data-plan-one]").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.planOne;
          Store.update(s => {
            const occupied = new Set(Store.getTimelineItems().map(i => Math.floor(i.startHour)));
            const task = s.tasks.find(t => t.id === id);
            if (!task) return;
            for (let h = s.preferences.planStart || 8; h <= (s.preferences.planEnd || 21); h++) {
              if (!occupied.has(h)) { task.plannedHour = h; break; }
            }
          });
          app.toast("Scheduled into your next free gap!");
          app.render(true);
        });
      });

      // Reset unplanned demo pills
      el.querySelector("#btn-unplan-demo")?.addEventListener("click", () => {
        Store.update(s => {
          s.tasks.forEach((t, idx) => { if (idx < 3) { t.done = false; t.plannedHour = null; } });
        });
        app.toast("Moved 3 tasks back to To Plan");
        app.render(true);
      });

      // Click timeline block (course or task) to toggle done
      el.querySelectorAll("[data-block-id]").forEach(blk => {
        blk.addEventListener("click", () => {
          Store.update(s => {
            if (blk.dataset.blockKind === "course") {
              const c = s.courses.find(x => x.id === blk.dataset.blockId);
              if (c) c.done = !c.done;
            } else {
              const t = s.tasks.find(x => x.id === blk.dataset.blockId);
              if (t) t.done = !t.done;
            }
          });
          app.render(true);
        });
      });

      // Water Interactions (KPI + Vessel + Buttons)
      const addWater = (delta) => {
        Store.update(s => {
          s.water.glasses = Math.max(0, Math.min(s.water.goal + 4, s.water.glasses + delta));
          if (s.water.glasses >= s.water.goal) {
            const wh = s.habits.find(h => h.id === "h1");
            if (wh) wh.days[6] = 1;
          }
        });
        app.render(true);
      };
      el.querySelector("#kpi-water-tap")?.addEventListener("click", () => { addWater(1); app.toast("💧 +1 glass logged!"); });
      el.querySelector("#water-glass-tap")?.addEventListener("click", () => { addWater(1); app.toast("💧 +1 glass logged!"); });
      el.querySelector("#btn-w-glass")?.addEventListener("click", () => addWater(1));
      el.querySelector("#btn-w-bottle")?.addEventListener("click", () => { addWater(2); app.toast("💧 +0.5L bottle logged!"); });
      el.querySelector("#btn-w-undo")?.addEventListener("click", () => addWater(-1));

      // Interactive Draggable Sleep Arc Dial (drag knob or tap anywhere on arc!)
      const arcSvg = el.querySelector("#sleep-arc-svg");
      if (arcSvg) {
        let dragging = false;
        let latestHours = Store.get().sleep.hours;
        const fillPath = el.querySelector("#sleep-arc-fill");
        const knobGroup = el.querySelector("#sleep-arc-knob");
        const hoursEl = el.querySelector("#sleep-hours-val");
        const qualEl = el.querySelector("#sleep-qual-val");
        const timeSpanEl = el.querySelector("#sleep-time-span");
        const halfCirc = Math.PI * SLEEP_R;

        const updateFromPointer = (clientX, clientY) => {
          const rect = arcSvg.getBoundingClientRect();
          const svgX = ((clientX - rect.left) / rect.width) * 220;
          const svgY = ((clientY - rect.top) / rect.height) * 128;
          const dx = svgX - SLEEP_CX;
          const dy = SLEEP_CY - svgY;
          let angle = Math.atan2(dy, dx);
          if (dy < 0) angle = dx < 0 ? Math.PI : 0;
          const pct = Math.max(0, Math.min(1, 1 - angle / Math.PI));
          const raw = SLEEP_MIN + pct * (SLEEP_MAX - SLEEP_MIN);
          const snapped = Math.max(SLEEP_MIN, Math.min(SLEEP_MAX, Math.round(raw * 4) / 4));
          latestHours = snapped;

          const snapPct = (snapped - SLEEP_MIN) / (SLEEP_MAX - SLEEP_MIN);
          const snapAngle = Math.PI * (1 - snapPct);
          const kx = SLEEP_CX + SLEEP_R * Math.cos(snapAngle);
          const ky = SLEEP_CY - SLEEP_R * Math.sin(snapAngle);

          if (fillPath) fillPath.setAttribute("stroke-dasharray", `${(snapPct * halfCirc).toFixed(1)} ${halfCirc.toFixed(1)}`);
          if (knobGroup) {
            knobGroup.querySelectorAll("circle").forEach(c => {
              c.setAttribute("cx", kx.toFixed(1));
              c.setAttribute("cy", ky.toFixed(1));
            });
          }
          if (hoursEl) hoursEl.textContent = formatSleepHours(snapped);
          if (qualEl) qualEl.textContent = getSleepQuality(snapped);
          if (timeSpanEl) timeSpanEl.textContent = `${Store.get().sleep.bedTime} → ${calcWakeTime(Store.get().sleep.bedTime, snapped)}`;
          arcSvg.setAttribute("aria-valuenow", String(snapped));
        };

        arcSvg.addEventListener("pointerdown", (e) => {
          dragging = true;
          arcSvg.classList.add("dragging");
          try { arcSvg.setPointerCapture(e.pointerId); } catch (_) {}
          updateFromPointer(e.clientX, e.clientY);
        });
        arcSvg.addEventListener("pointermove", (e) => {
          if (!dragging) return;
          updateFromPointer(e.clientX, e.clientY);
        });
        const endDrag = () => {
          if (!dragging) return;
          dragging = false;
          arcSvg.classList.remove("dragging");
          Store.update(s => {
            s.sleep.hours = latestHours;
            s.sleep.wakeTime = calcWakeTime(s.sleep.bedTime, latestHours);
          });
        };
        arcSvg.addEventListener("pointerup", endDrag);
        arcSvg.addEventListener("pointercancel", endDrag);
      }
      el.querySelectorAll("[data-sleep-chk]").forEach(btn => {
        btn.addEventListener("click", () => {
          Store.update(s => {
            const item = s.sleep.checks.find(c => c.id === btn.dataset.sleepChk);
            if (item) item.done = !item.done;
          });
          app.render(true);
        });
      });

      // Notifications modal
      el.querySelector("#btn-home-notif")?.addEventListener("click", () => {
        app.openModal(`
          <h3 style="font-size:18px;font-weight:800;margin-bottom:12px;">Notifications</h3>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <div class="card" style="padding:12px;box-shadow:none;">
              <strong style="font-size:13px;color:var(--rose-500);">Class Reminder • 11:00 AM</strong>
              <p style="font-size:12px;color:var(--text-secondary);margin-top:2px;">Logika starts in Room A-102 soon.</p>
            </div>
            <div class="card" style="padding:12px;box-shadow:none;">
              <strong style="font-size:13px;color:var(--emerald-600);">Midterm Countdown — ${state.study.examDaysLeft} Days</strong>
              <p style="font-size:12px;color:var(--text-secondary);margin-top:2px;">Review 3 Kalkulus flashcards in Student Hub today.</p>
            </div>
            <div class="card" style="padding:12px;box-shadow:none;">
              <strong style="font-size:13px;">Daily Check-in • 2027 Life OS</strong>
              <p style="font-size:12px;color:var(--text-secondary);margin-top:2px;">${(state.deadlines || []).filter(d => !d.done).length} deadline aktif menunggu di Task Tracker 2027.</p>
            </div>
          </div>
        `);
      });

      el.querySelectorAll("[data-open]").forEach(card => {
        card.addEventListener("click", () => app.navigate(card.dataset.open));
      });
      el.querySelectorAll("[data-note-id]").forEach(card => {
        card.addEventListener("click", () => app.navigate("editor", { noteId: card.dataset.noteId }));
      });
    }
  };
};

window.Notesy.Screens.search = (params = {}) => {
  const { Icons, Store } = window.Notesy;
  const state = Store.get();
  const query = (params.query || "").trim().toLowerCase();

  const templates = [
    { id: "study", name: "Student Hub", desc: "3D Flip Flashcards, exam countdown & grade calculator", ic: "gradCap", col: "#7c3aed", bg: "var(--violet-100)" },
    { id: "schedule", name: "Schedule & Focus", desc: "Auto-planned timeline, courses & Pomodoro focus timer", ic: "calendar", col: "#4f46e5", bg: "var(--indigo-100)" },
    { id: "habits", name: "Habits & Wellness", desc: "Water glass, sleep arc, slide workout, medals & 7-day streaks", ic: "flame", col: "#d97706", bg: "var(--amber-100)" },
    { id: "journaling", name: "Journaling", desc: "Daily gratitude, mood tracker & reflection calendar", ic: "book", col: "#e11d62", bg: "var(--rose-100)" },
    { id: "finance", name: "Financial Records", desc: "Income, expenses & Mandiri/BCA/BSI split", ic: "wallet", col: "#059669", bg: "var(--emerald-100)" },
    { id: "checkin", name: "Daily Check-in & Deadlines", desc: "3 Mood modes (Good/Bad/Free), Task Tracker 2027 & Close Your Day", ic: "compass", col: "#b51f35", bg: "var(--rose-100)" },
    { id: "goals", name: "Goals, Roadmap & Vision 2027", desc: "Annual roadmap Jan–Des, quarterly map, weekly rhythm & Vision Board", ic: "target", col: "#9c3a45", bg: "var(--amber-100)" },
    { id: "career", name: "Academic & Career Hub", desc: "Semester VI (17 SKS), KP, Daily Learning Tracker, PM/AI Roadmap & Portfolio", ic: "briefcase", col: "#575478", bg: "var(--indigo-100)" },
    { id: "wishlist", name: "Wishlist & Budget 2027", desc: "Wishlist barang/pengalaman, pos Rp1,5jt, Savings Jar, No-Spend & Bills", ic: "gift", col: "#4b7d6a", bg: "var(--emerald-100)" },
    { id: "review", name: "Review & Letters", desc: "Weekly scorecard 1–5, Monthly Wrap & Sealed Letters to Future Self", ic: "feather", col: "#a54962", bg: "var(--violet-100)" },
    { id: "lifestyle", name: "Self-Care & Life Spaces", desc: "Daily Battery, Self-Care Jar, Yoga, Athlete, Travel, Books, Home & Garden", ic: "leaf", col: "#6b7e9e", bg: "var(--sky-100)" }
  ];

  const matchedTemplates = query
    ? templates.filter(t => (t.name + " " + t.desc).toLowerCase().includes(query))
    : templates;

  const matchedNotes = state.notes.filter(n =>
    !query || (n.title + " " + n.body + " " + n.tag).toLowerCase().includes(query)
  );

  const matchedTasks = query
    ? state.tasks.filter(t => t.text.toLowerCase().includes(query))
    : [];

  return {
    activeTab: "search",
    html: `
      <div class="screen">
        <div class="sub-header">
          <button class="icon-btn" id="btn-s-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
          <div class="sub-header-titles">
            <h1>Explore & Search</h1>
            <p>Find workspaces, flashcards, notes, or tasks</p>
          </div>
        </div>

        <div class="field-input-wrap" style="margin-bottom:14px;background:var(--bg-card);">
          <span style="color:var(--rose-500);display:grid;place-items:center;">${Icons.get("search", 17)}</span>
          <input id="search-input" type="text" value="${params.query || ""}" placeholder="Try 'Student', 'Kalkulus', 'Water', 'Budget'..." />
          ${query ? `<button id="btn-clear-q" style="font-size:11px;font-weight:700;color:var(--rose-500);">Clear</button>` : ""}
        </div>

        <div class="chip-scroll" style="margin-bottom:16px;">
          ${["Student", "Schedule", "Habits", "Finance", "Journaling", "Kalkulus"].map(tag => `
            <button class="chip" data-quick="${tag}">${tag}</button>
          `).join("")}
        </div>

        ${matchedTemplates.length ? `
          <div class="section-row" style="margin-top:4px;"><h2>Workspaces & Tools</h2></div>
          <div class="workspace-grid" style="margin-bottom:16px;">
            ${matchedTemplates.map(tp => `
              <button class="card" data-open="${tp.id}" style="display:flex;align-items:center;gap:13px;padding:14px;text-align:left;">
                <div style="width:44px;height:44px;border-radius:14px;background:${tp.bg};color:${tp.col};display:grid;place-items:center;flex-shrink:0;">
                  ${Icons.get(tp.ic, 20)}
                </div>
                <div style="flex:1;min-width:0;">
                  <strong style="font-size:14px;display:block;">${tp.name}</strong>
                  <span style="font-size:11.5px;color:var(--text-secondary);">${tp.desc}</span>
                </div>
              </button>
            `).join("")}
          </div>
        ` : ""}

        ${matchedNotes.length ? `
          <div class="section-row"><h2>Saved Notes (${matchedNotes.length})</h2></div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${matchedNotes.map(n => `
              <button class="card" data-note="${n.id}" style="padding:13px 15px;text-align:left;">
                <strong style="font-size:14px;display:block;margin-bottom:2px;">${n.title}</strong>
                <span style="font-size:12px;color:var(--text-secondary);">${n.body.slice(0, 82)}...</span>
              </button>
            `).join("")}
          </div>
        ` : ""}

        ${matchedTasks.length ? `
          <div class="section-row"><h2>Matching Tasks</h2></div>
          <div class="card">
            ${matchedTasks.map(t => `<div style="font-size:13px;font-weight:600;padding:5px 0;">• ${t.text}</div>`).join("")}
          </div>
        ` : ""}
      </div>
    `,
    bind(el, app) {
      el.querySelector("#btn-s-back").addEventListener("click", () => app.navigate("home"));
      const inp = el.querySelector("#search-input");
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
      let timer;
      inp.addEventListener("input", () => {
        clearTimeout(timer);
        timer = setTimeout(() => app.navigate("search", { query: inp.value }, true), 140);
      });
      el.querySelector("#btn-clear-q")?.addEventListener("click", () => app.navigate("search", { query: "" }, true));
      el.querySelectorAll("[data-quick]").forEach(ch => {
        ch.addEventListener("click", () => app.navigate("search", { query: ch.dataset.quick }, true));
      });
      el.querySelectorAll("[data-open]").forEach(btn => {
        btn.addEventListener("click", () => app.navigate(btn.dataset.open));
      });
      el.querySelectorAll("[data-note]").forEach(btn => {
        btn.addEventListener("click", () => app.navigate("editor", { noteId: btn.dataset.note }));
      });
    }
  };
};
