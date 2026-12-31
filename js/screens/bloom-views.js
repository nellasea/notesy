/* Bloom Planner Inspired Views (Photos 1–4)
   - Spiral "Agenda & to do" Notebook (Photo 2)
   - Week, Month, Year 2027 Calendar Views (Photo 1)
   - Standalone Vision Board with Photo Upload, Phone Wallpaper PNG Export, Ready-Made Tiles & 8 Physical "my folders" (Photo 3) */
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

  const CAT_META = {
    sport: { label: "sport", color: "#5E917D", bg: "rgba(94, 145, 125, 0.22)" },
    study: { label: "study", color: "#8B5CF6", bg: "rgba(139, 92, 246, 0.2)" },
    work: { label: "work", color: "#4F7CAC", bg: "rgba(79, 124, 172, 0.22)" },
    friends: { label: "friends", color: "#D97706", bg: "rgba(217, 119, 6, 0.2)" },
    metime: { label: "me time", color: "#E11D62", bg: "rgba(225, 29, 98, 0.18)" },
    other: { label: "other", color: "#B57863", bg: "rgba(181, 120, 99, 0.2)" }
  };
  const CAT_KEYS = ["", "sport", "study", "work", "friends", "metime", "other"];

  /* =========================================================================
     1. SPIRAL "AGENDA & TO DO" NOTEBOOK (Photo 2!)
     ========================================================================= */
  window.Notesy.Screens.notebook = () => {
    const { Icons, Store } = window.Notesy;
    const state = Store.get();
    const nb = state.notebook;
    const now = new Date();
    const nowHour = now.getHours();
    const nowLabel = `${String(nowHour).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const dateHeader = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
    const [dayName, monthDay] = dateHeader.split(", ");

    const plannedCount = nb.hours.filter(x => x.text && x.text.trim()).length;
    const catCounts = {};
    nb.hours.forEach(x => {
      if (x.text && x.text.trim()) {
        const k = x.cat || "other";
        catCounts[k] = (catCounts[k] || 0) + 1;
      }
    });

    const allTodos = [...(nb.top3 || []), ...(nb.extraTodos || [])];
    const doneTodos = allTodos.filter(t => t.done).length;
    const leftTodos = allTodos.length - doneTodos;

    const quickTemplates = [
      { label: "+ Study 1h", text: "Study session (1h)", cat: "study" },
      { label: "+ Work", text: "Deep work session", cat: "work" },
      { label: "+ Gym", text: "Workout / Stretching", cat: "sport" },
      { label: "+ Lunch", text: "Lunch & break", cat: "friends" },
      { label: "+ Call mum", text: "Call family", cat: "friends" },
      { label: "+ Read", text: "Read 15 pages", cat: "metime" }
    ];

    return {
      activeTab: "notebook",
      html: `
        <div class="screen">
          <div class="sub-header">
            <button class="icon-btn" id="nb-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
            <div class="sub-header-titles">
              <h1>Agenda & To-Do Notebook</h1>
              <p>Spiral hourly planner (06:00–21:00) • TOP 3 • Sticky Note</p>
            </div>
            <button class="pill-btn" id="nb-open-sch">${Icons.get("calendar", 13)} Timeline View</button>
          </div>

          <div class="spiral-binder">
            <div class="spiral-binder-head">
              <div>
                <strong>Agenda & to do</strong>
                <span>${plannedCount} hours planned</span>
              </div>
              <span class="spiral-mode-pill">Notebook</span>
            </div>

            <div class="spiral-pages">
              <!-- Spiral Rings Decoration -->
              <div class="spiral-rings" aria-hidden="true">
                ${Array.from({ length: 12 }).map(() => `<span class="spiral-ring"></span>`).join("")}
              </div>
              <div class="washi-tape" aria-hidden="true"></div>

              <!-- LEFT PAGE: Hourly Schedule 06:00–21:00 -->
              <div class="spiral-page spiral-left">
                <div class="spiral-date-head">
                  <h2>${esc(dayName || "Wednesday")}</h2>
                  <span>${esc(monthDay || "2027")}</span>
                </div>

                <div class="nb-hour-list">
                  ${nb.hours.map(row => {
                    const meta = CAT_META[row.cat] || null;
                    const isNow = row.h === nowHour;
                    return `
                      <div class="nb-hour-row ${isNow ? "is-now" : ""}">
                        <span class="nb-time">${isNow ? `<span class="nb-now-pill">${nowLabel}</span>` : `${String(row.h).padStart(2, "0")}:00`}</span>
                        <button type="button" class="nb-dot" data-nb-dot="${row.h}" title="Tap to change category color"
                          style="background:${meta ? meta.color : "transparent"};border-color:${meta ? meta.color : "rgba(120,80,95,0.35)"};"></button>
                        <input class="nb-hour-inp" data-nb-hour="${row.h}" value="${esc(row.text)}"
                          placeholder="..."
                          style="background:${row.text && meta ? meta.bg : "transparent"};" />
                      </div>
                    `;
                  }).join("")}
                </div>
              </div>

              <!-- RIGHT PAGE: To do (TOP 3 + Everything else + Sticky Note) -->
              <div class="spiral-page spiral-right">
                <div class="spiral-date-head">
                  <h2>To do</h2>
                  <span>${doneTodos} of ${allTodos.length} done</span>
                </div>

                <div class="nb-sec-lbl">TOP 3</div>
                <div class="nb-todo-list">
                  ${(nb.top3 || []).map((t, idx) => `
                    <div class="nb-todo-row ${t.done ? "is-done" : ""}" data-nb-top="${t.id}">
                      <span class="nb-num-badge ${t.done ? "done" : ""}">${t.done ? "✓" : idx + 1}</span>
                      <span class="nb-todo-text">${esc(t.text)}</span>
                      <span style="display:inline-flex;gap:4px;flex-shrink:0;">
                        <button type="button" class="mini-act-btn" data-nb-top-edit="${t.id}">Edit</button>
                        <button type="button" class="mini-act-btn danger" data-nb-top-del="${t.id}">×</button>
                      </span>
                    </div>
                  `).join("")}
                </div>

                <div class="nb-sec-lbl" style="margin-top:16px;">EVERYTHING ELSE</div>
                <div class="nb-todo-list">
                  ${(nb.extraTodos || []).map(t => `
                    <div class="nb-todo-row ${t.done ? "is-done" : ""}" data-nb-extra="${t.id}">
                      <span class="check-box ${t.done ? "checked" : ""}" style="width:18px;height:18px;">${Icons.get("check", 11, 2.8)}</span>
                      <span class="nb-todo-text">${esc(t.text)}</span>
                      <span style="display:inline-flex;gap:4px;flex-shrink:0;">
                        <button type="button" class="mini-act-btn" data-nb-ex-edit="${t.id}">Edit</button>
                        <button type="button" class="mini-act-btn danger" data-nb-ex-del="${t.id}">×</button>
                      </span>
                    </div>
                  `).join("")}
                </div>

                <form id="nb-add-line-form" style="margin-top:10px;">
                  <input id="nb-add-line-inp" class="nb-add-line" placeholder="+ add a line..." autocomplete="off" />
                </form>

                <!-- Cute Yellow Sticky Note -->
                <div class="nb-sticky-note">
                  <strong>${leftTodos === 0 ? "All done ✨" : `${leftTodos} left`}</strong>
                  <span>${leftTodos === 0 ? "great job today!" : "one at a time"}</span>
                </div>
              </div>
            </div>

            <!-- Quick Fill Pills & Category Legend -->
            <div class="spiral-footer">
              <div class="spiral-quick-row">
                ${quickTemplates.map((qt, i) => `
                  <button type="button" class="spiral-quick-pill" data-nb-quick="${i}">${qt.label}</button>
                `).join("")}
                <button type="button" class="spiral-quick-pill" id="nb-copy-yest">↺ Copy yesterday</button>
              </div>
              <div class="spiral-legend">
                ${Object.entries(CAT_META).map(([k, m]) => `
                  <span><i style="background:${m.color};"></i> ${catCounts[k] || 0}h ${m.label}</span>
                `).join("")}
              </div>
              <p class="spiral-hint">Plan your hours on the left, tick your to do list on the right. Tap the dot next to an hour to color it.</p>
            </div>
          </div>
        </div>
      `,
      bind(el, app) {
        el.querySelector("#nb-back").addEventListener("click", () => app.navigate("home"));
        el.querySelector("#nb-open-sch").addEventListener("click", () => app.navigate("schedule"));

        el.querySelectorAll("[data-nb-hour]").forEach(inp => {
          inp.addEventListener("input", () => {
            const h = Number(inp.dataset.nbHour);
            Store.update(s => {
              const row = s.notebook.hours.find(r => r.h === h);
              if (row) {
                row.text = inp.value;
                if (inp.value.trim() && !row.cat) row.cat = "study";
              }
            });
          });
        });

        el.querySelectorAll("[data-nb-dot]").forEach(dot => {
          dot.addEventListener("click", () => {
            const h = Number(dot.dataset.nbDot);
            Store.update(s => {
              const row = s.notebook.hours.find(r => r.h === h);
              if (row) {
                const next = CAT_KEYS[(CAT_KEYS.indexOf(row.cat || "") + 1) % CAT_KEYS.length];
                row.cat = next;
              }
            });
            window.Notesy.Themes?.playPop(600);
            app.render(true);
          });
        });

        el.querySelectorAll("[data-nb-top-edit]").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const item = Store.get().notebook.top3.find(x => x.id === btn.dataset.nbTopEdit);
            if (!item) return;
            app.openModal(`
              <h3 style="font-size:17px;font-weight:700;margin-bottom:12px;">Edit Top 3 Item</h3>
              <form id="nbte-form">
                <div class="field-group"><div class="field-input-wrap"><input id="nbte-inp" value="${esc(item.text)}" required /></div></div>
                <button type="submit" class="btn-primary">Simpan</button>
              </form>
            `, (mEl) => {
              mEl.querySelector("#nbte-form").addEventListener("submit", ev => {
                ev.preventDefault();
                Store.update(s => {
                  const t = s.notebook.top3.find(x => x.id === item.id);
                  if (t) t.text = mEl.querySelector("#nbte-inp").value.trim() || t.text;
                });
                app.closeModal();
                app.render(true);
              });
            });
          });
        });
        el.querySelectorAll("[data-nb-top-del]").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            Store.update(s => { s.notebook.top3 = s.notebook.top3.filter(x => x.id !== btn.dataset.nbTopDel); });
            app.toast("Item dihapus");
            app.render(true);
          });
        });
        el.querySelectorAll("[data-nb-ex-edit]").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const item = Store.get().notebook.extraTodos.find(x => x.id === btn.dataset.nbExEdit);
            if (!item) return;
            app.openModal(`
              <h3 style="font-size:17px;font-weight:700;margin-bottom:12px;">Edit To-Do Item</h3>
              <form id="nbee-form">
                <div class="field-group"><div class="field-input-wrap"><input id="nbee-inp" value="${esc(item.text)}" required /></div></div>
                <button type="submit" class="btn-primary">Simpan</button>
              </form>
            `, (mEl) => {
              mEl.querySelector("#nbee-form").addEventListener("submit", ev => {
                ev.preventDefault();
                Store.update(s => {
                  const t = s.notebook.extraTodos.find(x => x.id === item.id);
                  if (t) t.text = mEl.querySelector("#nbee-inp").value.trim() || t.text;
                });
                app.closeModal();
                app.render(true);
              });
            });
          });
        });
        el.querySelectorAll("[data-nb-ex-del]").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            Store.update(s => { s.notebook.extraTodos = s.notebook.extraTodos.filter(x => x.id !== btn.dataset.nbExDel); });
            app.toast("Item dihapus");
            app.render(true);
          });
        });

        el.querySelectorAll("[data-nb-top]").forEach(row => {
          row.addEventListener("click", () => {
            Store.update(s => {
              const t = s.notebook.top3.find(x => x.id === row.dataset.nbTop);
              if (t) t.done = !t.done;
            });
            app.render(true);
          });
        });

        el.querySelectorAll("[data-nb-extra]").forEach(row => {
          row.addEventListener("click", () => {
            Store.update(s => {
              const t = s.notebook.extraTodos.find(x => x.id === row.dataset.nbExtra);
              if (t) t.done = !t.done;
            });
            app.render(true);
          });
        });

        el.querySelector("#nb-add-line-form").addEventListener("submit", e => {
          e.preventDefault();
          const inp = el.querySelector("#nb-add-line-inp");
          const val = inp.value.trim();
          if (!val) return;
          Store.update(s => {
            s.notebook.extraTodos.push({ id: "ne" + Date.now(), text: val, done: false });
          });
          app.toast("Ditambahkan ke To do!");
          app.render(true);
        });

        el.querySelectorAll("[data-nb-quick]").forEach(btn => {
          btn.addEventListener("click", () => {
            const tpl = quickTemplates[Number(btn.dataset.nbQuick)];
            if (!tpl) return;
            let placedH = null;
            Store.update(s => {
              const free = s.notebook.hours.find(r => !r.text || !r.text.trim());
              if (free) {
                free.text = tpl.text;
                free.cat = tpl.cat;
                placedH = free.h;
              }
            });
            app.toast(placedH !== null ? `Dijadwalkan di ${String(placedH).padStart(2, "0")}:00!` : "Semua jam sudah terisi!");
            app.render(true);
          });
        });

        el.querySelector("#nb-copy-yest").addEventListener("click", () => {
          Store.update(s => {
            (s.notebook.yesterdayHours || []).forEach(y => {
              const slot = s.notebook.hours.find(r => r.h === y.h);
              if (slot && !slot.text) {
                slot.text = y.text;
                slot.cat = y.cat;
              }
            });
          });
          app.toast("↺ Slot kosong diisi dari jadwal kemarin!");
          app.render(true);
        });
      }
    };
  };

  /* =========================================================================
     2. WEEK VIEW — FULL CRUD + LIVE CURRENT WEEK DATES
     ========================================================================= */
  window.Notesy.Screens.week = () => {
    const { Icons, Store } = window.Notesy;
    const state = Store.get();
    const todayInfo = Store.getTodayInfo();
    const weekPlan = Array.isArray(state.weekPlan) && state.weekPlan.length
      ? state.weekPlan
      : (Store.defaultWeekPlan ? Store.defaultWeekPlan() : []);

    // Compute real Mon..Sun dates for the current week
    const curDow = todayInfo.dow; // 0=Sun..6=Sat
    const mondayOffset = curDow === 0 ? -6 : 1 - curDow;
    const mondayDate = new Date(todayInfo.now);
    mondayDate.setDate(todayInfo.dayNum + mondayOffset);
    const monthsShort = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    const dateLabelForIdx = (idx) => {
      if (idx > 6) return "Custom";
      const d = new Date(mondayDate);
      d.setDate(mondayDate.getDate() + idx);
      return `${d.getDate()} ${monthsShort[d.getMonth()]}`;
    };
    const isTodayIdx = (idx) => {
      if (idx > 6) return false;
      const d = new Date(mondayDate);
      d.setDate(mondayDate.getDate() + idx);
      return Store.formatDateISO(d) === todayInfo.iso;
    };

    const tones = [
      { id: "violet", label: "Violet" },
      { id: "sky", label: "Sky" },
      { id: "rose", label: "Rose" },
      { id: "emerald", label: "Emerald" },
      { id: "amber", label: "Amber" },
      { id: "crimson", label: "Crimson" }
    ];

    return {
      activeTab: "week",
      html: `
        <div class="screen">
          <div class="sub-header">
            <button class="icon-btn" id="wk-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
            <div class="sub-header-titles">
              <h1>Week Overview</h1>
              <p>Minggu ini • ${todayInfo.fullLabel} • Full CRUD ritme & tugas harian</p>
            </div>
            <button class="pill-btn" id="wk-add-card">${Icons.get("plus", 13)} Tambah Blok</button>
            <button class="pill-btn brand" id="wk-open-nb">${Icons.get("book", 13)} Notebook</button>
          </div>

          <div class="week-grid">
            ${weekPlan.map((d, idx) => {
              const logs = (state.career?.learningLogs || []).filter(l => (l.day || "").toLowerCase() === (d.day || "").toLowerCase());
              const tasks = Array.isArray(d.tasks) ? d.tasks : [];
              const todayHit = isTodayIdx(idx);
              return `
                <div class="card week-day-card" style="${todayHit ? "border-color:var(--rose-500);box-shadow:0 0 0 2px rgba(218,108,129,0.2);" : ""}">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:6px;flex-wrap:wrap;">
                    <div style="display:flex;align-items:center;gap:6px;">
                      <strong style="font-size:15px;">${esc(d.day)}</strong>
                      <span style="font-size:11px;color:var(--text-muted);font-weight:600;">${dateLabelForIdx(idx)}</span>
                      ${todayHit ? `<span class="ws-tag" style="margin:0;font-size:9.5px;">HARI INI</span>` : ""}
                    </div>
                    <div style="display:flex;align-items:center;gap:4px;">
                      <span class="wk-badge wk-tone-${d.tone || "violet"}">${esc(d.badge || "Focus")}</span>
                      <button type="button" class="mini-act-btn" data-wk-edit="${d.id}">Edit</button>
                      ${idx >= 7 ? `<button type="button" class="mini-act-btn danger" data-wk-del="${d.id}">×</button>` : ""}
                    </div>
                  </div>
                  <p style="font-size:12.5px;font-weight:600;margin-bottom:8px;">${esc(d.theme)}</p>

                  <div style="display:flex;flex-direction:column;gap:5px;margin-bottom:8px;">
                    ${tasks.map(t => `
                      <div class="ci-row ${t.done ? "is-done" : ""}" data-wkt-toggle="${d.id}|${t.id}" style="padding:6px 8px;">
                        <span class="check-box ${t.done ? "checked" : ""}" style="width:16px;height:16px;">${Icons.get("check", 10, 2.8)}</span>
                        <span class="ci-text" style="font-size:12px;">${esc(t.text)}</span>
                        <button type="button" class="mini-act-btn danger" data-wkt-del="${d.id}|${t.id}" style="padding:1px 6px;">×</button>
                      </div>
                    `).join("")}
                    ${logs.slice(0, 1).map(l => `
                      <div style="font-size:11px;color:var(--text-secondary);padding:5px 8px;border-radius:9px;background:var(--bg-subtle);">
                        📚 <strong>${esc(l.date)}</strong> · ${esc(l.topic)}
                      </div>
                    `).join("")}
                  </div>

                  <form class="wk-task-form" data-wk-form="${d.id}" style="display:flex;gap:6px;">
                    <input class="mini-input" placeholder="+ Tambah fokus / tugas..." style="padding:5px 9px;font-size:11.5px;" />
                    <button type="submit" class="pill-btn brand" style="padding:4px 10px;font-size:11px;">+</button>
                  </form>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `,
      bind(el, app) {
        const ensureWeekPlan = (s) => {
          if (!Array.isArray(s.weekPlan) || !s.weekPlan.length) s.weekPlan = Store.defaultWeekPlan();
        };
        el.querySelector("#wk-back").addEventListener("click", () => app.navigate("home"));
        el.querySelector("#wk-open-nb").addEventListener("click", () => app.navigate("notebook"));

        el.querySelector("#wk-add-card")?.addEventListener("click", () => {
          app.openModal(`
            <h3 style="font-size:17px;font-weight:700;margin-bottom:12px;">Tambah Blok Mingguan</h3>
            <form id="wka-form">
              <div class="field-group"><label class="field-label">Judul Hari / Blok</label><div class="field-input-wrap"><input id="wka-day" placeholder="e.g. Weekend Bonus / Proyek" required /></div></div>
              <div class="field-group"><label class="field-label">Tema Fokus</label><div class="field-input-wrap"><input id="wka-theme" placeholder="e.g. Deep review & persiapan pekan depan" required /></div></div>
              <div class="field-group"><label class="field-label">Label Badge</label><div class="field-input-wrap"><input id="wka-badge" value="Custom" required /></div></div>
              <button type="submit" class="btn-primary">Tambah Blok</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#wka-form").addEventListener("submit", ev => {
              ev.preventDefault();
              Store.update(s => {
                ensureWeekPlan(s);
                s.weekPlan.push({
                  id: "wk" + Date.now(),
                  day: mEl.querySelector("#wka-day").value.trim(),
                  theme: mEl.querySelector("#wka-theme").value.trim(),
                  badge: mEl.querySelector("#wka-badge").value.trim() || "Focus",
                  tone: "rose",
                  tasks: []
                });
              });
              app.closeModal();
              app.toast("Blok mingguan ditambahkan!");
              app.render(true);
            });
          });
        });

        el.querySelectorAll("[data-wk-edit]").forEach(btn => {
          btn.addEventListener("click", () => {
            const list = Store.get().weekPlan || Store.defaultWeekPlan();
            const d = list.find(x => x.id === btn.dataset.wkEdit);
            if (!d) return;
            app.openModal(`
              <h3 style="font-size:17px;font-weight:700;margin-bottom:12px;">Edit ${esc(d.day)}</h3>
              <form id="wke-form">
                <div class="field-group"><label class="field-label">Hari / Judul</label><div class="field-input-wrap"><input id="wke-day" value="${esc(d.day)}" required /></div></div>
                <div class="field-group"><label class="field-label">Tema Fokus</label><div class="field-input-wrap"><input id="wke-theme" value="${esc(d.theme)}" required /></div></div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                  <div class="field-group"><label class="field-label">Badge</label><div class="field-input-wrap"><input id="wke-badge" value="${esc(d.badge)}" required /></div></div>
                  <div class="field-group"><label class="field-label">Warna</label>
                    <select id="wke-tone" class="mini-input" style="height:44px;">
                      ${tones.map(t => `<option value="${t.id}" ${d.tone === t.id ? "selected" : ""}>${t.label}</option>`).join("")}
                    </select>
                  </div>
                </div>
                <button type="submit" class="btn-primary">Simpan Perubahan</button>
              </form>
            `, (mEl) => {
              mEl.querySelector("#wke-form").addEventListener("submit", ev => {
                ev.preventDefault();
                Store.update(s => {
                  ensureWeekPlan(s);
                  const target = s.weekPlan.find(x => x.id === d.id);
                  if (target) {
                    target.day = mEl.querySelector("#wke-day").value.trim() || target.day;
                    target.theme = mEl.querySelector("#wke-theme").value.trim() || target.theme;
                    target.badge = mEl.querySelector("#wke-badge").value.trim() || target.badge;
                    target.tone = mEl.querySelector("#wke-tone").value;
                  }
                });
                app.closeModal();
                app.toast("Week Overview diperbarui!");
                app.render(true);
              });
            });
          });
        });

        el.querySelectorAll("[data-wk-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              ensureWeekPlan(s);
              s.weekPlan = s.weekPlan.filter(x => x.id !== btn.dataset.wkDel);
            });
            app.toast("Blok dihapus");
            app.render(true);
          });
        });

        el.querySelectorAll("[data-wk-form]").forEach(form => {
          form.addEventListener("submit", (e) => {
            e.preventDefault();
            const inp = form.querySelector("input");
            const val = inp?.value.trim();
            if (!val) return;
            const dayId = form.dataset.wkForm;
            Store.update(s => {
              ensureWeekPlan(s);
              const d = s.weekPlan.find(x => x.id === dayId);
              if (d) {
                d.tasks = Array.isArray(d.tasks) ? d.tasks : [];
                d.tasks.push({ id: "wt" + Date.now(), text: val, done: false });
              }
            });
            app.toast("Tugas ditambahkan ke hari ini!");
            app.render(true);
          });
        });

        el.querySelectorAll("[data-wkt-toggle]").forEach(row => {
          row.addEventListener("click", () => {
            const [dayId, taskId] = row.dataset.wktToggle.split("|");
            Store.update(s => {
              ensureWeekPlan(s);
              const d = s.weekPlan.find(x => x.id === dayId);
              const t = d?.tasks?.find(x => x.id === taskId);
              if (t) t.done = !t.done;
            });
            app.render(true);
          });
        });

        el.querySelectorAll("[data-wkt-del]").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const [dayId, taskId] = btn.dataset.wktDel.split("|");
            Store.update(s => {
              ensureWeekPlan(s);
              const d = s.weekPlan.find(x => x.id === dayId);
              if (d && d.tasks) d.tasks = d.tasks.filter(x => x.id !== taskId);
            });
            app.toast("Tugas dihapus");
            app.render(true);
          });
        });
      }
    };
  };

  /* =========================================================================
     3. MONTH VIEW 2027 (Photo 1 Sidebar: Month)
     ========================================================================= */
  window.Notesy.Screens.month = () => {
    const { Icons, Store } = window.Notesy;
    const state = Store.get();
    const cal = state.calendar2027;
    const mIdx = Math.max(0, Math.min(11, cal.selectedMonth || 0));
    const selDay = cal.selectedDay || 1;
    const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    const daysInMonth = new Date(2027, mIdx + 1, 0).getDate();
    const firstDow = new Date(2027, mIdx, 1).getDay(); // 0=Sun
    const padStart = (firstDow + 6) % 7; // Mon=0
    const rm = (state.goals2027?.roadmap || [])[mIdx];

    const keyFor = (d) => `2027-${String(mIdx + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const selectedKey = keyFor(selDay);
    const dayEvents = cal.events[selectedKey] || [];
    const dayDeadlines = (state.deadlines || []).filter(dl => dl.deadline === selectedKey);

    return {
      activeTab: "month",
      html: `
        <div class="screen">
          <div class="sub-header">
            <button class="icon-btn" id="mo-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
            <div class="sub-header-titles">
              <h1>${months[mIdx]} 2027</h1>
              <p>Kalender bulanan interaktif • Fokus Roadmap & Agenda Harian</p>
            </div>
            <div style="display:flex;gap:6px;">
              <button class="pill-btn" id="mo-prev">←</button>
              <button class="pill-btn" id="mo-next">→</button>
            </div>
          </div>

          ${rm ? `
            <div class="card" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
              <div>
                <span class="ws-tag" style="margin-bottom:4px;">Fokus ${months[mIdx]} 2027</span>
                <strong style="font-size:14px;display:block;">${esc(rm.focus)}</strong>
                <span style="font-size:12px;color:var(--text-secondary);">🎯 Output: ${esc(rm.output)}</span>
              </div>
              <button class="pill-btn brand" id="mo-open-year" style="font-size:11.5px;">Lihat Year 2027</button>
            </div>
          ` : ""}

          <div class="bento-2col">
            <div class="card">
              <div class="month-cal-grid">
                ${["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map(w => `<div class="cal-head">${w}</div>`).join("")}
                ${Array.from({ length: padStart }).map(() => `<div></div>`).join("")}
                ${Array.from({ length: daysInMonth }, (_, i) => i + 1).map(d => {
                  const k = keyFor(d);
                  const hasEv = (cal.events[k] && cal.events[k].length) || (state.deadlines || []).some(dl => dl.deadline === k);
                  return `
                    <button type="button" class="month-day-btn ${d === selDay ? "selected" : ""} ${hasEv ? "has-ev" : ""}" data-mday="${d}">
                      <span>${d}</span>
                      ${hasEv ? `<i class="month-ev-dot"></i>` : ""}
                    </button>
                  `;
                }).join("")}
              </div>
            </div>

            <div class="card" style="align-self:start;">
              <strong style="font-size:15px;display:block;margin-bottom:4px;">${selDay} ${months[mIdx]} 2027</strong>
              <p style="font-size:12px;color:var(--text-secondary);margin-bottom:12px;">Catat agenda, ujian, atau pengingat di tanggal ini</p>

              <div style="display:flex;flex-direction:column;gap:7px;margin-bottom:12px;">
                ${dayDeadlines.map(dl => `
                  <div class="ci-row" style="cursor:default;">
                    <span class="prio-badge prio-${dl.priority.toLowerCase()}">${dl.priority}</span>
                    <span class="ci-text">${esc(dl.title)}</span>
                  </div>
                `).join("")}
                ${dayEvents.map((ev, i) => `
                  <div class="ci-row" style="cursor:default;">
                    <span style="color:var(--rose-600);font-weight:800;">•</span>
                    <span class="ci-text">${esc(ev)}</span>
                    <button type="button" class="mini-act-btn" data-mo-edit="${i}">Edit</button>
                    <button type="button" class="mini-act-btn danger" data-mo-del="${i}">×</button>
                  </div>
                `).join("")}
                ${!dayDeadlines.length && !dayEvents.length ? `<span style="font-size:12px;color:var(--text-muted);">Belum ada agenda di tanggal ini.</span>` : ""}
              </div>

              <form id="mo-add-form" style="display:flex;gap:7px;">
                <input id="mo-ev-inp" class="mini-input" placeholder="Tambah agenda tanggal ${selDay}..." required />
                <button type="submit" class="pill-btn brand">+</button>
              </form>
            </div>
          </div>
        </div>
      `,
      bind(el, app) {
        el.querySelector("#mo-back").addEventListener("click", () => app.navigate("home"));
        el.querySelector("#mo-open-year")?.addEventListener("click", () => app.navigate("year"));
        el.querySelector("#mo-prev").addEventListener("click", () => {
          Store.update(s => { s.calendar2027.selectedMonth = (mIdx + 11) % 12; s.calendar2027.selectedDay = 1; });
          app.render(true);
        });
        el.querySelector("#mo-next").addEventListener("click", () => {
          Store.update(s => { s.calendar2027.selectedMonth = (mIdx + 1) % 12; s.calendar2027.selectedDay = 1; });
          app.render(true);
        });
        el.querySelectorAll("[data-mday]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.calendar2027.selectedDay = Number(btn.dataset.mday); });
            app.render(true);
          });
        });
        el.querySelector("#mo-add-form").addEventListener("submit", e => {
          e.preventDefault();
          const val = el.querySelector("#mo-ev-inp").value.trim();
          if (!val) return;
          Store.update(s => {
            s.calendar2027.events[selectedKey] = s.calendar2027.events[selectedKey] || [];
            s.calendar2027.events[selectedKey].push(val);
          });
          app.toast("📅 Agenda ditambahkan!");
          app.render(true);
        });
        el.querySelectorAll("[data-mo-edit]").forEach(btn => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.dataset.moEdit);
            const cur = (Store.get().calendar2027.events[selectedKey] || [])[idx] || "";
            app.openModal(`
              <h3 style="font-size:17px;font-weight:700;margin-bottom:12px;">Edit Agenda</h3>
              <form id="moe-form">
                <div class="field-group"><div class="field-input-wrap"><input id="moe-inp" value="${esc(cur)}" required /></div></div>
                <button type="submit" class="btn-primary">Simpan</button>
              </form>
            `, (mEl) => {
              mEl.querySelector("#moe-form").addEventListener("submit", ev => {
                ev.preventDefault();
                const val = mEl.querySelector("#moe-inp").value.trim();
                if (!val) return;
                Store.update(s => {
                  if (s.calendar2027.events[selectedKey]) s.calendar2027.events[selectedKey][idx] = val;
                });
                app.closeModal();
                app.toast("Agenda diperbarui!");
                app.render(true);
              });
            });
          });
        });
        el.querySelectorAll("[data-mo-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.dataset.moDel);
            Store.update(s => {
              if (s.calendar2027.events[selectedKey]) s.calendar2027.events[selectedKey].splice(idx, 1);
            });
            app.render(true);
          });
        });
      }
    };
  };

  /* =========================================================================
     4. YEAR 2027 VIEW (Photo 1 Sidebar: Year)
     ========================================================================= */
  window.Notesy.Screens.year = () => {
    const { Icons, Store } = window.Notesy;
    const state = Store.get();
    const roadmap = state.goals2027?.roadmap || [];
    const doneCnt = roadmap.filter(r => r.done).length;
    const pct = Math.round((doneCnt / Math.max(1, roadmap.length)) * 100);

    return {
      activeTab: "year",
      html: `
        <div class="screen">
          <div class="sub-header">
            <button class="icon-btn" id="yr-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
            <div class="sub-header-titles">
              <h1>Year 2027 Overview</h1>
              <p>Peta 12 bulan lengkap • Klik bulan mana saja untuk buka kalender bulanan</p>
            </div>
            <span class="ws-tag" style="margin:0;font-size:12px;">${doneCnt}/12 selesai (${pct}%)</span>
          </div>

          <div class="roadmap-grid">
            ${roadmap.map((rm, idx) => {
              const prefix = `2027-${String(idx + 1).padStart(2, "0")}-`;
              const evCount = Object.entries(state.calendar2027?.events || {}).reduce((acc, [k, arr]) => acc + (k.startsWith(prefix) ? arr.length : 0), 0);
              return `
                <div class="card year-month-card ${rm.done ? "is-done" : ""}">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                    <strong style="font-size:15px;color:var(--rose-600);">${String(idx + 1).padStart(2, "0")} · ${esc(rm.month)}</strong>
                    <button type="button" class="check-box ${rm.done ? "checked" : ""}" data-yr-done="${rm.id}">${Icons.get("check", 12, 2.8)}</button>
                  </div>
                  <p style="font-size:12px;font-weight:600;line-height:1.4;margin-bottom:6px;">${esc(rm.focus)}</p>
                  <span style="font-size:11px;color:var(--text-secondary);display:block;margin-bottom:10px;">🎯 ${esc(rm.output)}</span>
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span class="ws-tag" style="margin:0;">${evCount} agenda</span>
                    <button type="button" class="section-link" data-yr-open-mo="${idx}" style="font-size:11.5px;">Buka bulan ›</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `,
      bind(el, app) {
        el.querySelector("#yr-back").addEventListener("click", () => app.navigate("home"));
        el.querySelectorAll("[data-yr-done]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const r = s.goals2027.roadmap.find(x => x.id === btn.dataset.yrDone);
              if (r) r.done = !r.done;
            });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-yr-open-mo]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              s.calendar2027.selectedMonth = Number(btn.dataset.yrOpenMo);
              s.calendar2027.selectedDay = 1;
            });
            app.navigate("month");
          });
        });
      }
    };
  };

  /* =========================================================================
     5. STANDALONE VISION BOARD (Photo 3 Exact: +Add photos, +Text tile,
        Save as phone wallpaper PNG, Ready-made tiles & 8 Physical "my folders"!)
     ========================================================================= */
  window.Notesy.Screens.vision = () => {
    const { Icons, Store } = window.Notesy;
    const state = Store.get();
    const tiles = state.goals2027?.visionBoard || [];
    const folders = state.visionFolders || [];

    const readyMade = [
      "2027 is magnetic",
      "Soft life, strong mind",
      "Healthy, wealthy & wise",
      "Say yes to new adventures",
      "I am becoming her",
      "Glow up era",
      "Peace over everything",
      "Make it happen",
      "Romanticize your life",
      "Main character energy"
    ];

    return {
      activeTab: "vision",
      html: `
        <div class="screen">
          <div class="sub-header">
            <button class="icon-btn" id="vs-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
            <div class="sub-header-titles">
              <h1>Vision Board</h1>
              <p>Picture your 2027 — upload foto, Ready-made tiles & 8 life folders</p>
            </div>
          </div>

          <!-- Top Action Row (Photo 3!) -->
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;">
            <label class="pill-btn brand" style="cursor:pointer;">
              ${Icons.get("image", 14)} + Add photos
              <input id="vb-photo-inp" type="file" accept="image/*" style="display:none;" />
            </label>
            <button class="pill-btn" id="vb-add-text">${Icons.get("plus", 14)} Text tile</button>
            <button class="pill-btn" id="vb-save-wall">${Icons.get("download", 14)} Save as phone wallpaper</button>
          </div>

          <!-- Asymmetric Bento Visual Mosaic (Photo 3!) -->
          <div class="vb-mosaic">
            ${tiles.map((v, idx) => {
              const spanClass = idx === 0 ? "vb-wide" : idx === 2 ? "vb-tall" : idx === 5 ? "vb-wide" : "";
              const bgStyle = v.image
                ? `background-image:linear-gradient(180deg, rgba(40,10,20,0.12) 0%, rgba(40,10,20,0.62) 100%), url('${v.image}');background-size:cover;background-position:center;color:#fff;`
                : `background:${v.gradient};`;
              return `
                <div class="vision-card vb-tile ${spanClass}" style="${bgStyle}">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span class="vision-folder">${esc(v.folder)}</span>
                    <button type="button" class="vision-del" data-vb2-del="${v.id}" title="Hapus">×</button>
                  </div>
                  ${!v.image ? `<div class="vision-emoji">${esc(v.emoji || "✨")}</div>` : `<div style="flex:1;"></div>`}
                  <div>
                    <strong style="${v.image ? "color:#fff;text-shadow:0 2px 10px rgba(0,0,0,0.4);" : ""}">${esc(v.title)}</strong>
                    <p style="${v.image ? "color:rgba(255,255,255,0.92);" : ""}">${esc(v.caption)}</p>
                  </div>
                </div>
              `;
            }).join("")}
          </div>

          <!-- Ready-Made Tiles (Photo 3!) -->
          <div class="card" style="margin:18px 0;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:6px;">
              <strong style="font-size:15px;">Ready-made tiles</strong>
              <span style="font-size:11.5px;color:var(--text-muted);">no photo? tap a phrase to add it instantly</span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:7px;">
              ${readyMade.map(phrase => `
                <button type="button" class="ready-tile-pill" data-ready-phrase="${esc(phrase)}">+ ${esc(phrase)}</button>
              `).join("")}
            </div>
          </div>

          <!-- 8 Physical Tabbed Folders: "my folders" (Photo 3!) -->
          <div class="card">
            <span style="font-size:10.5px;font-weight:800;letter-spacing:0.08em;color:var(--text-muted);display:block;">EVERY PART OF YOUR LIFE</span>
            <h2 style="font-size:22px;font-weight:700;margin:2px 0 4px;">my folders</h2>
            <p style="font-size:12px;color:var(--text-secondary);margin-bottom:16px;">Each area of your life has its own folder. Open one to see and add your goals and dreams inside.</p>

            <div class="life-folders-grid">
              ${folders.map(f => {
                const cnt = (f.notes || []).length;
                const preview = cnt ? f.notes[0] : "open me...";
                return `
                  <button type="button" class="life-folder" data-open-folder="${f.id}">
                    <span class="lf-tab" style="background:${f.color};"></span>
                    <span class="lf-paper">${esc(preview)}</span>
                    <span class="lf-body" style="background:linear-gradient(155deg,${f.color} 0%, ${f.color}dd 100%);">
                      <span class="lf-top">
                        <span>${esc(f.num)}</span>
                        <span>${cnt ? `${cnt} ${cnt > 1 ? "notes" : "note"}` : "empty"}</span>
                      </span>
                      <strong>${esc(f.name)}</strong>
                    </span>
                  </button>
                `;
              }).join("")}
            </div>
          </div>
        </div>
      `,
      bind(el, app) {
        el.querySelector("#vs-back").addEventListener("click", () => app.navigate("home"));

        const grads = [
          "linear-gradient(135deg, #F7C5CD 0%, #B87BA8 100%)",
          "linear-gradient(135deg, #A7E0D3 0%, #6B94C6 100%)",
          "linear-gradient(135deg, #F5E9D0 0%, #E09C82 100%)",
          "linear-gradient(135deg, #F2B8C6 0%, #8C4A7A 100%)",
          "linear-gradient(135deg, #DCE7F9 0%, #A98CC7 100%)"
        ];

        // Real Photo Upload -> Compressed Data URL
        el.querySelector("#vb-photo-inp").addEventListener("change", (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            const img = new Image();
            img.onload = () => {
              const maxW = 720;
              const scale = Math.min(1, maxW / img.width);
              const c = document.createElement("canvas");
              c.width = Math.round(img.width * scale);
              c.height = Math.round(img.height * scale);
              c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
              const dataUrl = c.toDataURL("image/jpeg", 0.78);
              Store.update(s => {
                s.goals2027.visionBoard.unshift({
                  id: "vb" + Date.now(),
                  title: file.name.replace(/\.[^.]+$/, "").slice(0, 28) || "My Vision",
                  caption: "2027 Vision Photo",
                  folder: "Personal",
                  emoji: "✨",
                  gradient: grads[0],
                  image: dataUrl
                });
              });
              window.Notesy.Motion?.burst(window.innerWidth / 2, window.innerHeight * 0.3, "gold", 24);
              app.toast("🖼️ Foto ditambahkan ke Vision Board!");
              app.render(true);
            };
            img.src = String(reader.result || "");
          };
          reader.readAsDataURL(file);
        });

        // Add Text Tile Modal
        el.querySelector("#vb-add-text").addEventListener("click", () => {
          app.openModal(`
            <h3 style="font-size:18px;font-weight:700;margin-bottom:12px;">Tambah Text Tile</h3>
            <form id="vbt-form">
              <div class="field-group"><label class="field-label">Judul / Afirmasi</label><div class="field-input-wrap"><input id="vbt-title" placeholder="e.g. A home full of light" required /></div></div>
              <div class="field-group"><label class="field-label">Deskripsi Singkat</label><div class="field-input-wrap"><input id="vbt-cap" placeholder="Makna untuk 2027-mu..." /></div></div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div class="field-group"><label class="field-label">Folder</label><div class="field-input-wrap"><select id="vbt-folder" style="width:100%;border:none;background:transparent;font-weight:600;color:var(--text-primary);"><option>Career</option><option>Money</option><option>Travel</option><option>Health</option><option>Home</option><option>Me</option><option>Love</option><option>Study</option></select></div></div>
                <div class="field-group"><label class="field-label">Emoji</label><div class="field-input-wrap"><input id="vbt-emoji" value="✨" /></div></div>
              </div>
              <button type="submit" class="btn-primary">Tambahkan ke Board</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#vbt-form").addEventListener("submit", e => {
              e.preventDefault();
              Store.update(s => {
                s.goals2027.visionBoard.unshift({
                  id: "vb" + Date.now(),
                  title: mEl.querySelector("#vbt-title").value.trim(),
                  caption: mEl.querySelector("#vbt-cap").value.trim() || "2027 Intention",
                  folder: mEl.querySelector("#vbt-folder").value,
                  emoji: mEl.querySelector("#vbt-emoji").value.trim() || "✨",
                  gradient: grads[s.goals2027.visionBoard.length % grads.length]
                });
              });
              app.closeModal();
              app.toast("✨ Text tile ditambahkan!");
              app.render(true);
            });
          });
        });

        // Click Ready-Made Tile Pill -> Instant Add!
        el.querySelectorAll("[data-ready-phrase]").forEach(btn => {
          btn.addEventListener("click", () => {
            const phrase = btn.dataset.readyPhrase;
            Store.update(s => {
              s.goals2027.visionBoard.unshift({
                id: "vb" + Date.now(),
                title: phrase,
                caption: "Ready-made 2027 affirmation",
                folder: "Me",
                emoji: "🌸",
                gradient: grads[s.goals2027.visionBoard.length % grads.length]
              });
            });
            window.Notesy.Motion?.burstFromEl(btn, "cherry", 18);
            window.Notesy.Themes?.playPop(650);
            app.toast(`✨ "${phrase}" ditambahkan ke Vision Board!`);
            app.render(true);
          });
        });

        // Save as Phone Wallpaper (Real 1080x1920 PNG Export via Canvas!)
        el.querySelector("#vb-save-wall").addEventListener("click", () => {
          const c = document.createElement("canvas");
          c.width = 1080;
          c.height = 1920;
          const ctx = c.getContext("2d");
          const bg = ctx.createLinearGradient(0, 0, 1080, 1920);
          bg.addColorStop(0, "#FDF4F5");
          bg.addColorStop(0.5, "#F7D6DE");
          bg.addColorStop(1, "#5B000A");
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, 1080, 1920);

          ctx.fillStyle = "#5B000A";
          ctx.font = "700 68px Poppins, sans-serif";
          ctx.fillText("My 2027 Vision", 84, 170);
          ctx.font = "500 30px Poppins, sans-serif";
          ctx.fillStyle = "#8B1529";
          ctx.fillText("Notesy • Dream big, start small, act now.", 84, 226);

          const list = Store.get().goals2027.visionBoard.slice(0, 6);
          const cardColors = ["#F4B6BF", "#FCE4DF", "#E8EBF4", "#F5E9D0", "#DA6C81", "#8C2743"];
          list.forEach((v, i) => {
            const col = i % 2;
            const row = Math.floor(i / 2);
            const x = 84 + col * 470;
            const y = 290 + row * 480;
            ctx.fillStyle = cardColors[i % cardColors.length];
            ctx.beginPath();
            ctx.roundRect(x, y, 440, 440, 40);
            ctx.fill();
            ctx.fillStyle = i >= 4 ? "#FFF8F6" : "#5B000A";
            ctx.font = "72px sans-serif";
            ctx.fillText(v.emoji || "✨", x + 36, y + 110);
            ctx.font = "700 34px Poppins, sans-serif";
            ctx.fillText((v.title || "").slice(0, 22), x + 36, y + 310);
            ctx.font = "400 24px Poppins, sans-serif";
            ctx.fillText((v.caption || "").slice(0, 32), x + 36, y + 360);
          });

          const a = document.createElement("a");
          a.href = c.toDataURL("image/png");
          a.download = "notesy-2027-vision-wallpaper.png";
          a.click();
          window.Notesy.Motion?.burst(window.innerWidth / 2, window.innerHeight * 0.35, "gold", 28);
          app.toast("📱 Wallpaper 2027 berhasil diunduh!");
        });

        el.querySelectorAll("[data-vb2-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.goals2027.visionBoard = s.goals2027.visionBoard.filter(v => v.id !== btn.dataset.vb2Del); });
            app.toast("Tile dihapus");
            app.render(true);
          });
        });

        // Open any of the 8 Physical Life Folders!
        el.querySelectorAll("[data-open-folder]").forEach(btn => {
          btn.addEventListener("click", () => {
            const fid = btn.dataset.openFolder;
            const openFolderModal = () => {
              const f = Store.get().visionFolders.find(x => x.id === fid);
              if (!f) return;
              app.openModal(`
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
                  <div>
                    <span class="ws-tag" style="margin-bottom:4px;background:${f.color};color:#fff;">Folder ${esc(f.num)}</span>
                    <h3 style="font-size:21px;font-weight:700;text-transform:capitalize;">${esc(f.name)}</h3>
                  </div>
                  <button type="button" class="icon-btn" id="vf-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px;">
                  ${(f.notes || []).length ? f.notes.map((n, idx) => `
                    <div class="ci-row" style="cursor:default;">
                      <span style="color:var(--rose-600);font-weight:800;">•</span>
                      <span class="ci-text">${esc(n)}</span>
                      <button type="button" data-vf-del="${idx}" style="font-size:12px;color:var(--text-muted);">×</button>
                    </div>
                  `).join("") : `<p style="font-size:12.5px;color:var(--text-muted);">Folder ini masih kosong. Tambahkan impian atau goal pertamamu!</p>`}
                </div>
                <form id="vf-add-form" style="display:flex;gap:8px;">
                  <input id="vf-inp" class="mini-input" placeholder="Tambah goal / mimpi ke folder ${esc(f.name)}..." required />
                  <button type="submit" class="pill-btn brand">Tambah</button>
                </form>
              `, (mEl) => {
                mEl.querySelector("#vf-close")?.addEventListener("click", () => { app.closeModal(); app.render(true); });
                mEl.querySelector("#vf-add-form").addEventListener("submit", e => {
                  e.preventDefault();
                  const val = mEl.querySelector("#vf-inp").value.trim();
                  if (!val) return;
                  Store.update(s => {
                    const target = s.visionFolders.find(x => x.id === fid);
                    if (target) target.notes.push(val);
                  });
                  window.Notesy.Themes?.playPop(650);
                  openFolderModal();
                });
                mEl.querySelectorAll("[data-vf-del]").forEach(dBtn => {
                  dBtn.addEventListener("click", () => {
                    Store.update(s => {
                      const target = s.visionFolders.find(x => x.id === fid);
                      if (target) target.notes.splice(Number(dBtn.dataset.vfDel), 1);
                    });
                    openFolderModal();
                  });
                });
              });
            };
            openFolderModal();
          });
        });
      }
    };
  };
})();
