/* 2027 Life OS Core Screens (Notion 2027 Life Dashboard + Video 1 + Video 2)
   1. Daily Check-in (3 Mood Modes, Energy/Mood, Top 3, Deadlines/Task Tracker 2027, Stickers & Close Day)
   2. Goals, 2027 Annual Roadmap & Vision Board
   3. Academic Semester VI, Daily Learning Tracker, PM/AI Roadmap & Projects Portfolio */
window.Notesy = window.Notesy || {};
window.Notesy.Screens = window.Notesy.Screens || {};

(function () {
  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* =========================================================================
     1. DAILY CHECK-IN & TASK TRACKER 2027
     ========================================================================= */
  window.Notesy.Screens.checkin = () => {
    const { Icons, Store } = window.Notesy;
    const state = Store.get();
    const ci = state.checkin;
    const mode = ci.mode || "good";
    const planList = ci.plans[mode] || [];
    const planDone = planList.filter(i => i.done).length;
    const planPct = planList.length ? Math.round((planDone / planList.length) * 100) : 0;

    const modeMeta = {
      good: { title: "Good Mood — Magang", badge: "14 Time Blocks", desc: "Energi stabil: jalankan ritme penuh 05.45–21.30 + 1 prioritas belajar.", emoji: "☀️" },
      bad: { title: "Bad Mood / Low Energy", badge: "9 Core Survival", desc: "Energi rendah: cukup selesaikan 9 hal esensial tanpa rasa bersalah.", emoji: "🌧️" },
      free: { title: "Free Condition — Tanpa Magang", badge: "12 Deep Work Blocks", desc: "Hari bebas: olahraga pagi, deep work Semester VI, AI PM & portfolio.", emoji: "🌿" }
    };
    const activeMeta = modeMeta[mode];

    const allStickers = ["✨", "🌷", "💧", "📚", "🔥", "🧘‍♀️", "🍓", "💻", "🌙", "🏅", "☕", "🎯"];
    const deadlines = state.deadlines || [];
    const dlAreaFilter = ci.dlAreaFilter || "Semua";
    const visibleDeadlines = dlAreaFilter === "Semua" ? deadlines : deadlines.filter(d => d.area === dlAreaFilter);
    const activeDeadlines = deadlines.filter(d => !d.done);
    const closedDone = (ci.closingChecklist || []).filter(c => c.done).length;

    return {
      activeTab: "checkin",
      html: `
        <div class="screen">
          <div class="sub-header">
            <button class="icon-btn" id="ci-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
            <div class="sub-header-titles">
              <h1>Daily Check-in & Deadlines</h1>
              <p>Pilih mode harimu (Good / Bad / Free) • Task Tracker 2027 • Close Your Day</p>
            </div>
            <button class="pill-btn brand" id="ci-add-dl">${Icons.get("plus", 14, 2.4)} Deadline</button>
          </div>

          <!-- 3 Mutually Exclusive Daily Modes (Notion Daily Check-in) -->
          <div class="mode-switch-grid">
            ${["good", "bad", "free"].map(m => {
              const info = modeMeta[m];
              const list = ci.plans[m] || [];
              const done = list.filter(x => x.done).length;
              return `
                <button class="mode-card ${mode === m ? "active" : ""}" data-ci-mode="${m}">
                  <div class="mode-card-top">
                    <span class="mode-emoji">${info.emoji}</span>
                    <span class="ws-tag" style="margin:0;">${done}/${list.length}</span>
                  </div>
                  <strong>${info.title}</strong>
                  <span>${info.badge}</span>
                </button>
              `;
            }).join("")}
          </div>

          <!-- Daily Setup: Focus + Energy/Mood + Top 3 Priorities -->
          <div class="bento-2col" style="margin-bottom:16px;">
            <div class="card">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
                <div>
                  <strong style="font-size:15px;">${activeMeta.emoji} ${activeMeta.title}</strong>
                  <p style="font-size:12px;color:var(--text-secondary);margin-top:2px;">${activeMeta.desc}</p>
                </div>
                <span class="ws-tag" style="margin:0;font-size:11.5px;">${planPct}% (${planDone}/${planList.length})</span>
              </div>
              <div class="bar-track" style="height:9px;margin-bottom:14px;">
                <div class="bar-fill" style="width:${planPct}%;background:var(--grad-brand);"></div>
              </div>

              <div class="ci-checklist">
                ${planList.map(item => `
                  <div class="ci-row ${item.done ? "is-done" : ""}" data-ci-item="${item.id}">
                    <span class="check-box ${item.done ? "checked" : ""}">${Icons.get("check", 12, 2.8)}</span>
                    <span class="ci-time">${esc(item.time)}</span>
                    <span class="ci-text">${esc(item.text)}</span>
                  </div>
                `).join("")}
              </div>

              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:12px;flex-wrap:wrap;">
                <button class="pill-btn brand" id="ci-add-plan-item" style="font-size:11.5px;">${Icons.get("plus", 13)} Tambah Aktivitas</button>
                <button class="pill-btn" id="ci-reset-mode" style="font-size:11.5px;">${Icons.get("refresh", 13)} Reset checklist hari ini</button>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:14px;">
              <!-- Daily Setup & Energy/Mood -->
              <div class="card">
                <strong style="font-size:15px;display:block;margin-bottom:10px;">Daily Setup & Top 3 Priorities</strong>
                <div class="field-group" style="margin-bottom:10px;">
                  <label class="field-label">Fokus Utama Hari Ini</label>
                  <div class="field-input-wrap" style="height:40px;">
                    <input id="ci-focus-inp" value="${esc(ci.dayFocus)}" placeholder="1 hal paling penting hari ini..." />
                  </div>
                </div>

                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;">
                  <div class="grade-slider-row">
                    <div><span>Energi Pagi</span><strong id="ci-energy-val">${ci.energy}/5</strong></div>
                    <input type="range" id="ci-energy-sl" min="1" max="5" value="${ci.energy}" />
                  </div>
                  <div class="grade-slider-row">
                    <div><span>Mood</span><strong id="ci-mood-val">${ci.moodScore}/5</strong></div>
                    <input type="range" id="ci-mood-sl" min="1" max="5" value="${ci.moodScore}" />
                  </div>
                </div>

                <div style="display:flex;flex-direction:column;gap:7px;">
                  ${(ci.topPriorities || []).map(tp => `
                    <div class="ci-row ${tp.done ? "is-done" : ""}" data-tp-toggle="${tp.id}">
                      <span class="check-box ${tp.done ? "checked" : ""}">${Icons.get("check", 12, 2.8)}</span>
                      <span class="ws-tag" style="margin:0;">${esc(tp.level)}</span>
                      <span class="ci-text">${esc(tp.text)}</span>
                    </div>
                  `).join("")}
                </div>
              </div>

              <!-- Stickers of the Day (Video 1) -->
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <strong style="font-size:14.5px;">Stickers of the Day</strong>
                  <span style="font-size:11px;color:var(--text-muted);">${(ci.stickers || []).length} dipilih</span>
                </div>
                <div class="sticker-grid">
                  ${allStickers.map(st => {
                    const active = (ci.stickers || []).includes(st);
                    return `<button type="button" class="sticker-btn ${active ? "active" : ""}" data-sticker="${st}">${st}</button>`;
                  }).join("")}
                </div>
              </div>

              <!-- Close Your Day (Video 1 + Notion Checklist Penutup Hari) -->
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                  <strong style="font-size:14.5px;">Close Your Day</strong>
                  <span class="ws-tag" style="margin:0;">${closedDone}/${(ci.closingChecklist || []).length} siap</span>
                </div>
                <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px;">
                  ${(ci.closingChecklist || []).map(c => `
                    <div class="ci-row ${c.done ? "is-done" : ""}" data-close-chk="${c.id}">
                      <span class="check-box ${c.done ? "checked" : ""}">${Icons.get("check", 12, 2.8)}</span>
                      <span class="ci-text">${esc(c.text)}</span>
                    </div>
                  `).join("")}
                </div>

                <div style="display:grid;gap:8px;margin-bottom:10px;">
                  <input class="mini-input" id="cd-best" value="${esc(ci.closeDay.bestMoment)}" placeholder="Best moment hari ini..." />
                  <input class="mini-input" id="cd-learn" value="${esc(ci.closeDay.learned)}" placeholder="Hal yang kupelajari hari ini..." />
                  <input class="mini-input" id="cd-tom" value="${esc(ci.closeDay.tomorrowWill)}" placeholder="Besok aku akan..." />
                </div>
                <button class="btn-primary" id="btn-close-day" style="height:42px;font-size:13px;">
                  ${ci.closeDay.closed ? "✨ Hari Sudah Ditutup — Buka Lagi" : "🌙 Close My Day"}
                </button>
              </div>
            </div>
          </div>

          <!-- Coming Up & Task Tracker 2027 (Notion Task Tracker + Video 1 Reminders) -->
          <div class="section-row">
            <h2>Coming Up — Task Tracker 2027 (${activeDeadlines.length} aktif)</h2>
            <button class="section-link" id="ci-add-dl-inline">+ Tambah tugas / deadline</button>
          </div>
          <div class="chip-scroll" style="margin-bottom:10px;">
            ${["Semua", "Kuliah", "Proyek", "Administrasi", "Personal"].map(a => `
              <button class="chip ${dlAreaFilter === a ? "active" : ""}" data-dl-filter="${a}">${a}</button>
            `).join("")}
          </div>
          <div class="card">
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${visibleDeadlines.length ? visibleDeadlines.map(dl => `
                <div class="dl-row ${dl.done ? "is-done" : ""}">
                  <button type="button" class="check-box ${dl.done ? "checked" : ""}" data-dl-toggle="${dl.id}">${Icons.get("check", 12, 2.8)}</button>
                  <div style="flex:1;min-width:0;">
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                      <strong style="font-size:13.5px;${dl.done ? "text-decoration:line-through;opacity:0.65;" : ""}">${esc(dl.title)}</strong>
                      <span class="prio-badge prio-${dl.priority.toLowerCase()}">${esc(dl.priority)}</span>
                      <span class="ws-tag" style="margin:0;">${esc(dl.area)}</span>
                    </div>
                    <p style="font-size:12px;color:var(--text-secondary);margin-top:2px;">Next action: ${esc(dl.nextAction || "-")}</p>
                    <div style="display:flex;align-items:center;gap:10px;margin-top:6px;">
                      <div class="bar-track" style="height:6px;flex:1;margin:0;"><div class="bar-fill" style="width:${dl.done ? 100 : dl.progress}%;background:var(--rose-600);"></div></div>
                      <span style="font-size:11px;font-weight:700;color:var(--text-muted);">${dl.done ? 100 : dl.progress}%</span>
                      <button type="button" class="pill-btn" data-dl-step="${dl.id}" style="padding:3px 9px;font-size:10.5px;">+25%</button>
                    </div>
                  </div>
                  <div style="text-align:right;flex-shrink:0;">
                    <span class="time-badge">${esc(dl.deadline)}</span>
                    <button type="button" data-dl-del="${dl.id}" style="display:block;margin-left:auto;margin-top:6px;font-size:11px;color:var(--text-muted);">Hapus</button>
                  </div>
                </div>
              `).join("") : `<p style="font-size:12.5px;color:var(--text-secondary);text-align:center;padding:14px;">Belum ada deadline di area "${esc(dlAreaFilter)}".</p>`}
            </div>
          </div>
        </div>
      `,
      bind(el, app) {
        el.querySelector("#ci-back").addEventListener("click", () => app.navigate("home"));

        el.querySelectorAll("[data-ci-mode]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.checkin.mode = btn.dataset.ciMode; });
            app.toast(`Mode aktif: ${modeMeta[btn.dataset.ciMode].title}`);
            app.render(true);
          });
        });

        el.querySelectorAll("[data-ci-item]").forEach(row => {
          row.addEventListener("click", () => {
            Store.update(s => {
              const list = s.checkin.plans[s.checkin.mode] || [];
              const it = list.find(x => x.id === row.dataset.ciItem);
              if (it) it.done = !it.done;
            });
            app.render(true);
          });
        });

        el.querySelector("#ci-add-plan-item").addEventListener("click", () => {
          app.openModal(`
            <h3 style="font-size:17px;font-weight:700;margin-bottom:12px;">Tambah Aktivitas ke ${esc(activeMeta.title)}</h3>
            <form id="ci-add-form">
              <div class="field-group"><label class="field-label">Jam / Waktu</label><div class="field-input-wrap"><input id="ci-new-time" placeholder="e.g. 20.00–20.30" value="20.00" required /></div></div>
              <div class="field-group"><label class="field-label">Aktivitas</label><div class="field-input-wrap"><input id="ci-new-text" placeholder="e.g. Review flashcards 15 menit" required /></div></div>
              <button type="submit" class="btn-primary">Simpan Aktivitas</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#ci-add-form").addEventListener("submit", e => {
              e.preventDefault();
              Store.update(s => {
                const list = s.checkin.plans[s.checkin.mode] || [];
                list.push({
                  id: "ci" + Date.now(),
                  time: mEl.querySelector("#ci-new-time").value.trim() || "Fleksibel",
                  text: mEl.querySelector("#ci-new-text").value.trim(),
                  done: false
                });
              });
              app.closeModal();
              app.toast("✨ Aktivitas ditambahkan!");
              app.render(true);
            });
          });
        });

        el.querySelector("#ci-reset-mode").addEventListener("click", () => {
          Store.update(s => {
            (s.checkin.plans[s.checkin.mode] || []).forEach(x => { x.done = false; });
          });
          app.toast("Checklist hari ini di-reset!");
          app.render(true);
        });

        el.querySelector("#ci-focus-inp").addEventListener("input", (e) => {
          Store.update(s => { s.checkin.dayFocus = e.target.value; });
        });
        const enSl = el.querySelector("#ci-energy-sl");
        const enVal = el.querySelector("#ci-energy-val");
        enSl.addEventListener("input", (e) => { if (enVal) enVal.textContent = `${e.target.value}/5`; });
        enSl.addEventListener("change", (e) => {
          Store.update(s => { s.checkin.energy = Number(e.target.value); });
        });
        const moSl = el.querySelector("#ci-mood-sl");
        const moVal = el.querySelector("#ci-mood-val");
        moSl.addEventListener("input", (e) => { if (moVal) moVal.textContent = `${e.target.value}/5`; });
        moSl.addEventListener("change", (e) => {
          Store.update(s => { s.checkin.moodScore = Number(e.target.value); });
        });

        el.querySelectorAll("[data-dl-filter]").forEach(ch => {
          ch.addEventListener("click", () => {
            Store.update(s => { s.checkin.dlAreaFilter = ch.dataset.dlFilter; });
            app.render(true);
          });
        });

        el.querySelectorAll("[data-tp-toggle]").forEach(row => {
          row.addEventListener("click", () => {
            Store.update(s => {
              const tp = s.checkin.topPriorities.find(x => x.id === row.dataset.tpToggle);
              if (tp) tp.done = !tp.done;
            });
            app.render(true);
          });
        });

        el.querySelectorAll("[data-sticker]").forEach(btn => {
          btn.addEventListener("click", () => {
            const st = btn.dataset.sticker;
            Store.update(s => {
              const list = s.checkin.stickers || [];
              s.checkin.stickers = list.includes(st) ? list.filter(x => x !== st) : [...list, st];
            });
            app.render(true);
          });
        });

        el.querySelectorAll("[data-close-chk]").forEach(row => {
          row.addEventListener("click", () => {
            Store.update(s => {
              const it = s.checkin.closingChecklist.find(x => x.id === row.dataset.closeChk);
              if (it) it.done = !it.done;
            });
            app.render(true);
          });
        });

        el.querySelector("#cd-best").addEventListener("input", e => Store.update(s => { s.checkin.closeDay.bestMoment = e.target.value; }));
        el.querySelector("#cd-learn").addEventListener("input", e => Store.update(s => { s.checkin.closeDay.learned = e.target.value; }));
        el.querySelector("#cd-tom").addEventListener("input", e => Store.update(s => { s.checkin.closeDay.tomorrowWill = e.target.value; }));

        el.querySelector("#btn-close-day").addEventListener("click", () => {
          Store.update(s => { s.checkin.closeDay.closed = !s.checkin.closeDay.closed; });
          app.toast(Store.get().checkin.closeDay.closed ? "🌙 Good job today! Hari selesai dengan tenang." : "Hari dibuka kembali.");
          app.render(true);
        });

        el.querySelectorAll("[data-dl-toggle]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const dl = s.deadlines.find(x => x.id === btn.dataset.dlToggle);
              if (dl) {
                dl.done = !dl.done;
                if (dl.done) dl.progress = 100;
              }
            });
            app.render(true);
          });
        });

        el.querySelectorAll("[data-dl-step]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const dl = s.deadlines.find(x => x.id === btn.dataset.dlStep);
              if (dl) {
                dl.progress = Math.min(100, (dl.progress || 0) + 25);
                if (dl.progress >= 100) dl.done = true;
              }
            });
            app.render(true);
          });
        });

        el.querySelectorAll("[data-dl-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.deadlines = s.deadlines.filter(x => x.id !== btn.dataset.dlDel); });
            app.toast("Deadline dihapus");
            app.render(true);
          });
        });

        const openAddDeadline = () => {
          app.openModal(`
            <h3 style="font-size:18px;font-weight:700;margin-bottom:12px;">Tambah Task / Deadline 2027</h3>
            <form id="dl-form">
              <div class="field-group">
                <label class="field-label">Tugas / Deadline</label>
                <div class="field-input-wrap"><input id="dl-title" placeholder="e.g. Submit draft PRD AI Assistant" required /></div>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div class="field-group">
                  <label class="field-label">Area</label>
                  <div class="field-input-wrap">
                    <select id="dl-area" style="width:100%;border:none;background:transparent;font-weight:600;color:var(--text-primary);">
                      <option>Kuliah</option><option>Proyek</option><option>Administrasi</option><option>Personal</option>
                    </select>
                  </div>
                </div>
                <div class="field-group">
                  <label class="field-label">Prioritas</label>
                  <div class="field-input-wrap">
                    <select id="dl-prio" style="width:100%;border:none;background:transparent;font-weight:600;color:var(--text-primary);">
                      <option value="P1">P1 — Mendesak</option><option value="P2">P2 — Penting</option><option value="P3">P3 — Normal</option>
                    </select>
                  </div>
                </div>
              </div>
              <div class="field-group">
                <label class="field-label">Tanggal Deadline</label>
                <div class="field-input-wrap"><input id="dl-date" type="date" value="2027-01-25" required /></div>
              </div>
              <div class="field-group">
                <label class="field-label">Next Action</label>
                <div class="field-input-wrap"><input id="dl-next" placeholder="Langkah terkecil berikutnya..." /></div>
              </div>
              <button type="submit" class="btn-primary">Simpan ke Task Tracker</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#dl-form").addEventListener("submit", (e) => {
              e.preventDefault();
              const title = mEl.querySelector("#dl-title").value.trim();
              if (!title) return;
              Store.update(s => {
                s.deadlines.unshift({
                  id: "dl" + Date.now(),
                  title,
                  area: mEl.querySelector("#dl-area").value,
                  priority: mEl.querySelector("#dl-prio").value,
                  deadline: mEl.querySelector("#dl-date").value,
                  nextAction: mEl.querySelector("#dl-next").value.trim() || "Mulai 15 menit pertama",
                  progress: 0,
                  done: false
                });
              });
              app.closeModal();
              app.toast("Task Tracker 2027 diperbarui!");
              app.render(true);
            });
          });
        };

        el.querySelector("#ci-add-dl").addEventListener("click", openAddDeadline);
        el.querySelector("#ci-add-dl-inline").addEventListener("click", openAddDeadline);
      }
    };
  };

  /* =========================================================================
     2. GOALS, 2027 ANNUAL ROADMAP & VISION BOARD
     ========================================================================= */
  window.Notesy.Screens.goals = () => {
    const { Icons, Store } = window.Notesy;
    const state = Store.get();
    const g = state.goals2027;
    const tab = g.tab || "goals";
    const isDark = state.theme === "dark";

    const avgGoalPct = g.activeGoals.length
      ? Math.round(g.activeGoals.reduce((a, b) => a + (b.progress || 0), 0) / g.activeGoals.length)
      : 0;
    const rmDone = g.roadmap.filter(r => r.done).length;

    return {
      activeTab: "goals",
      html: `
        <div class="screen">
          <div class="sub-header">
            <button class="icon-btn" id="gl-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
            <div class="sub-header-titles">
              <h1>Goals, Roadmap & Vision 2027</h1>
              <p>Visi tahunan, peta kuartal, roadmap Jan–Des & Vision Board</p>
            </div>
            <button class="pill-btn brand" id="gl-add-btn">${Icons.get("plus", 14, 2.4)} ${tab === "vision" ? "Vision Card" : "Goal Baru"}</button>
          </div>

          <div class="day-hero" style="min-height:132px;padding:18px 22px;margin-bottom:16px;">
            ${Icons.heroLandscape(isDark)}
            <div class="hero-overlay"></div>
            <div class="hero-top">
              <div>
                <div class="hero-date-pill">${Icons.get("target", 12)} PUSAT KENDALI 2027 • AI PM & APPLIED AI</div>
                <h2 style="font-size:26px;font-weight:700;line-height:1.15;">Dream big, start small, act now.</h2>
                <p class="hero-sub">Progres rata-rata goal: ${avgGoalPct}% • Roadmap selesai: ${rmDone}/12 bulan</p>
              </div>
            </div>
          </div>

          <div class="seg-tabs cols-3">
            <button class="seg-tab ${tab === "goals" ? "active" : ""}" data-gtab="goals">Goals & Kuartal</button>
            <button class="seg-tab ${tab === "roadmap" ? "active" : ""}" data-gtab="roadmap">Roadmap 2027 (12 Bln)</button>
            <button class="seg-tab ${tab === "vision" ? "active" : ""}" data-gtab="vision">Vision Board (${g.visionBoard.length})</button>
          </div>

          ${tab === "goals" ? `
            <div class="bento-2col" style="margin-bottom:16px;">
              <div class="card">
                <strong style="font-size:15px;display:block;margin-bottom:8px;">01 · Visi & Identitas 2027</strong>
                <div class="field-group" style="margin-bottom:8px;">
                  <label class="field-label">Tema 1 Kalimat</label>
                  <textarea class="mini-textarea" id="gl-theme" rows="2">${esc(g.themeSentence)}</textarea>
                </div>
                <div class="field-group" style="margin-bottom:10px;">
                  <label class="field-label">Identitas Diri 2027</label>
                  <textarea class="mini-textarea" id="gl-identity" rows="2">${esc(g.identity)}</textarea>
                </div>
                <strong style="font-size:13px;display:block;margin-bottom:6px;">3 Hasil Utama 2027</strong>
                <div style="display:flex;flex-direction:column;gap:6px;">
                  ${g.topOutcomes.map(o => `
                    <div class="ci-row ${o.done ? "is-done" : ""}" data-to-id="${o.id}">
                      <span class="check-box ${o.done ? "checked" : ""}">${Icons.get("check", 12, 2.8)}</span>
                      <span class="ci-text">${esc(o.text)}</span>
                    </div>
                  `).join("")}
                </div>
              </div>

              <div class="card">
                <strong style="font-size:15px;display:block;margin-bottom:10px;">02 · Peta Target per Kuartal</strong>
                <div style="display:flex;flex-direction:column;gap:10px;">
                  ${g.quarters.map(q => `
                    <div class="quarter-card ${q.done ? "is-done" : ""}" data-q-id="${q.id}">
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                        <strong style="font-size:13px;color:var(--rose-600);">${esc(q.label)}</strong>
                        <span class="check-box ${q.done ? "checked" : ""}">${Icons.get("check", 12, 2.8)}</span>
                      </div>
                      <p style="font-size:12.5px;font-weight:700;margin-top:3px;">${esc(q.focus)}</p>
                      <span style="font-size:11.5px;color:var(--text-secondary);">${esc(q.target)}</span>
                    </div>
                  `).join("")}
                </div>
              </div>
            </div>

            <div class="section-row"><h2>Active Goals & Milestones</h2></div>
            <div class="wellness-row">
              ${g.activeGoals.map(ag => `
                <div class="card">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                    <span class="ws-tag" style="margin:0;">${esc(ag.category)}</span>
                    <span style="font-size:11.5px;color:var(--text-muted);">Target: ${esc(ag.due)}</span>
                  </div>
                  <strong style="font-size:15px;display:block;">${esc(ag.title)}</strong>
                  <p style="font-size:12px;color:var(--text-secondary);margin:3px 0 10px;">${esc(ag.why)}</p>
                  <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:5px;">
                    <span>Progress</span><span>${ag.progress}%</span>
                  </div>
                  <div class="bar-track" style="height:8px;margin-bottom:10px;">
                    <div class="bar-fill" style="width:${ag.progress}%;background:var(--grad-brand);"></div>
                  </div>
                  <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px;">
                    ${(ag.milestones || []).map(m => `<span class="ws-tag" style="margin:0;background:var(--bg-subtle);color:var(--text-secondary);">• ${esc(m)}</span>`).join("")}
                  </div>
                  <div style="display:flex;gap:8px;">
                    <button class="pill-btn brand" data-ag-inc="${ag.id}" style="font-size:11.5px;">+10% Progres</button>
                    <button class="pill-btn" data-ag-dec="${ag.id}" style="font-size:11.5px;">−10%</button>
                  </div>
                </div>
              `).join("")}
            </div>
          ` : tab === "roadmap" ? `
            <!-- Weekly Study Rhythm -->
            <div class="card" style="margin-bottom:16px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                <div>
                  <strong style="font-size:15px;">Ritme Belajar Mingguan (Target 8–10 jam/mgg)</strong>
                  <p style="font-size:12px;color:var(--text-secondary);">Tap +1 setiap kali menyelesaikan 1 sesi belajar minggu ini</p>
                </div>
                <button class="pill-btn" id="wr-reset" style="font-size:11px;">Reset Minggu</button>
              </div>
              <div class="rhythm-grid">
                ${g.weeklyRhythm.map(wr => `
                  <div class="rhythm-card">
                    <strong style="font-size:13px;">${esc(wr.name)}</strong>
                    <span style="font-size:11px;color:var(--text-secondary);">${esc(wr.target)}</span>
                    <div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px;">
                      <strong style="font-size:15px;color:var(--rose-600);">${wr.done}/${wr.goal}</strong>
                      <button class="pill-btn brand" data-wr-inc="${wr.id}" style="padding:4px 10px;font-size:11px;">+1 sesi</button>
                    </div>
                  </div>
                `).join("")}
              </div>
            </div>

            <!-- 12-Month Roadmap Grid -->
            <div class="roadmap-grid">
              ${g.roadmap.map((rm, idx) => `
                <div class="card roadmap-card ${rm.done ? "is-done" : ""}" data-rm-toggle="${rm.id}" style="cursor:pointer;">
                  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
                    <span class="ws-tag" style="margin:0;">${String(idx + 1).padStart(2, "0")} · ${esc(rm.month)} 2027</span>
                    <span class="check-box ${rm.done ? "checked" : ""}">${Icons.get("check", 12, 2.8)}</span>
                  </div>
                  <strong style="font-size:13px;display:block;line-height:1.35;margin-bottom:6px;">${esc(rm.focus)}</strong>
                  <p style="font-size:11.5px;color:var(--text-secondary);">🎯 Output: ${esc(rm.output)}</p>
                </div>
              `).join("")}
            </div>
          ` : `
            <!-- Vision Board (Video 1) -->
            <div class="card" style="margin-bottom:12px;">
              <strong style="font-size:15px;display:block;margin-bottom:4px;">2027 Vision Board</strong>
              <p style="font-size:12px;color:var(--text-secondary);">Kumpulan impian & afirmasi visual untuk Career, Health, Money, Academic, Travel & Personal.</p>
            </div>
            <div class="chip-scroll" style="margin-bottom:12px;">
              ${["All", "Career", "Academic", "Money", "Health", "Travel", "Personal"].map(f => `
                <button class="chip ${(g.visionFilter || "All") === f ? "active" : ""}" data-vb-filter="${f}">${f}</button>
              `).join("")}
            </div>
            <div class="vision-grid">
              ${(g.visionFilter && g.visionFilter !== "All" ? g.visionBoard.filter(v => v.folder === g.visionFilter) : g.visionBoard).map(v => `
                <div class="vision-card" style="background:${v.gradient};">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span class="vision-folder">${esc(v.folder)}</span>
                    <button type="button" class="vision-del" data-vb-del="${v.id}" title="Hapus">×</button>
                  </div>
                  <div class="vision-emoji">${esc(v.emoji)}</div>
                  <div>
                    <strong>${esc(v.title)}</strong>
                    <p>${esc(v.caption)}</p>
                  </div>
                </div>
              `).join("")}
            </div>
          `}
        </div>
      `,
      bind(el, app) {
        el.querySelector("#gl-back").addEventListener("click", () => app.navigate("home"));
        el.querySelectorAll("[data-gtab]").forEach(b => {
          b.addEventListener("click", () => {
            Store.update(s => { s.goals2027.tab = b.dataset.gtab; });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-vb-filter]").forEach(b => {
          b.addEventListener("click", () => {
            Store.update(s => { s.goals2027.visionFilter = b.dataset.vbFilter; });
            app.render(true);
          });
        });

        el.querySelector("#gl-theme")?.addEventListener("input", e => Store.update(s => { s.goals2027.themeSentence = e.target.value; }));
        el.querySelector("#gl-identity")?.addEventListener("input", e => Store.update(s => { s.goals2027.identity = e.target.value; }));

        el.querySelectorAll("[data-to-id]").forEach(row => {
          row.addEventListener("click", () => {
            Store.update(s => {
              const o = s.goals2027.topOutcomes.find(x => x.id === row.dataset.toId);
              if (o) o.done = !o.done;
            });
            app.render(true);
          });
        });

        el.querySelectorAll("[data-q-id]").forEach(card => {
          card.addEventListener("click", () => {
            Store.update(s => {
              const q = s.goals2027.quarters.find(x => x.id === card.dataset.qId);
              if (q) q.done = !q.done;
            });
            app.render(true);
          });
        });

        el.querySelectorAll("[data-ag-inc]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const ag = s.goals2027.activeGoals.find(x => x.id === btn.dataset.agInc);
              if (ag) ag.progress = Math.min(100, ag.progress + 10);
            });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-ag-dec]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const ag = s.goals2027.activeGoals.find(x => x.id === btn.dataset.agDec);
              if (ag) ag.progress = Math.max(0, ag.progress - 10);
            });
            app.render(true);
          });
        });

        el.querySelectorAll("[data-wr-inc]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const wr = s.goals2027.weeklyRhythm.find(x => x.id === btn.dataset.wrInc);
              if (wr) wr.done = Math.min(wr.goal + 3, wr.done + 1);
            });
            app.toast("✨ Sesi belajar minggu ini bertambah!");
            app.render(true);
          });
        });
        el.querySelector("#wr-reset")?.addEventListener("click", () => {
          Store.update(s => { s.goals2027.weeklyRhythm.forEach(w => { w.done = 0; }); });
          app.toast("Ritme mingguan di-reset");
          app.render(true);
        });

        el.querySelectorAll("[data-rm-toggle]").forEach(card => {
          card.addEventListener("click", () => {
            Store.update(s => {
              const r = s.goals2027.roadmap.find(x => x.id === card.dataset.rmToggle);
              if (r) r.done = !r.done;
            });
            app.render(true);
          });
        });

        el.querySelectorAll("[data-vb-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.goals2027.visionBoard = s.goals2027.visionBoard.filter(v => v.id !== btn.dataset.vbDel); });
            app.toast("Kartu Vision Board dihapus");
            app.render(true);
          });
        });

        el.querySelector("#gl-add-btn").addEventListener("click", () => {
          if (tab === "vision") {
            app.openModal(`
              <h3 style="font-size:18px;font-weight:700;margin-bottom:12px;">Tambah Kartu Vision Board</h3>
              <form id="vb-form">
                <div class="field-group"><label class="field-label">Judul Impian</label><div class="field-input-wrap"><input id="vb-title" placeholder="e.g. Magang AI PM Pertama" required /></div></div>
                <div class="field-group"><label class="field-label">Afirmasi / Caption</label><div class="field-input-wrap"><input id="vb-cap" placeholder="e.g. Belajar langsung dari tim produk hebat" required /></div></div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                  <div class="field-group"><label class="field-label">Folder</label><div class="field-input-wrap"><select id="vb-folder" style="width:100%;border:none;background:transparent;font-weight:600;color:var(--text-primary);"><option>Career</option><option>Academic</option><option>Money</option><option>Health</option><option>Travel</option><option>Personal</option></select></div></div>
                  <div class="field-group"><label class="field-label">Emoji</label><div class="field-input-wrap"><input id="vb-emoji" value="🌸" /></div></div>
                </div>
                <button type="submit" class="btn-primary">Simpan ke Vision Board</button>
              </form>
            `, (mEl) => {
              mEl.querySelector("#vb-form").addEventListener("submit", e => {
                e.preventDefault();
                const grads = [
                  "linear-gradient(135deg, #F7C5CD 0%, #D96B82 100%)",
                  "linear-gradient(135deg, #F5E9D0 0%, #D7B88E 100%)",
                  "linear-gradient(135deg, #E8EBF4 0%, #9FAAC8 100%)",
                  "linear-gradient(135deg, #F2D3DA 0%, #B55D77 100%)"
                ];
                Store.update(s => {
                  s.goals2027.visionBoard.unshift({
                    id: "vb" + Date.now(),
                    title: mEl.querySelector("#vb-title").value.trim(),
                    caption: mEl.querySelector("#vb-cap").value.trim(),
                    folder: mEl.querySelector("#vb-folder").value,
                    emoji: mEl.querySelector("#vb-emoji").value.trim() || "✨",
                    gradient: grads[s.goals2027.visionBoard.length % grads.length]
                  });
                });
                app.closeModal();
                app.toast("✨ Vision card ditambahkan!");
                app.render(true);
              });
            });
          } else {
            app.openModal(`
              <h3 style="font-size:18px;font-weight:700;margin-bottom:12px;">Tambah Goal 2027</h3>
              <form id="ag-form">
                <div class="field-group"><label class="field-label">Nama Goal</label><div class="field-input-wrap"><input id="ag-title" placeholder="e.g. Tembus TOEFL 550+" required /></div></div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                  <div class="field-group"><label class="field-label">Kategori</label><div class="field-input-wrap"><input id="ag-cat" value="Career & AI" /></div></div>
                  <div class="field-group"><label class="field-label">Target Waktu</label><div class="field-input-wrap"><input id="ag-due" value="Sep 2027" /></div></div>
                </div>
                <div class="field-group"><label class="field-label">Kenapa ini penting?</label><div class="field-input-wrap"><input id="ag-why" placeholder="Alasan kuat di balik target ini..." /></div></div>
                <button type="submit" class="btn-primary">Simpan Goal</button>
              </form>
            `, (mEl) => {
              mEl.querySelector("#ag-form").addEventListener("submit", e => {
                e.preventDefault();
                Store.update(s => {
                  s.goals2027.activeGoals.unshift({
                    id: "ag" + Date.now(),
                    title: mEl.querySelector("#ag-title").value.trim(),
                    category: mEl.querySelector("#ag-cat").value.trim() || "Personal",
                    due: mEl.querySelector("#ag-due").value.trim() || "2027",
                    why: mEl.querySelector("#ag-why").value.trim() || "Langkah penting di 2027",
                    progress: 0,
                    milestones: ["Langkah 1", "Langkah 2", "Selesai"]
                  });
                });
                app.closeModal();
                app.toast("🎯 Goal baru ditambahkan!");
                app.render(true);
              });
            });
          }
        });
      }
    };
  };

  /* =========================================================================
     3. ACADEMIC SEMESTER VI, DAILY LEARNING TRACKER, PM ROADMAP & PROJECTS
     ========================================================================= */
  window.Notesy.Screens.career = () => {
    const { Icons, Store } = window.Notesy;
    const state = Store.get();
    const cr = state.career;
    const tab = cr.tab || "semester";
    const totalSks = cr.semesterCourses.reduce((a, c) => a + (c.sks || 0), 0);
    const kpDone = cr.kpChecklist.filter(x => x.done).length;
    const pmDone = cr.pmRoadmap.filter(x => x.done).length;
    const statuses = ["Belum mulai", "Sedang dipelajari", "Perlu diulang", "Sudah paham"];

    return {
      activeTab: "career",
      html: `
        <div class="screen">
          <div class="sub-header">
            <button class="icon-btn" id="cr-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
            <div class="sub-header-titles">
              <h1>Academic & Career Hub</h1>
              <p>Semester VI (${totalSks} SKS) • Daily Learning • PM/AI Roadmap • Projects Portfolio</p>
            </div>
            <button class="pill-btn brand" id="cr-add-btn">
              ${Icons.get("plus", 14, 2.4)} ${tab === "projects" ? "Proyek" : "Log Belajar"}
            </button>
          </div>

          <div class="seg-tabs cols-4">
            <button class="seg-tab ${tab === "semester" ? "active" : ""}" data-crtab="semester">Semester VI (${totalSks} SKS)</button>
            <button class="seg-tab ${tab === "learning" ? "active" : ""}" data-crtab="learning">Daily Learning (${cr.learningLogs.length})</button>
            <button class="seg-tab ${tab === "pm" ? "active" : ""}" data-crtab="pm">PM & AI Roadmap (${pmDone}/8)</button>
            <button class="seg-tab ${tab === "projects" ? "active" : ""}" data-crtab="projects">Portfolio (${cr.projects.length})</button>
          </div>

          ${tab === "semester" ? `
            <div class="bento-2col">
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                  <strong style="font-size:15px;">Mata Kuliah Wajib Semester VI</strong>
                  <span class="ws-tag" style="margin:0;">${cr.semesterCourses.length} MK · ${totalSks} SKS</span>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px;">
                  ${cr.semesterCourses.map(c => `
                    <div class="sem-course-row">
                      <div>
                        <strong style="font-size:13.5px;display:block;">${esc(c.name)}</strong>
                        <span style="font-size:11.5px;color:var(--text-secondary);">Study block: ${esc(c.studyBlock)}</span>
                      </div>
                      <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                        <span class="ws-tag" style="margin:0;">${c.sks} SKS</span>
                        <span class="time-badge">${esc(c.status)}</span>
                      </div>
                    </div>
                  `).join("")}
                </div>
              </div>

              <div style="display:flex;flex-direction:column;gap:14px;">
                <div class="card">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                    <strong style="font-size:15px;">Kerja Praktek (3 SKS) Checklist</strong>
                    <span class="ws-tag" style="margin:0;">${kpDone}/${cr.kpChecklist.length}</span>
                  </div>
                  <div style="display:flex;flex-direction:column;gap:7px;">
                    ${cr.kpChecklist.map(k => `
                      <div class="ci-row ${k.done ? "is-done" : ""}" data-kp-id="${k.id}">
                        <span class="check-box ${k.done ? "checked" : ""}">${Icons.get("check", 12, 2.8)}</span>
                        <span class="ci-text">${esc(k.text)}</span>
                      </div>
                    `).join("")}
                  </div>
                </div>

                <div class="card">
                  <strong style="font-size:14.5px;display:block;margin-bottom:6px;">Opsi Mata Kuliah Pilihan (Cek saat KRS)</strong>
                  <p style="font-size:12px;color:var(--text-secondary);margin-bottom:10px;">Konfirmasi sesuai jadwal & fokus Applied AI / Software Engineering:</p>
                  <div style="display:flex;flex-wrap:wrap;gap:7px;">
                    ${cr.electives.map(elc => `<span class="ws-tag" style="margin:0;padding:5px 11px;font-size:11.5px;">${esc(elc)}</span>`).join("")}
                  </div>
                </div>
              </div>
            </div>
          ` : tab === "learning" ? `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
              <span style="font-size:12.5px;color:var(--text-secondary);">Siklus Mingguan: Sen/Kam AI · Sel/Jum Flutter · Rab UI/UX · Sab Proyek · Min Review</span>
              <div style="display:flex;gap:6px;">
                <button class="pill-btn ${cr.learningView === "list" ? "brand" : ""}" data-lview="list" style="font-size:11.5px;">List View</button>
                <button class="pill-btn ${cr.learningView === "board" ? "brand" : ""}" data-lview="board" style="font-size:11.5px;">Board Status</button>
              </div>
            </div>

            ${cr.learningView === "board" ? `
              <div class="kanban-grid">
                ${statuses.map(st => {
                  const items = cr.learningLogs.filter(l => l.status === st);
                  return `
                    <div class="card kanban-col">
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                        <strong style="font-size:13px;">${st}</strong>
                        <span class="ws-tag" style="margin:0;">${items.length}</span>
                      </div>
                      <div style="display:flex;flex-direction:column;gap:8px;">
                        ${items.length ? items.map(l => `
                          <div class="kanban-item">
                            <span style="font-size:10.5px;color:var(--text-muted);">${esc(l.date)} · ${esc(l.day)}</span>
                            <strong style="font-size:12.5px;display:block;margin:2px 0;">${esc(l.focus)}</strong>
                            <p style="font-size:11.5px;color:var(--text-secondary);">${esc(l.topic)}</p>
                            <button class="pill-btn" data-ll-cycle="${l.id}" style="margin-top:6px;padding:3px 9px;font-size:10.5px;">Pindah Status →</button>
                          </div>
                        `).join("") : `<span style="font-size:11.5px;color:var(--text-muted);">Kosong</span>`}
                      </div>
                    </div>
                  `;
                }).join("")}
              </div>
            ` : `
              <div style="display:flex;flex-direction:column;gap:10px;">
                ${cr.learningLogs.map(l => {
                  const ck = l.checks || { core: false, practice: false, toefl: false, portfolio: false };
                  const pct = [ck.core, ck.practice, ck.toefl, ck.portfolio].filter(Boolean).length * 25;
                  return `
                    <div class="card">
                      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
                        <div>
                          <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                            <span class="time-badge">${esc(l.date)} (${esc(l.day)})</span>
                            <strong style="font-size:14px;">${esc(l.focus)}</strong>
                          </div>
                          <p style="font-size:12.5px;margin-top:5px;">${esc(l.topic)}</p>
                          <span style="font-size:11.5px;color:var(--text-secondary);display:block;margin-top:2px;">Output: ${esc(l.output)} • Next: ${esc(l.nextStep)}</span>
                        </div>
                        <button class="pill-btn brand" data-ll-cycle="${l.id}" style="font-size:11px;">${esc(l.status)} (${pct}%)</button>
                      </div>
                      <div style="display:flex;flex-wrap:wrap;gap:7px;margin-top:10px;">
                        ${[
                          ["core", "Belajar Inti"],
                          ["practice", "Latihan / Output"],
                          ["toefl", "TOEFL / English"],
                          ["portfolio", "Portofolio / Review"]
                        ].map(([k, label]) => `
                          <button class="pill-btn ${ck[k] ? "active-chip" : ""}" data-ll-chk="${l.id}" data-ll-field="${k}" style="font-size:11px;padding:5px 10px;">
                            ${ck[k] ? "✓" : "○"} ${label}
                          </button>
                        `).join("")}
                      </div>
                    </div>
                  `;
                }).join("")}
              </div>
            `}
          ` : tab === "pm" ? `
            <div class="card" style="margin-bottom:14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <strong style="font-size:15px;">Product Management & AI PM Learning Roadmap (8 Tahap)</strong>
                <span class="ws-tag" style="margin:0;">${Math.round((pmDone / cr.pmRoadmap.length) * 100)}% selesai</span>
              </div>
              <div class="bar-track" style="height:8px;"><div class="bar-fill" style="width:${Math.round((pmDone / cr.pmRoadmap.length) * 100)}%;background:var(--grad-brand);"></div></div>
            </div>
            <div class="roadmap-grid">
              ${cr.pmRoadmap.map(pm => `
                <div class="card roadmap-card ${pm.done ? "is-done" : ""}" data-pm-id="${pm.id}" style="cursor:pointer;">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                    <span class="ws-tag" style="margin:0;">${esc(pm.stage)}</span>
                    <span class="check-box ${pm.done ? "checked" : ""}">${Icons.get("check", 12, 2.8)}</span>
                  </div>
                  <strong style="font-size:14px;display:block;margin-bottom:4px;">${esc(pm.title)}</strong>
                  <p style="font-size:12px;color:var(--text-secondary);line-height:1.45;margin-bottom:6px;">${esc(pm.topics)}</p>
                  <span style="font-size:11.5px;font-weight:700;color:var(--rose-600);">📄 Output: ${esc(pm.output)}</span>
                </div>
              `).join("")}
            </div>
          ` : `
            <!-- Projects & Portfolio 2027 -->
            <div class="wellness-row">
              ${cr.projects.map(p => `
                <div class="card">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                    <span class="ws-tag" style="margin:0;">${esc(p.month)} 2027 · ${esc(p.kind)}</span>
                    <button class="pill-btn ${p.status === "Shipped" ? "brand" : ""}" data-pr-status="${p.id}" style="padding:4px 10px;font-size:11px;">${esc(p.status)}</button>
                  </div>
                  <strong style="font-size:15px;display:block;margin-bottom:4px;">${esc(p.name)}</strong>
                  <p style="font-size:12px;color:var(--text-secondary);margin-bottom:6px;">Masalah: ${esc(p.problem)}</p>
                  <div style="font-size:11.5px;color:var(--text-secondary);display:flex;flex-direction:column;gap:3px;">
                    <span>👤 Peran: <strong>${esc(p.role)}</strong></span>
                    <span>🛠️ Stack: ${esc(p.stack)}</span>
                    <span>✅ Bukti hasil: ${esc(p.proof)}</span>
                  </div>
                </div>
              `).join("")}
            </div>
          `}
        </div>
      `,
      bind(el, app) {
        el.querySelector("#cr-back").addEventListener("click", () => app.navigate("home"));
        el.querySelectorAll("[data-crtab]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.career.tab = btn.dataset.crtab; });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-lview]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.career.learningView = btn.dataset.lview; });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-kp-id]").forEach(row => {
          row.addEventListener("click", () => {
            Store.update(s => {
              const it = s.career.kpChecklist.find(x => x.id === row.dataset.kpId);
              if (it) it.done = !it.done;
            });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-ll-chk]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const l = s.career.learningLogs.find(x => x.id === btn.dataset.llChk);
              if (l) {
                l.checks = l.checks || { core: false, practice: false, toefl: false, portfolio: false };
                l.checks[btn.dataset.llField] = !l.checks[btn.dataset.llField];
                const cnt = Object.values(l.checks).filter(Boolean).length;
                l.progress = cnt * 25;
                if (cnt === 4) l.status = "Sudah paham";
                else if (cnt > 0 && l.status === "Belum mulai") l.status = "Sedang dipelajari";
              }
            });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-ll-cycle]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const l = s.career.learningLogs.find(x => x.id === btn.dataset.llCycle);
              if (l) {
                const idx = statuses.indexOf(l.status);
                l.status = statuses[(idx + 1) % statuses.length];
              }
            });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-pm-id]").forEach(card => {
          card.addEventListener("click", () => {
            Store.update(s => {
              const p = s.career.pmRoadmap.find(x => x.id === card.dataset.pmId);
              if (p) p.done = !p.done;
            });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-pr-status]").forEach(btn => {
          btn.addEventListener("click", () => {
            const cycle = ["Planned", "In Progress", "Testing", "Shipped"];
            Store.update(s => {
              const p = s.career.projects.find(x => x.id === btn.dataset.prStatus);
              if (p) p.status = cycle[(cycle.indexOf(p.status) + 1) % cycle.length];
            });
            app.render(true);
          });
        });

        el.querySelector("#cr-add-btn").addEventListener("click", () => {
          if (tab === "projects") {
            app.openModal(`
              <h3 style="font-size:18px;font-weight:700;margin-bottom:12px;">Tambah Proyek Portfolio 2027</h3>
              <form id="pr-form">
                <div class="field-group"><label class="field-label">Nama Proyek</label><div class="field-input-wrap"><input id="pr-name" placeholder="e.g. Clinic Appointment Booking App" required /></div></div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                  <div class="field-group"><label class="field-label">Bulan</label><div class="field-input-wrap"><input id="pr-month" value="Jul" /></div></div>
                  <div class="field-group"><label class="field-label">Jenis</label><div class="field-input-wrap"><input id="pr-kind" value="PRD & Prototype" /></div></div>
                </div>
                <div class="field-group"><label class="field-label">Masalah yang Diselesaikan</label><div class="field-input-wrap"><input id="pr-prob" placeholder="Masalah utama user..." required /></div></div>
                <div class="field-group"><label class="field-label">Tech Stack / Tools</label><div class="field-input-wrap"><input id="pr-stack" placeholder="Figma, Python, RAG..." /></div></div>
                <button type="submit" class="btn-primary">Simpan Proyek</button>
              </form>
            `, (mEl) => {
              mEl.querySelector("#pr-form").addEventListener("submit", e => {
                e.preventDefault();
                Store.update(s => {
                  s.career.projects.unshift({
                    id: "pr" + Date.now(),
                    month: mEl.querySelector("#pr-month").value.trim() || "2027",
                    name: mEl.querySelector("#pr-name").value.trim(),
                    kind: mEl.querySelector("#pr-kind").value.trim() || "Portfolio",
                    problem: mEl.querySelector("#pr-prob").value.trim(),
                    role: "PM / Builder",
                    stack: mEl.querySelector("#pr-stack").value.trim() || "Figma & AI",
                    status: "Planned",
                    repo: "",
                    proof: "Case study & demo"
                  });
                });
                app.closeModal();
                app.toast("🚀 Proyek ditambahkan ke Portfolio!");
                app.render(true);
              });
            });
          } else {
            app.openModal(`
              <h3 style="font-size:18px;font-weight:700;margin-bottom:12px;">Catat Daily Learning</h3>
              <form id="ll-form">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                  <div class="field-group"><label class="field-label">Tanggal</label><div class="field-input-wrap"><input id="ll-date" type="date" value="2027-01-11" required /></div></div>
                  <div class="field-group"><label class="field-label">Fokus</label><div class="field-input-wrap"><input id="ll-focus" placeholder="AI / Flutter / UI-UX" required /></div></div>
                </div>
                <div class="field-group"><label class="field-label">Materi yang Dipelajari</label><div class="field-input-wrap"><input id="ll-topic" placeholder="e.g. Supervised vs Unsupervised Learning" required /></div></div>
                <div class="field-group"><label class="field-label">Bukti / Output</label><div class="field-input-wrap"><input id="ll-out" placeholder="Ringkasan / mini project / repo" /></div></div>
                <button type="submit" class="btn-primary">Simpan Log Belajar</button>
              </form>
            `, (mEl) => {
              mEl.querySelector("#ll-form").addEventListener("submit", e => {
                e.preventDefault();
                Store.update(s => {
                  s.career.tab = "learning";
                  s.career.learningLogs.unshift({
                    id: "ll" + Date.now(),
                    date: mEl.querySelector("#ll-date").value,
                    day: "Harian",
                    focus: mEl.querySelector("#ll-focus").value.trim(),
                    topic: mEl.querySelector("#ll-topic").value.trim(),
                    output: mEl.querySelector("#ll-out").value.trim() || "Catatan pemahaman",
                    status: "Sedang dipelajari",
                    progress: 25,
                    notes: "",
                    nextStep: "Lanjut latihan praktik",
                    checks: { core: true, practice: false, toefl: false, portfolio: false }
                  });
                });
                app.closeModal();
                app.toast("📚 Log belajar tersimpan!");
                app.render(true);
              });
            });
          }
        });
      }
    };
  };
})();
