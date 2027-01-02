/* 2027 Life OS Core Screens (Notion 2027 Life Dashboard + Video 1 + Video 2)
   1. Daily Check-in (3 Mood Modes, Energy/Mood, Top 3, Deadlines/Task Tracker 2027, Stickers & Close Day)
   2. Goals, 2027 Annual Roadmap & Vision Board
   3. Academic & Career Hub, Daily Learning Tracker, Skill Roadmap & Projects Portfolio */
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
     1. DAILY CHECK-IN & TASK TRACKER 2027 (Auto-Saved Per Date + Calendar)
     ========================================================================= */
  window.Notesy.Screens.checkin = () => {
    const { Icons, Store } = window.Notesy;
    const state = Store.get();
    const ci = state.checkin;
    const now = new Date();
    const todayISO = Store.getTodayISO(now);
    const selectedKey = ci.selectedDateKey || todayISO;
    const isSelectedToday = selectedKey === todayISO;
    const isPastDay = selectedKey < todayISO;
    const selLabel = Store.formatISODateID(selectedKey);

    const dayData = Store.getCheckinDayView(selectedKey);
    const mode = dayData.mode || ci.mode || "good";
    const planList = (dayData.plans && dayData.plans[mode]) || [];
    const planDone = planList.filter(i => i.done).length;
    const planPct = planList.length ? Math.round((planDone / planList.length) * 100) : 0;

    const modeMeta = {
      good: { title: "Good Mood — Productive Day", badge: "Full Rhythm", desc: "Energi stabil: jalankan rutinitas penuh dengan fokus & istirahat seimbang.", emoji: "☀️" },
      bad: { title: "Bad Mood / Low Energy", badge: "Core Survival", desc: "Energi rendah: cukup selesaikan hal-hal paling esensial tanpa rasa bersalah.", emoji: "🌧️" },
      free: { title: "Free Day — Deep Work", badge: "Flexible Blocks", desc: "Hari bebas: olahraga pagi, deep work, belajar santai & waktu untuk diri sendiri.", emoji: "🌿" }
    };
    const activeMeta = modeMeta[mode];

    // Month calendar grid for Daily Check-in history
    const viewYear = Number.isInteger(ci.viewYear) ? ci.viewYear : Number(selectedKey.slice(0, 4)) || now.getFullYear();
    const viewMonth = Number.isInteger(ci.viewMonth) ? ci.viewMonth : (Number(selectedKey.slice(5, 7)) - 1);
    const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    const weekDays = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
    const pad2 = n => String(n).padStart(2, "0");
    const firstDow = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const calCells = [];
    for (let i = 0; i < firstDow; i++) calCells.push(null);
    let loggedDaysInMonth = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${viewYear}-${pad2(viewMonth + 1)}-${pad2(d)}`;
      const stats = Store.getCheckinDayStats(iso);
      if (stats.hasData) loggedDaysInMonth++;
      calCells.push({ d, iso, stats });
    }

    const shiftISODate = (iso, deltaDays) => {
      const [y, m, d] = iso.split("-").map(Number);
      return Store.getTodayISO(new Date(y, m - 1, d + deltaDays));
    };

    const allStickers = ["✨", "🌷", "💧", "📚", "🔥", "🧘‍♀️", "🍓", "💻", "🌙", "🏅", "☕", "🎯"];
    const deadlines = state.deadlines || [];
    const dlAreaFilter = ci.dlAreaFilter || "Semua";
    const visibleDeadlines = dlAreaFilter === "Semua" ? deadlines : deadlines.filter(d => d.area === dlAreaFilter);
    const activeDeadlines = deadlines.filter(d => !d.done);
    const closedDone = (dayData.closingChecklist || []).filter(c => c.done).length;

    return {
      activeTab: "checkin",
      html: `
        <div class="screen">
          <div class="sub-header">
            <button class="icon-btn" id="ci-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
            <div class="sub-header-titles">
              <h1>Daily Check-in & Deadlines</h1>
              <p>Tersimpan otomatis per hari • <span data-live-clock>${Store.formatTimeNow()}</span></p>
            </div>
            <button class="pill-btn brand" id="ci-add-dl">${Icons.get("plus", 14, 2.4)} Deadline</button>
          </div>

          <!-- Per-Day Date Bar (No Manual Reset Needed!) -->
          <div class="card ci-date-bar" style="margin-bottom:14px;">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:space-between;">
              <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
                <button type="button" class="icon-btn ci-nav-arrow" id="ci-prev-day" aria-label="Hari sebelumnya" title="Hari sebelumnya">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
                </button>
                <div>
                  <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                    <strong style="font-size:15px;">📅 ${esc(selLabel)}</strong>
                    <span class="ws-tag" style="margin:0;">${isSelectedToday ? "Hari Ini" : isPastDay ? "Riwayat" : "Mendatang"}</span>
                  </div>
                  <span style="font-size:11.5px;color:var(--text-secondary);">Setiap tanggal punya catatan sendiri — besok otomatis mulai segar tanpa perlu reset</span>
                </div>
                <button type="button" class="icon-btn ci-nav-arrow" id="ci-next-day" aria-label="Hari berikutnya" title="Hari berikutnya">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                </button>
              </div>
              ${!isSelectedToday ? `<button type="button" class="pill-btn brand" id="ci-jump-today" style="font-size:11.5px;">Kembali ke Hari Ini</button>` : `<span style="font-size:11.5px;font-weight:700;color:var(--emerald-600);">✓ Auto-simpan per hari</span>`}
            </div>
          </div>

          <!-- 3 Mutually Exclusive Daily Modes (Per Selected Date) -->
          <div class="mode-switch-grid">
            ${["good", "bad", "free"].map(m => {
              const info = modeMeta[m];
              const list = (dayData.plans && dayData.plans[m]) || [];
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

          <!-- Main Grid: Checklist Left + Calendar & Daily Setup Right -->
          <div class="bento-2col" style="margin-bottom:16px;">
            <div class="card">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;gap:8px;">
                <div>
                  <strong style="font-size:15px;">${activeMeta.emoji} ${activeMeta.title}</strong>
                  <p style="font-size:12px;color:var(--text-secondary);margin-top:2px;">${activeMeta.desc}</p>
                </div>
                <span class="ws-tag" style="margin:0;font-size:11.5px;flex-shrink:0;">${planPct}% (${planDone}/${planList.length})</span>
              </div>
              <div class="bar-track" style="height:9px;margin-bottom:14px;">
                <div class="bar-fill" style="width:${planPct}%;background:var(--grad-brand);"></div>
              </div>

              <div class="ci-checklist">
                ${planList.length ? planList.map(item => `
                  <div class="ci-row ${item.done ? "is-done" : ""}" data-ci-item="${item.id}">
                    <span class="check-box ${item.done ? "checked" : ""}">${Icons.get("check", 12, 2.8)}</span>
                    <span class="ci-time">${esc(item.time)}</span>
                    <span class="ci-text">${esc(item.text)}</span>
                    <span class="ci-row-actions">
                      <button type="button" class="mini-act-btn" data-ci-edit="${item.id}">Edit</button>
                      <button type="button" class="mini-act-btn danger" data-ci-del="${item.id}">×</button>
                    </span>
                  </div>
                `).join("") : `<p style="font-size:12.5px;color:var(--text-secondary);padding:10px 4px;">Belum ada aktivitas di fase ini. Klik "+ Tambah Aktivitas" di bawah.</p>`}
              </div>

              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:12px;flex-wrap:wrap;">
                <button class="pill-btn brand" id="ci-add-plan-item" style="font-size:11.5px;">${Icons.get("plus", 13)} Tambah Aktivitas</button>
                <span style="font-size:11px;color:var(--text-muted);">Edit/tambah item otomatis berlaku untuk hari berikutnya</span>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:14px;">
              <!-- Interactive Daily Check-in History Calendar -->
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;gap:8px;">
                  <button type="button" class="icon-btn ci-nav-arrow sm" id="ci-cal-prev" aria-label="Bulan sebelumnya" title="Bulan sebelumnya">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
                  </button>
                  <div style="text-align:center;">
                    <strong style="font-size:14.5px;display:block;">Kalender Check-in</strong>
                    <span style="font-size:11.5px;color:var(--text-secondary);">${monthNames[viewMonth]} ${viewYear} • ${loggedDaysInMonth} hari tercatat</span>
                  </div>
                  <button type="button" class="icon-btn ci-nav-arrow sm" id="ci-cal-next" aria-label="Bulan berikutnya" title="Bulan berikutnya">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                  </button>
                </div>
                <div class="cal-grid">
                  ${weekDays.map(w => `<div class="cal-head">${w}</div>`).join("")}
                  ${calCells.map(cell => {
                    if (!cell) return `<div class="cal-day muted" style="pointer-events:none;opacity:0;"></div>`;
                    const isSel = selectedKey === cell.iso;
                    const isTod = todayISO === cell.iso;
                    const st = cell.stats;
                    const cls = st.closed || st.pct >= 100 ? "ci-cal-complete" : st.hasData ? "ci-cal-partial" : "";
                    const tip = st.hasData ? `${st.done}/${st.total} (${st.pct}%)${st.closed ? " • Hari ditutup" : ""}` : "Belum ada check-in";
                    return `
                      <button type="button" class="cal-day ${st.hasData ? "has-entry" : ""} ${cls} ${isSel ? "selected" : ""}" data-ci-date="${cell.iso}" title="${tip}" style="${isTod && !isSel ? "border:1.5px solid var(--rose-500);" : ""}">
                        <span>${cell.d}</span>
                        ${st.hasData ? `<span class="ci-cal-dot ${st.closed || st.pct >= 100 ? "done" : "part"}"></span>` : ""}
                      </button>
                    `;
                  }).join("")}
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;padding-top:9px;border-top:1px solid var(--border-subtle);font-size:11px;color:var(--text-secondary);gap:8px;flex-wrap:wrap;">
                  <span><i class="ci-legend-dot part"></i> Sebagian • <i class="ci-legend-dot done"></i> 100% / Selesai</span>
                  <button type="button" class="mini-act-btn" id="ci-cal-today">Hari Ini</button>
                </div>
              </div>

              <!-- Daily Setup & Energy/Mood -->
              <div class="card">
                <strong style="font-size:15px;display:block;margin-bottom:10px;">Daily Setup & Top 3 Priorities</strong>
                <div class="field-group" style="margin-bottom:10px;">
                  <label class="field-label">Fokus Utama (${esc(selLabel)})</label>
                  <div class="field-input-wrap" style="height:40px;">
                    <input id="ci-focus-inp" value="${esc(dayData.dayFocus)}" placeholder="1 hal paling penting hari ini..." />
                  </div>
                </div>

                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;">
                  <div class="grade-slider-row">
                    <div><span>Energi Pagi</span><strong id="ci-energy-val">${dayData.energy}/5</strong></div>
                    <input type="range" id="ci-energy-sl" min="1" max="5" value="${dayData.energy}" />
                  </div>
                  <div class="grade-slider-row">
                    <div><span>Mood</span><strong id="ci-mood-val">${dayData.moodScore}/5</strong></div>
                    <input type="range" id="ci-mood-sl" min="1" max="5" value="${dayData.moodScore}" />
                  </div>
                </div>

                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <span style="font-size:12px;font-weight:700;color:var(--text-secondary);">Top Priorities</span>
                  <button type="button" class="mini-act-btn" id="ci-add-tp">+ Priority</button>
                </div>
                <div style="display:flex;flex-direction:column;gap:7px;">
                  ${(dayData.topPriorities || []).map(tp => `
                    <div class="ci-row ${tp.done ? "is-done" : ""}" data-tp-toggle="${tp.id}">
                      <span class="check-box ${tp.done ? "checked" : ""}">${Icons.get("check", 12, 2.8)}</span>
                      <span class="ws-tag" style="margin:0;">${esc(tp.level)}</span>
                      <span class="ci-text">${esc(tp.text)}</span>
                      <span class="ci-row-actions">
                        <button type="button" class="mini-act-btn" data-tp-edit="${tp.id}">Edit</button>
                        <button type="button" class="mini-act-btn danger" data-tp-del="${tp.id}">×</button>
                      </span>
                    </div>
                  `).join("")}
                </div>
              </div>

              <!-- Stickers of the Day -->
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <strong style="font-size:14.5px;">Stickers of the Day</strong>
                  <span style="font-size:11px;color:var(--text-muted);">${(dayData.stickers || []).length} dipilih</span>
                </div>
                <div class="sticker-grid">
                  ${allStickers.map(st => {
                    const active = (dayData.stickers || []).includes(st);
                    return `<button type="button" class="sticker-btn ${active ? "active" : ""}" data-sticker="${st}">${st}</button>`;
                  }).join("")}
                </div>
              </div>

              <!-- Close Your Day -->
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                  <strong style="font-size:14.5px;">Close Your Day</strong>
                  <span style="display:inline-flex;align-items:center;gap:6px;">
                    <span class="ws-tag" style="margin:0;">${closedDone}/${(dayData.closingChecklist || []).length} siap</span>
                    <button type="button" class="mini-act-btn" id="ci-add-close-chk">+ Item</button>
                  </span>
                </div>
                <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px;">
                  ${(dayData.closingChecklist || []).map(c => `
                    <div class="ci-row ${c.done ? "is-done" : ""}" data-close-chk="${c.id}">
                      <span class="check-box ${c.done ? "checked" : ""}">${Icons.get("check", 12, 2.8)}</span>
                      <span class="ci-text">${esc(c.text)}</span>
                      <button type="button" class="mini-act-btn danger" data-close-del="${c.id}">×</button>
                    </div>
                  `).join("")}
                </div>

                <div style="display:grid;gap:8px;margin-bottom:10px;">
                  <input class="mini-input" id="cd-best" value="${esc(dayData.closeDay?.bestMoment || "")}" placeholder="Best moment hari ini..." />
                  <input class="mini-input" id="cd-learn" value="${esc(dayData.closeDay?.learned || "")}" placeholder="Hal yang kupelajari hari ini..." />
                  <input class="mini-input" id="cd-tom" value="${esc(dayData.closeDay?.tomorrowWill || "")}" placeholder="Besok aku akan..." />
                </div>
                <button class="btn-primary" id="btn-close-day" style="height:42px;font-size:13px;">
                  ${dayData.closeDay?.closed ? "✨ Hari Sudah Ditutup — Buka Lagi" : "🌙 Close My Day"}
                </button>
              </div>
            </div>
          </div>

          <!-- Coming Up & Task Tracker 2027 -->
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
                    <div style="display:flex;gap:4px;justify-content:flex-end;margin-top:6px;">
                      <button type="button" class="mini-act-btn" data-dl-edit="${dl.id}">Edit</button>
                      <button type="button" class="mini-act-btn danger" data-dl-del="${dl.id}">Hapus</button>
                    </div>
                  </div>
                </div>
              `).join("") : `<p style="font-size:12.5px;color:var(--text-secondary);text-align:center;padding:14px;">Belum ada deadline di area "${esc(dlAreaFilter)}".</p>`}
            </div>
          </div>
        </div>
      `,
      bind(el, app) {
        const selectDay = (iso) => {
          const [y, m] = iso.split("-").map(Number);
          Store.update(s => {
            s.checkin.selectedDateKey = iso;
            s.checkin.viewYear = y;
            s.checkin.viewMonth = m - 1;
          }, { skipCloudPush: true });
          app.render(true);
        };

        el.querySelector("#ci-back").addEventListener("click", () => app.navigate("home"));
        el.querySelector("#ci-prev-day")?.addEventListener("click", () => selectDay(shiftISODate(selectedKey, -1)));
        el.querySelector("#ci-next-day")?.addEventListener("click", () => selectDay(shiftISODate(selectedKey, 1)));
        el.querySelector("#ci-jump-today")?.addEventListener("click", () => selectDay(todayISO));
        el.querySelector("#ci-cal-today")?.addEventListener("click", () => selectDay(todayISO));

        el.querySelector("#ci-cal-prev")?.addEventListener("click", () => {
          Store.update(s => {
            let m = Number.isInteger(s.checkin.viewMonth) ? s.checkin.viewMonth : now.getMonth();
            let y = Number.isInteger(s.checkin.viewYear) ? s.checkin.viewYear : now.getFullYear();
            m -= 1;
            if (m < 0) { m = 11; y -= 1; }
            s.checkin.viewMonth = m;
            s.checkin.viewYear = y;
          }, { skipCloudPush: true });
          app.render(true);
        });

        el.querySelector("#ci-cal-next")?.addEventListener("click", () => {
          Store.update(s => {
            let m = Number.isInteger(s.checkin.viewMonth) ? s.checkin.viewMonth : now.getMonth();
            let y = Number.isInteger(s.checkin.viewYear) ? s.checkin.viewYear : now.getFullYear();
            m += 1;
            if (m > 11) { m = 0; y += 1; }
            s.checkin.viewMonth = m;
            s.checkin.viewYear = y;
          }, { skipCloudPush: true });
          app.render(true);
        });

        el.querySelectorAll("[data-ci-date]").forEach(btn => {
          btn.addEventListener("click", () => selectDay(btn.dataset.ciDate));
        });

        el.querySelectorAll("[data-ci-mode]").forEach(btn => {
          btn.addEventListener("click", () => {
            const nextMode = btn.dataset.ciMode;
            Store.update(s => {
              const d = Store.ensureCheckinDay(s.checkin, selectedKey);
              d.mode = nextMode;
              if (selectedKey >= todayISO) s.checkin.mode = nextMode;
            });
            app.toast(`Mode ${selLabel}: ${modeMeta[nextMode].title}`);
            app.render(true);
          });
        });

        el.querySelectorAll("[data-ci-item]").forEach(row => {
          row.addEventListener("click", (e) => {
            if (e.target.closest("[data-ci-edit]") || e.target.closest("[data-ci-del]")) return;
            Store.update(s => {
              const d = Store.ensureCheckinDay(s.checkin, selectedKey);
              const list = (d.plans && d.plans[d.mode || "good"]) || [];
              const it = list.find(x => x.id === row.dataset.ciItem);
              if (it) it.done = !it.done;
            });
            app.render(true);
          });
        });

        el.querySelectorAll("[data-ci-edit]").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const it = planList.find(x => x.id === btn.dataset.ciEdit);
            if (!it) return;
            app.openModal(`
              <h3 style="font-size:17px;font-weight:700;margin-bottom:12px;">Edit Aktivitas</h3>
              <form id="cie-form">
                <div class="field-group"><label class="field-label">Waktu</label><div class="field-input-wrap"><input id="cie-time" value="${esc(it.time)}" required /></div></div>
                <div class="field-group"><label class="field-label">Aktivitas</label><div class="field-input-wrap"><input id="cie-text" value="${esc(it.text)}" required /></div></div>
                <button type="submit" class="btn-primary">Simpan</button>
              </form>
            `, (mEl) => {
              mEl.querySelector("#cie-form").addEventListener("submit", ev => {
                ev.preventDefault();
                const time = mEl.querySelector("#cie-time").value.trim() || it.time;
                const text = mEl.querySelector("#cie-text").value.trim() || it.text;
                Store.update(s => {
                  const d = Store.ensureCheckinDay(s.checkin, selectedKey);
                  const mKey = d.mode || "good";
                  const t = (d.plans[mKey] || []).find(x => x.id === it.id);
                  if (t) { t.time = time; t.text = text; }
                  if (selectedKey >= todayISO) {
                    const tpl = Store.ensureCheckinTemplates(s.checkin);
                    const tt = (tpl.plans[mKey] || []).find(x => x.id === it.id);
                    if (tt) { tt.time = time; tt.text = text; }
                  }
                });
                app.closeModal();
                app.toast("Aktivitas diperbarui!");
                app.render(true);
              });
            });
          });
        });

        el.querySelectorAll("[data-ci-del]").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const id = btn.dataset.ciDel;
            Store.update(s => {
              const d = Store.ensureCheckinDay(s.checkin, selectedKey);
              const mKey = d.mode || "good";
              d.plans[mKey] = (d.plans[mKey] || []).filter(x => x.id !== id);
              if (selectedKey >= todayISO) {
                const tpl = Store.ensureCheckinTemplates(s.checkin);
                tpl.plans[mKey] = (tpl.plans[mKey] || []).filter(x => x.id !== id);
              }
            });
            app.toast("Aktivitas dihapus");
            app.render(true);
          });
        });

        el.querySelector("#ci-add-plan-item").addEventListener("click", () => {
          app.openModal(`
            <h3 style="font-size:17px;font-weight:700;margin-bottom:12px;">Tambah Aktivitas ke ${esc(activeMeta.title)}</h3>
            <form id="ci-add-form">
              <div class="field-group"><label class="field-label">Jam / Waktu</label><div class="field-input-wrap"><input id="ci-new-time" placeholder="e.g. 19.30–20.30" value="19.30" required /></div></div>
              <div class="field-group"><label class="field-label">Aktivitas</label><div class="field-input-wrap"><input id="ci-new-text" placeholder="e.g. Target belajar harian" required /></div></div>
              <button type="submit" class="btn-primary">Simpan Aktivitas</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#ci-add-form").addEventListener("submit", e => {
              e.preventDefault();
              const time = mEl.querySelector("#ci-new-time").value.trim() || "Fleksibel";
              const text = mEl.querySelector("#ci-new-text").value.trim();
              if (!text) return;
              Store.update(s => {
                const d = Store.ensureCheckinDay(s.checkin, selectedKey);
                const mKey = d.mode || "good";
                const newId = "ci" + Date.now();
                if (!d.plans[mKey]) d.plans[mKey] = [];
                d.plans[mKey].push({ id: newId, time, text, done: false });
                if (selectedKey >= todayISO) {
                  const tpl = Store.ensureCheckinTemplates(s.checkin);
                  if (!tpl.plans[mKey]) tpl.plans[mKey] = [];
                  tpl.plans[mKey].push({ id: newId, time, text, done: false });
                }
              });
              app.closeModal();
              app.toast("✨ Aktivitas ditambahkan!");
              app.render(true);
            });
          });
        });

        el.querySelector("#ci-add-tp")?.addEventListener("click", () => {
          app.openModal(`
            <h3 style="font-size:17px;font-weight:700;margin-bottom:12px;">Tambah Priority</h3>
            <form id="tp-add-form">
              <div class="field-group"><label class="field-label">Label (MIT / P2 / P3)</label><div class="field-input-wrap"><input id="tpa-lvl" value="P2" required /></div></div>
              <div class="field-group"><label class="field-label">Priority</label><div class="field-input-wrap"><input id="tpa-txt" placeholder="e.g. Finish summary notes" required /></div></div>
              <button type="submit" class="btn-primary">Simpan</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#tp-add-form").addEventListener("submit", ev => {
              ev.preventDefault();
              const level = mEl.querySelector("#tpa-lvl").value.trim() || "P2";
              const text = mEl.querySelector("#tpa-txt").value.trim();
              if (!text) return;
              Store.update(s => {
                const d = Store.ensureCheckinDay(s.checkin, selectedKey);
                const newId = "tp" + Date.now();
                d.topPriorities.push({ id: newId, level, text, done: false });
                if (selectedKey >= todayISO) {
                  Store.ensureCheckinTemplates(s.checkin).topPriorities.push({ id: newId, level, text, done: false });
                }
              });
              app.closeModal();
              app.toast("Priority ditambahkan!");
              app.render(true);
            });
          });
        });

        el.querySelectorAll("[data-tp-edit]").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const tp = (dayData.topPriorities || []).find(x => x.id === btn.dataset.tpEdit);
            if (!tp) return;
            app.openModal(`
              <h3 style="font-size:17px;font-weight:700;margin-bottom:12px;">Edit Priority</h3>
              <form id="tpe-form">
                <div class="field-group"><label class="field-label">Label</label><div class="field-input-wrap"><input id="tpe-lvl" value="${esc(tp.level)}" required /></div></div>
                <div class="field-group"><label class="field-label">Priority</label><div class="field-input-wrap"><input id="tpe-txt" value="${esc(tp.text)}" required /></div></div>
                <button type="submit" class="btn-primary">Simpan</button>
              </form>
            `, (mEl) => {
              mEl.querySelector("#tpe-form").addEventListener("submit", ev => {
                ev.preventDefault();
                const lvl = mEl.querySelector("#tpe-lvl").value.trim() || tp.level;
                const txt = mEl.querySelector("#tpe-txt").value.trim() || tp.text;
                Store.update(s => {
                  const d = Store.ensureCheckinDay(s.checkin, selectedKey);
                  const t = d.topPriorities.find(x => x.id === tp.id);
                  if (t) { t.level = lvl; t.text = txt; }
                  if (selectedKey >= todayISO) {
                    const tt = Store.ensureCheckinTemplates(s.checkin).topPriorities.find(x => x.id === tp.id);
                    if (tt) { tt.level = lvl; tt.text = txt; }
                  }
                });
                app.closeModal();
                app.toast("Priority diperbarui!");
                app.render(true);
              });
            });
          });
        });

        el.querySelectorAll("[data-tp-del]").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const id = btn.dataset.tpDel;
            Store.update(s => {
              const d = Store.ensureCheckinDay(s.checkin, selectedKey);
              d.topPriorities = d.topPriorities.filter(x => x.id !== id);
              if (selectedKey >= todayISO) {
                const tpl = Store.ensureCheckinTemplates(s.checkin);
                tpl.topPriorities = tpl.topPriorities.filter(x => x.id !== id);
              }
            });
            app.toast("Priority dihapus");
            app.render(true);
          });
        });

        el.querySelector("#ci-add-close-chk")?.addEventListener("click", () => {
          app.openModal(`
            <h3 style="font-size:17px;font-weight:700;margin-bottom:12px;">Tambah Checklist Penutup</h3>
            <form id="cc-add-form">
              <div class="field-group"><div class="field-input-wrap"><input id="cca-txt" placeholder="e.g. Rapikan meja belajar" required /></div></div>
              <button type="submit" class="btn-primary">Simpan</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#cc-add-form").addEventListener("submit", ev => {
              ev.preventDefault();
              const text = mEl.querySelector("#cca-txt").value.trim();
              if (!text) return;
              Store.update(s => {
                const d = Store.ensureCheckinDay(s.checkin, selectedKey);
                const newId = "cc" + Date.now();
                d.closingChecklist.push({ id: newId, text, done: false });
                if (selectedKey >= todayISO) {
                  Store.ensureCheckinTemplates(s.checkin).closingChecklist.push({ id: newId, text, done: false });
                }
              });
              app.closeModal();
              app.toast("Checklist ditambahkan!");
              app.render(true);
            });
          });
        });

        el.querySelectorAll("[data-close-del]").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const id = btn.dataset.closeDel;
            Store.update(s => {
              const d = Store.ensureCheckinDay(s.checkin, selectedKey);
              d.closingChecklist = d.closingChecklist.filter(x => x.id !== id);
              if (selectedKey >= todayISO) {
                const tpl = Store.ensureCheckinTemplates(s.checkin);
                tpl.closingChecklist = tpl.closingChecklist.filter(x => x.id !== id);
              }
            });
            app.toast("Checklist dihapus");
            app.render(true);
          });
        });

        el.querySelectorAll("[data-dl-edit]").forEach(btn => {
          btn.addEventListener("click", () => {
            const dl = Store.get().deadlines.find(d => d.id === btn.dataset.dlEdit);
            if (!dl) return;
            app.openModal(`
              <h3 style="font-size:17px;font-weight:700;margin-bottom:12px;">Edit Deadline</h3>
              <form id="dle-form">
                <div class="field-group"><label class="field-label">Judul</label><div class="field-input-wrap"><input id="dle-title" value="${esc(dl.title)}" required /></div></div>
                <div class="field-group"><label class="field-label">Next Action</label><div class="field-input-wrap"><input id="dle-next" value="${esc(dl.nextAction || "")}" /></div></div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                  <div class="field-group"><label class="field-label">Area</label><div class="field-input-wrap"><input id="dle-area" value="${esc(dl.area)}" required /></div></div>
                  <div class="field-group"><label class="field-label">Deadline</label><div class="field-input-wrap"><input id="dle-date" type="date" value="${esc(dl.deadline)}" required /></div></div>
                </div>
                <div class="field-group"><label class="field-label">Jam Pengingat</label><div class="field-input-wrap"><input id="dle-time" type="time" value="${esc(dl.remindTime || "08:00")}" /></div></div>
                <button type="submit" class="btn-primary">Simpan Perubahan</button>
              </form>
            `, (mEl) => {
              mEl.querySelector("#dle-form").addEventListener("submit", ev => {
                ev.preventDefault();
                Store.update(s => {
                  const t = s.deadlines.find(d => d.id === dl.id);
                  if (t) {
                    t.title = mEl.querySelector("#dle-title").value.trim() || t.title;
                    t.nextAction = mEl.querySelector("#dle-next").value.trim();
                    t.area = mEl.querySelector("#dle-area").value.trim() || t.area;
                    t.deadline = mEl.querySelector("#dle-date").value || t.deadline;
                    t.remindTime = mEl.querySelector("#dle-time")?.value || t.remindTime || "08:00";
                  }
                });
                app.closeModal();
                app.toast("Deadline diperbarui!");
                window.Notesy.Notifications?.checkScheduledAlerts();
                app.render(true);
              });
            });
          });
        });

        el.querySelector("#ci-focus-inp").addEventListener("input", (e) => {
          Store.update(s => { Store.ensureCheckinDay(s.checkin, selectedKey).dayFocus = e.target.value; });
        });
        const enSl = el.querySelector("#ci-energy-sl");
        const enVal = el.querySelector("#ci-energy-val");
        enSl.addEventListener("input", (e) => { if (enVal) enVal.textContent = `${e.target.value}/5`; });
        enSl.addEventListener("change", (e) => {
          Store.update(s => { Store.ensureCheckinDay(s.checkin, selectedKey).energy = Number(e.target.value); });
        });
        const moSl = el.querySelector("#ci-mood-sl");
        const moVal = el.querySelector("#ci-mood-val");
        moSl.addEventListener("input", (e) => { if (moVal) moVal.textContent = `${e.target.value}/5`; });
        moSl.addEventListener("change", (e) => {
          Store.update(s => { Store.ensureCheckinDay(s.checkin, selectedKey).moodScore = Number(e.target.value); });
        });

        el.querySelectorAll("[data-dl-filter]").forEach(ch => {
          ch.addEventListener("click", () => {
            Store.update(s => { s.checkin.dlAreaFilter = ch.dataset.dlFilter; });
            app.render(true);
          });
        });

        el.querySelectorAll("[data-tp-toggle]").forEach(row => {
          row.addEventListener("click", (e) => {
            if (e.target.closest("[data-tp-edit]") || e.target.closest("[data-tp-del]")) return;
            Store.update(s => {
              const d = Store.ensureCheckinDay(s.checkin, selectedKey);
              const tp = (d.topPriorities || []).find(x => x.id === row.dataset.tpToggle);
              if (tp) tp.done = !tp.done;
            });
            app.render(true);
          });
        });

        el.querySelectorAll("[data-sticker]").forEach(btn => {
          btn.addEventListener("click", () => {
            const st = btn.dataset.sticker;
            Store.update(s => {
              const d = Store.ensureCheckinDay(s.checkin, selectedKey);
              const list = d.stickers || [];
              d.stickers = list.includes(st) ? list.filter(x => x !== st) : [...list, st];
            });
            app.render(true);
          });
        });

        el.querySelectorAll("[data-close-chk]").forEach(row => {
          row.addEventListener("click", (e) => {
            if (e.target.closest("[data-close-del]")) return;
            Store.update(s => {
              const d = Store.ensureCheckinDay(s.checkin, selectedKey);
              const it = (d.closingChecklist || []).find(x => x.id === row.dataset.closeChk);
              if (it) it.done = !it.done;
            });
            app.render(true);
          });
        });

        el.querySelector("#cd-best").addEventListener("input", e => Store.update(s => { Store.ensureCheckinDay(s.checkin, selectedKey).closeDay.bestMoment = e.target.value; }));
        el.querySelector("#cd-learn").addEventListener("input", e => Store.update(s => { Store.ensureCheckinDay(s.checkin, selectedKey).closeDay.learned = e.target.value; }));
        el.querySelector("#cd-tom").addEventListener("input", e => Store.update(s => { Store.ensureCheckinDay(s.checkin, selectedKey).closeDay.tomorrowWill = e.target.value; }));

        el.querySelector("#btn-close-day").addEventListener("click", () => {
          let closedNow = false;
          Store.update(s => {
            const d = Store.ensureCheckinDay(s.checkin, selectedKey);
            d.closeDay.closed = !d.closeDay.closed;
            closedNow = d.closeDay.closed;
          });
          app.toast(closedNow ? "🌙 Good job today! Hari tersimpan di kalender." : "Hari dibuka kembali.");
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
          const defaultDlDate = Store.getTodayISO(new Date(Date.now() + 3 * 86400000));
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
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div class="field-group">
                  <label class="field-label">Tanggal Deadline</label>
                  <div class="field-input-wrap"><input id="dl-date" type="date" value="${defaultDlDate}" required /></div>
                </div>
                <div class="field-group">
                  <label class="field-label">Jam Pengingat</label>
                  <div class="field-input-wrap"><input id="dl-time" type="time" value="08:00" /></div>
                </div>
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
                  remindTime: mEl.querySelector("#dl-time")?.value || "08:00",
                  remind: true,
                  nextAction: mEl.querySelector("#dl-next").value.trim() || "Mulai 15 menit pertama",
                  progress: 0,
                  done: false
                });
              });
              app.closeModal();
              app.toast("Task Tracker 2027 diperbarui!");
              window.Notesy.Notifications?.checkScheduledAlerts();
              app.render(true);
            });
          });
        };

        el.querySelector("#ci-add-dl").addEventListener("click", openAddDeadline);
        el.querySelector("#ci-add-dl-inline").addEventListener("click", openAddDeadline);
      }
    };
  };

  /* Helper: compress uploaded photo to lightweight JPEG data URL for Vision Board */
  function compressImageFile(file, maxWidth = 640, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const scale = Math.min(1, maxWidth / (img.width || maxWidth));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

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
    const baseFolders = ["All", "Career", "Academic", "Money", "Health", "Travel", "Personal"];
    const extraFolders = Array.from(new Set((g.visionBoard || []).map(v => v.folder).filter(f => f && !baseFolders.includes(f))));
    const allFolders = [...baseFolders, ...extraFolders];

    return {
      activeTab: "goals",
      html: `
        <div class="screen">
          <div class="sub-header">
            <button class="icon-btn" id="gl-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
            <div class="sub-header-titles">
              <h1>Goals, Roadmap & Vision 2027</h1>
              <p>Semua visi, hasil utama, target kuartal, roadmap & vision board bisa diedit bebas</p>
            </div>
            <button class="pill-btn brand" id="gl-add-btn">
              ${Icons.get("plus", 14, 2.4)} ${tab === "vision" ? "Vision Card" : tab === "roadmap" ? "Ritme Belajar" : "Goal Baru"}
            </button>
          </div>

          <div class="day-hero" style="min-height:132px;padding:18px 22px;margin-bottom:16px;">
            ${Icons.heroLandscape(isDark)}
            <div class="hero-overlay"></div>
            <div class="hero-top">
              <div>
                <div class="hero-date-pill">${Icons.get("target", 12)} PUSAT KENDALI 2027 • GOALS & ROADMAP</div>
                <h2 style="font-size:26px;font-weight:700;line-height:1.15;">Dream big, start small, act now.</h2>
                <p class="hero-sub">Progres rata-rata goal: ${avgGoalPct}% • Roadmap selesai: ${rmDone}/${g.roadmap.length} bulan</p>
              </div>
            </div>
          </div>

          <div class="seg-tabs cols-3">
            <button class="seg-tab ${tab === "goals" ? "active" : ""}" data-gtab="goals">Goals & Kuartal</button>
            <button class="seg-tab ${tab === "roadmap" ? "active" : ""}" data-gtab="roadmap">Roadmap 2027 (${g.roadmap.length} Bln)</button>
            <button class="seg-tab ${tab === "vision" ? "active" : ""}" data-gtab="vision">Vision Board (${g.visionBoard.length})</button>
          </div>

          ${tab === "goals" ? `
            <div class="bento-2col" style="margin-bottom:16px;">
              <div class="card">
                <strong style="font-size:15px;display:block;margin-bottom:8px;">01 · Visi & Identitas 2027</strong>
                <div class="field-group" style="margin-bottom:8px;">
                  <label class="field-label">Tema 1 Kalimat</label>
                  <textarea class="mini-textarea" id="gl-theme" rows="2" placeholder="Tulis tema hidupmu di 2027...">${esc(g.themeSentence)}</textarea>
                </div>
                <div class="field-group" style="margin-bottom:12px;">
                  <label class="field-label">Identitas Diri 2027</label>
                  <textarea class="mini-textarea" id="gl-identity" rows="2" placeholder="Kamu ingin dikenal sebagai pribadi yang seperti apa?">${esc(g.identity)}</textarea>
                </div>

                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:7px;">
                  <div>
                    <strong style="font-size:13.5px;display:block;">Hasil Utama 2027 (${g.topOutcomes.length})</strong>
                    <span style="font-size:11px;color:var(--text-secondary);">Klik teks untuk langsung mengedit, atau tambah target baru</span>
                  </div>
                  <button type="button" class="pill-btn brand" id="btn-add-outcome" style="padding:5px 10px;font-size:11px;">
                    ${Icons.get("plus", 12, 2.5)} Tambah
                  </button>
                </div>
                <div style="display:flex;flex-direction:column;gap:7px;">
                  ${g.topOutcomes.length ? g.topOutcomes.map(o => `
                    <div class="outcome-edit-row ${o.done ? "is-done" : ""}">
                      <button type="button" class="check-box ${o.done ? "checked" : ""}" data-to-toggle="${o.id}" title="Tandai selesai">
                        ${Icons.get("check", 12, 2.8)}
                      </button>
                      <input type="text" class="inline-edit-input" data-to-edit="${o.id}" value="${esc(o.text)}" placeholder="Tulis hasil utama yang ingin dicapai..." />
                      <button type="button" class="mini-act-btn danger" data-to-del="${o.id}" title="Hapus">×</button>
                    </div>
                  `).join("") : `<p style="font-size:12px;color:var(--text-secondary);padding:8px;">Belum ada hasil utama. Klik "+ Tambah" untuk menuliskan target utamamu.</p>`}
                </div>
              </div>

              <div class="card">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
                  <div>
                    <strong style="font-size:15px;display:block;">02 · Peta Target per Kuartal</strong>
                    <span style="font-size:11px;color:var(--text-secondary);">Klik Edit untuk ubah fokus & target tiap kuartal</span>
                  </div>
                </div>
                <div style="display:flex;flex-direction:column;gap:10px;">
                  ${g.quarters.map(q => `
                    <div class="quarter-card ${q.done ? "is-done" : ""}">
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                        <strong style="font-size:13px;color:var(--rose-600);">${esc(q.label)}</strong>
                        <div style="display:flex;align-items:center;gap:6px;">
                          <button type="button" class="mini-act-btn" data-q-edit="${q.id}">Edit</button>
                          <button type="button" class="check-box ${q.done ? "checked" : ""}" data-q-toggle="${q.id}" title="Tandai kuartal selesai">
                            ${Icons.get("check", 12, 2.8)}
                          </button>
                        </div>
                      </div>
                      <p style="font-size:12.5px;font-weight:700;margin-top:3px;">${esc(q.focus)}</p>
                      <span style="font-size:11.5px;color:var(--text-secondary);">${esc(q.target)}</span>
                    </div>
                  `).join("")}
                </div>
              </div>
            </div>

            <div class="section-row">
              <h2>Active Goals & Milestones</h2>
              <button type="button" class="section-link" id="btn-add-goal-inline">+ Tambah Goal</button>
            </div>
            <div class="wellness-row">
              ${g.activeGoals.length ? g.activeGoals.map(ag => {
                let cdLabel = "";
                if (ag.targetDate && /^\d{4}-\d{2}-\d{2}$/.test(ag.targetDate)) {
                  const diffD = Math.ceil((new Date(ag.targetDate + "T00:00:00") - new Date(Store.getTodayInfo().iso + "T00:00:00")) / 86400000);
                  cdLabel = diffD < 0 ? `Lewat ${Math.abs(diffD)} hari` : diffD === 0 ? "Target hari ini!" : `⏳ ${diffD} hari lagi`;
                }
                return `
                <div class="card">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap;">
                    <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                      <span class="ws-tag" style="margin:0;">${esc(ag.category)}</span>
                      ${ag.timeframeLabel ? `<span class="ws-tag" style="margin:0;background:var(--bg-subtle);color:var(--text-secondary);">${esc(ag.timeframeLabel)}</span>` : ""}
                      ${cdLabel ? `<span class="ws-tag" style="margin:0;background:var(--amber-100);color:#9a5b32;">${cdLabel}</span>` : ""}
                    </div>
                    <div style="display:flex;align-items:center;gap:5px;">
                      <span style="font-size:11px;color:var(--text-muted);">Target: ${esc(ag.due)}</span>
                      <button type="button" class="mini-act-btn" data-ag-edit="${ag.id}">Edit</button>
                      <button type="button" class="mini-act-btn danger" data-ag-del="${ag.id}">Hapus</button>
                    </div>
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
                    <button type="button" class="pill-btn brand" data-ag-inc="${ag.id}" style="font-size:11.5px;">+10% Progres</button>
                    <button type="button" class="pill-btn" data-ag-dec="${ag.id}" style="font-size:11.5px;">−10%</button>
                  </div>
                </div>
              `; }).join("") : `
                <div class="card" style="grid-column:1/-1;text-align:center;padding:22px;">
                  <p style="font-size:13px;color:var(--text-secondary);">Belum ada goal aktif. Klik "+ Tambah Goal" untuk memulai!</p>
                </div>
              `}
            </div>
          ` : tab === "roadmap" ? `
            <!-- Weekly Study Rhythm -->
            <div class="card" style="margin-bottom:16px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
                <div>
                  <strong style="font-size:15px;">Ritme Mingguan</strong>
                  <p style="font-size:12px;color:var(--text-secondary);">Tap +1 tiap selesai 1 sesi, atau tambah/edit ritme sesuai targetmu</p>
                </div>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="pill-btn brand" id="wr-add-btn" style="font-size:11px;">+ Tambah Ritme</button>
                  <button type="button" class="pill-btn" id="wr-reset" style="font-size:11px;">Reset Minggu</button>
                </div>
              </div>
              <div class="rhythm-grid">
                ${g.weeklyRhythm.map(wr => `
                  <div class="rhythm-card">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:4px;">
                      <strong style="font-size:13px;">${esc(wr.name)}</strong>
                      <button type="button" class="mini-act-btn danger" data-wr-del="${wr.id}" style="padding:1px 6px;" title="Hapus">×</button>
                    </div>
                    <span style="font-size:11px;color:var(--text-secondary);">${esc(wr.target)}</span>
                    <div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px;">
                      <strong style="font-size:15px;color:var(--rose-600);">${wr.done}/${wr.goal}</strong>
                      <button type="button" class="pill-btn brand" data-wr-inc="${wr.id}" style="padding:4px 10px;font-size:11px;">+1 sesi</button>
                    </div>
                  </div>
                `).join("")}
              </div>
            </div>

            <!-- 12-Month Roadmap Grid -->
            <div class="roadmap-grid">
              ${g.roadmap.map((rm, idx) => `
                <div class="card roadmap-card ${rm.done ? "is-done" : ""}">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;">
                    <span class="ws-tag" style="margin:0;">${String(idx + 1).padStart(2, "0")} · ${esc(rm.month)} 2027</span>
                    <div style="display:flex;align-items:center;gap:5px;">
                      <button type="button" class="mini-act-btn" data-rm-edit="${rm.id}">Edit</button>
                      <button type="button" class="check-box ${rm.done ? "checked" : ""}" data-rm-toggle="${rm.id}" title="Tandai bulan selesai">
                        ${Icons.get("check", 12, 2.8)}
                      </button>
                    </div>
                  </div>
                  <strong style="font-size:13px;display:block;line-height:1.35;margin-bottom:6px;">${esc(rm.focus)}</strong>
                  <p style="font-size:11.5px;color:var(--text-secondary);">🎯 Output: ${esc(rm.output)}</p>
                </div>
              `).join("")}
            </div>
          ` : `
            <!-- Vision Board (Full CRUD + Photo Upload!) -->
            <div class="card" style="margin-bottom:12px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                <div>
                  <strong style="font-size:15px;display:block;margin-bottom:2px;">2027 Vision Board</strong>
                  <p style="font-size:12px;color:var(--text-secondary);">Tambah impian baru, edit teks & warna, atau unggah foto inspirasimu sendiri.</p>
                </div>
                <div style="display:flex;gap:7px;flex-wrap:wrap;">
                  <button type="button" class="pill-btn brand" id="vb-add-inline" style="font-size:11.5px;">
                    ${Icons.get("plus", 13, 2.5)} Tambah Vision
                  </button>
                  <button type="button" class="pill-btn" id="vb-open-full" style="font-size:11.5px;">
                    ${Icons.get("image", 13)} Galeri & Wallpaper
                  </button>
                </div>
              </div>
            </div>

            <div class="chip-scroll" style="margin-bottom:12px;">
              ${allFolders.map(f => `
                <button type="button" class="chip ${(g.visionFilter || "All") === f ? "active" : ""}" data-vb-filter="${esc(f)}">${esc(f)}</button>
              `).join("")}
            </div>

            <div class="vision-grid">
              ${(g.visionFilter && g.visionFilter !== "All" ? g.visionBoard.filter(v => v.folder === g.visionFilter) : g.visionBoard).map(v => `
                <div class="vision-card ${v.image ? "has-photo" : ""}" style="background:${v.gradient || "linear-gradient(135deg, #F7C5CD 0%, #D96B82 100%)"};">
                  ${v.image ? `<img class="vision-card-photo" src="${v.image}" alt="${esc(v.title)}" /><div class="vision-card-scrim"></div>` : ""}
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <span class="vision-folder">${esc(v.folder)}</span>
                    <div class="vision-actions">
                      <button type="button" class="vision-edit-btn" data-vb-edit="${v.id}" title="Edit kartu">Edit</button>
                      <button type="button" class="vision-del" data-vb-del="${v.id}" title="Hapus">×</button>
                    </div>
                  </div>
                  <div class="vision-emoji">${esc(v.emoji || "✨")}</div>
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
        const visionGradients = [
          "linear-gradient(135deg, #F7C5CD 0%, #D96B82 100%)",
          "linear-gradient(135deg, #FCE4DF 0%, #E8A49B 100%)",
          "linear-gradient(135deg, #F5E9D0 0%, #D7B88E 100%)",
          "linear-gradient(135deg, #E8EBF4 0%, #9FAAC8 100%)",
          "linear-gradient(135deg, #F2D3DA 0%, #B55D77 100%)",
          "linear-gradient(135deg, #DCEFE6 0%, #7DB39B 100%)"
        ];

        const openVisionModal = (existing = null) => {
          let chosenGrad = existing?.gradient || visionGradients[0];
          let chosenImage = existing?.image || "";
          const folderList = ["Career", "Academic", "Money", "Health", "Travel", "Personal"];

          app.openModal(`
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <div>
                <h3 style="font-size:18px;font-weight:800;">${existing ? "Edit Kartu Vision Board" : "Tambah Kartu Vision Board"}</h3>
                <span style="font-size:11.5px;color:var(--text-secondary);">Isi impianmu, pilih warna gradien atau unggah foto</span>
              </div>
              <button type="button" class="icon-btn" id="vb-m-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
            </div>
            <form id="vb-form">
              <div class="field-group">
                <label class="field-label">Judul Impian</label>
                <div class="field-input-wrap"><input id="vb-title" value="${esc(existing?.title || "")}" placeholder="Contoh: Lulus Cumlaude / Liburan ke Jepang" required /></div>
              </div>
              <div class="field-group">
                <label class="field-label">Afirmasi / Caption</label>
                <div class="field-input-wrap"><input id="vb-cap" value="${esc(existing?.caption || "")}" placeholder="Contoh: Konsisten belajar & berani ambil peluang baru" required /></div>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div class="field-group">
                  <label class="field-label">Kategori / Folder</label>
                  <select id="vb-folder" class="mini-input" style="height:44px;">
                    ${folderList.map(f => `<option value="${f}" ${(existing?.folder || "Career") === f ? "selected" : ""}>${f}</option>`).join("")}
                  </select>
                </div>
                <div class="field-group">
                  <label class="field-label">Emoji</label>
                  <div class="field-input-wrap"><input id="vb-emoji" value="${esc(existing?.emoji || "✨")}" /></div>
                </div>
              </div>

              <div class="field-group">
                <label class="field-label">Warna Latar Kartu</label>
                <div class="vb-grad-row">
                  ${visionGradients.map((gr, i) => `
                    <button type="button" class="vb-grad-swatch ${chosenGrad === gr ? "active" : ""}" data-vb-grad="${i}" style="background:${gr};" aria-label="Warna ${i + 1}"></button>
                  `).join("")}
                </div>
              </div>

              <div class="field-group">
                <label class="field-label">Foto Latar (Opsional — Unggah dari HP/Laptop)</label>
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <label class="pill-btn" style="cursor:pointer;font-size:11.5px;">
                    ${Icons.get("upload", 13)} Pilih Foto
                    <input type="file" id="vb-photo-input" accept="image/*" style="display:none;" />
                  </label>
                  <button type="button" class="mini-act-btn danger" id="vb-photo-clear" style="display:${chosenImage ? "inline-flex" : "none"};">Hapus Foto</button>
                </div>
                <div id="vb-photo-preview" style="margin-top:8px;${chosenImage ? "" : "display:none;"}">
                  <img id="vb-photo-img" src="${chosenImage}" style="width:100%;max-height:130px;object-fit:cover;border-radius:12px;border:1px solid var(--border-subtle);" />
                </div>
              </div>

              <button type="submit" class="btn-primary">${existing ? "Simpan Perubahan" : "Simpan ke Vision Board"}</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#vb-m-close")?.addEventListener("click", () => app.closeModal());
            mEl.querySelectorAll("[data-vb-grad]").forEach(sw => {
              sw.addEventListener("click", () => {
                chosenGrad = visionGradients[Number(sw.dataset.vbGrad)] || visionGradients[0];
                mEl.querySelectorAll("[data-vb-grad]").forEach(x => x.classList.remove("active"));
                sw.classList.add("active");
              });
            });
            const previewWrap = mEl.querySelector("#vb-photo-preview");
            const previewImg = mEl.querySelector("#vb-photo-img");
            const clearBtn = mEl.querySelector("#vb-photo-clear");
            mEl.querySelector("#vb-photo-input")?.addEventListener("change", async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                chosenImage = await compressImageFile(file);
                if (previewImg) previewImg.src = chosenImage;
                if (previewWrap) previewWrap.style.display = "block";
                if (clearBtn) clearBtn.style.display = "inline-flex";
              } catch (_) {
                app.toast("Gagal membaca foto, coba gambar lain");
              }
            });
            clearBtn?.addEventListener("click", () => {
              chosenImage = "";
              if (previewWrap) previewWrap.style.display = "none";
              clearBtn.style.display = "none";
            });
            mEl.querySelector("#vb-form").addEventListener("submit", e => {
              e.preventDefault();
              const title = mEl.querySelector("#vb-title").value.trim();
              const caption = mEl.querySelector("#vb-cap").value.trim();
              const folder = mEl.querySelector("#vb-folder").value;
              const emoji = mEl.querySelector("#vb-emoji").value.trim() || "✨";
              if (!title) return;
              Store.update(s => {
                if (existing) {
                  const target = s.goals2027.visionBoard.find(v => v.id === existing.id);
                  if (target) {
                    target.title = title;
                    target.caption = caption;
                    target.folder = folder;
                    target.emoji = emoji;
                    target.gradient = chosenGrad;
                    target.image = chosenImage;
                  }
                } else {
                  s.goals2027.visionBoard.unshift({
                    id: "vb" + Date.now(),
                    title,
                    caption,
                    folder,
                    emoji,
                    gradient: chosenGrad,
                    image: chosenImage
                  });
                }
              });
              app.closeModal();
              app.toast(existing ? "✨ Vision card diperbarui!" : "✨ Vision card ditambahkan!");
              app.render(true);
            });
          });
        };

        const openGoalModal = (existing = null) => {
          app.openModal(`
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <h3 style="font-size:18px;font-weight:800;">${existing ? "Edit Goal 2027" : "Tambah Goal 2027"}</h3>
              <button type="button" class="icon-btn" id="ag-m-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
            </div>
            <form id="ag-form">
              <div class="field-group"><label class="field-label">Nama Goal</label><div class="field-input-wrap"><input id="ag-title" value="${esc(existing?.title || "")}" placeholder="Contoh: Challenge 30 Hari Baca / Tabungan 5jt" required /></div></div>
              <div class="field-group"><label class="field-label">Kategori</label><div class="field-input-wrap"><input id="ag-cat" value="${esc(existing?.category || "Personal")}" /></div></div>
              <div class="field-group">
                <label class="field-label">Durasi / Timeframe Bebas (di luar kuartal)</label>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:6px;">
                  <select id="ag-tf-unit" class="mini-input" style="height:42px;">
                    <option value="days" ${(existing?.timeframeUnit || "days") === "days" ? "selected" : ""}>Per Hari (bebas)</option>
                    <option value="weeks" ${existing?.timeframeUnit === "weeks" ? "selected" : ""}>Per Minggu (bebas)</option>
                    <option value="months" ${existing?.timeframeUnit === "months" ? "selected" : ""}>Per Bulan (bebas)</option>
                    <option value="date" ${existing?.timeframeUnit === "date" ? "selected" : ""}>Tanggal Spesifik</option>
                  </select>
                  <div class="field-input-wrap" id="ag-tf-num-wrap" style="height:42px;display:${existing?.timeframeUnit === "date" ? "none" : "flex"};">
                    <input id="ag-tf-val" type="number" min="1" max="365" value="${existing?.timeframeVal || 30}" placeholder="e.g. 14 / 30 / 6" />
                  </div>
                  <div class="field-input-wrap" id="ag-tf-date-wrap" style="height:42px;display:${existing?.timeframeUnit === "date" ? "flex" : "none"};">
                    <input id="ag-tf-date" type="date" value="${existing?.targetDate || Store.getTodayInfo().iso}" />
                  </div>
                </div>
                <span style="font-size:11px;color:var(--text-muted);">Contoh: 7 hari, 14 hari, 30 hari, 2 minggu, 3 bulan, atau pilih tanggal target sendiri.</span>
              </div>
              <div class="field-group"><label class="field-label">Kenapa ini penting?</label><div class="field-input-wrap"><input id="ag-why" value="${esc(existing?.why || "")}" placeholder="Alasan kuat di balik target ini..." /></div></div>
              <div class="field-group"><label class="field-label">Milestones (pisahkan dengan koma)</label><div class="field-input-wrap"><input id="ag-ms" value="${esc((existing?.milestones || []).join(", "))}" placeholder="Langkah 1, Langkah 2, Selesai" /></div></div>
              <button type="submit" class="btn-primary">${existing ? "Simpan Perubahan" : "Simpan Goal"}</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#ag-m-close")?.addEventListener("click", () => app.closeModal());
            const unitSel = mEl.querySelector("#ag-tf-unit");
            const numWrap = mEl.querySelector("#ag-tf-num-wrap");
            const dateWrap = mEl.querySelector("#ag-tf-date-wrap");
            unitSel?.addEventListener("change", () => {
              const isDate = unitSel.value === "date";
              if (numWrap) numWrap.style.display = isDate ? "none" : "flex";
              if (dateWrap) dateWrap.style.display = isDate ? "flex" : "none";
            });
            mEl.querySelector("#ag-form").addEventListener("submit", e => {
              e.preventDefault();
              const title = mEl.querySelector("#ag-title").value.trim();
              const category = mEl.querySelector("#ag-cat").value.trim() || "Personal";
              const unit = unitSel?.value || "days";
              const val = Math.max(1, Number(mEl.querySelector("#ag-tf-val")?.value) || 30);
              const now = new Date();
              let targetDate = "";
              let timeframeLabel = "";
              let due = "";
              if (unit === "date") {
                targetDate = mEl.querySelector("#ag-tf-date")?.value || Store.getTodayInfo().iso;
                timeframeLabel = "Custom Date";
                due = targetDate;
              } else {
                const dt = new Date(now);
                if (unit === "days") { dt.setDate(dt.getDate() + val); timeframeLabel = `${val} Hari`; }
                else if (unit === "weeks") { dt.setDate(dt.getDate() + val * 7); timeframeLabel = `${val} Minggu`; }
                else { dt.setMonth(dt.getMonth() + val); timeframeLabel = `${val} Bulan`; }
                targetDate = Store.formatDateISO(dt);
                due = Store.getTodayInfo(dt).fullLabel;
              }
              const why = mEl.querySelector("#ag-why").value.trim() || "Target penting";
              const msRaw = mEl.querySelector("#ag-ms").value.trim();
              const milestones = msRaw ? msRaw.split(",").map(x => x.trim()).filter(Boolean) : ["Langkah 1", "Langkah 2", "Selesai"];
              if (!title) return;
              Store.update(s => {
                if (existing) {
                  const target = s.goals2027.activeGoals.find(x => x.id === existing.id);
                  if (target) {
                    target.title = title;
                    target.category = category;
                    target.due = due;
                    target.targetDate = targetDate;
                    target.timeframeUnit = unit;
                    target.timeframeVal = val;
                    target.timeframeLabel = timeframeLabel;
                    target.why = why;
                    target.milestones = milestones;
                  }
                } else {
                  s.goals2027.activeGoals.unshift({
                    id: "ag" + Date.now(),
                    title,
                    category,
                    due,
                    targetDate,
                    timeframeUnit: unit,
                    timeframeVal: val,
                    timeframeLabel,
                    why,
                    progress: 0,
                    milestones
                  });
                }
              });
              app.closeModal();
              app.toast(existing ? "🎯 Goal diperbarui!" : "🎯 Custom Goal baru ditambahkan!");
              app.render(true);
            });
          });
        };

        const openRhythmModal = () => {
          app.openModal(`
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <h3 style="font-size:18px;font-weight:800;">Tambah Ritme Mingguan</h3>
              <button type="button" class="icon-btn" id="wr-m-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
            </div>
            <form id="wr-form">
              <div class="field-group"><label class="field-label">Nama Aktivitas</label><div class="field-input-wrap"><input id="wr-name" placeholder="Contoh: Belajar Bahasa Inggris" required /></div></div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div class="field-group"><label class="field-label">Keterangan Target</label><div class="field-input-wrap"><input id="wr-desc" value="3 sesi · 2 jam" /></div></div>
                <div class="field-group"><label class="field-label">Jumlah Sesi / Minggu</label><div class="field-input-wrap"><input id="wr-goal" type="number" min="1" max="14" value="3" required /></div></div>
              </div>
              <button type="submit" class="btn-primary">Simpan Ritme</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#wr-m-close")?.addEventListener("click", () => app.closeModal());
            mEl.querySelector("#wr-form").addEventListener("submit", e => {
              e.preventDefault();
              const name = mEl.querySelector("#wr-name").value.trim();
              if (!name) return;
              Store.update(s => {
                s.goals2027.weeklyRhythm.push({
                  id: "wr" + Date.now(),
                  name,
                  target: mEl.querySelector("#wr-desc").value.trim() || "Target mingguan",
                  done: 0,
                  goal: Math.max(1, Number(mEl.querySelector("#wr-goal").value || 3))
                });
              });
              app.closeModal();
              app.toast("✨ Ritme mingguan ditambahkan!");
              app.render(true);
            });
          });
        };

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

        // Hasil Utama 2027 — Full Inline Edit + Add + Toggle + Delete
        el.querySelector("#btn-add-outcome")?.addEventListener("click", () => {
          const newId = "to" + Date.now();
          Store.update(s => {
            s.goals2027.topOutcomes.push({ id: newId, text: "", done: false });
          });
          app.render(true);
          setTimeout(() => {
            document.querySelector(`[data-to-edit="${newId}"]`)?.focus();
          }, 50);
        });
        el.querySelectorAll("[data-to-toggle]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const o = s.goals2027.topOutcomes.find(x => x.id === btn.dataset.toToggle);
              if (o) o.done = !o.done;
            });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-to-edit]").forEach(inp => {
          inp.addEventListener("input", () => {
            Store.update(s => {
              const o = s.goals2027.topOutcomes.find(x => x.id === inp.dataset.toEdit);
              if (o) o.text = inp.value;
            });
          });
        });
        el.querySelectorAll("[data-to-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              s.goals2027.topOutcomes = s.goals2027.topOutcomes.filter(x => x.id !== btn.dataset.toDel);
            });
            app.toast("Hasil utama dihapus");
            app.render(true);
          });
        });

        // Quarters — Toggle & Edit Modal
        el.querySelectorAll("[data-q-toggle]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const q = s.goals2027.quarters.find(x => x.id === btn.dataset.qToggle);
              if (q) q.done = !q.done;
            });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-q-edit]").forEach(btn => {
          btn.addEventListener("click", () => {
            const q = Store.get().goals2027.quarters.find(x => x.id === btn.dataset.qEdit);
            if (!q) return;
            app.openModal(`
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
                <h3 style="font-size:17px;font-weight:800;">Edit ${esc(q.label)}</h3>
                <button type="button" class="icon-btn" id="qe-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
              </div>
              <form id="qe-form">
                <div class="field-group"><label class="field-label">Fokus Kuartal</label><div class="field-input-wrap"><input id="qe-focus" value="${esc(q.focus)}" required /></div></div>
                <div class="field-group"><label class="field-label">Target Output</label><div class="field-input-wrap"><input id="qe-target" value="${esc(q.target)}" required /></div></div>
                <button type="submit" class="btn-primary">Simpan Kuartal</button>
              </form>
            `, (mEl) => {
              mEl.querySelector("#qe-close")?.addEventListener("click", () => app.closeModal());
              mEl.querySelector("#qe-form").addEventListener("submit", e => {
                e.preventDefault();
                Store.update(s => {
                  const target = s.goals2027.quarters.find(x => x.id === q.id);
                  if (target) {
                    target.focus = mEl.querySelector("#qe-focus").value.trim();
                    target.target = mEl.querySelector("#qe-target").value.trim();
                  }
                });
                app.closeModal();
                app.toast("Target kuartal diperbarui!");
                app.render(true);
              });
            });
          });
        });

        // Active Goals — Add, Edit, Delete, Progress
        el.querySelector("#btn-add-goal-inline")?.addEventListener("click", () => openGoalModal(null));
        el.querySelectorAll("[data-ag-edit]").forEach(btn => {
          btn.addEventListener("click", () => {
            const ag = Store.get().goals2027.activeGoals.find(x => x.id === btn.dataset.agEdit);
            if (ag) openGoalModal(ag);
          });
        });
        el.querySelectorAll("[data-ag-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              s.goals2027.activeGoals = s.goals2027.activeGoals.filter(x => x.id !== btn.dataset.agDel);
            });
            app.toast("Goal dihapus");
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

        // Weekly Rhythm & 12-Month Roadmap
        el.querySelector("#wr-add-btn")?.addEventListener("click", openRhythmModal);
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
        el.querySelectorAll("[data-wr-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              s.goals2027.weeklyRhythm = s.goals2027.weeklyRhythm.filter(x => x.id !== btn.dataset.wrDel);
            });
            app.toast("Ritme dihapus");
            app.render(true);
          });
        });
        el.querySelector("#wr-reset")?.addEventListener("click", () => {
          Store.update(s => { s.goals2027.weeklyRhythm.forEach(w => { w.done = 0; }); });
          app.toast("Ritme mingguan di-reset");
          app.render(true);
        });

        el.querySelectorAll("[data-rm-toggle]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const r = s.goals2027.roadmap.find(x => x.id === btn.dataset.rmToggle);
              if (r) r.done = !r.done;
            });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-rm-edit]").forEach(btn => {
          btn.addEventListener("click", () => {
            const rm = Store.get().goals2027.roadmap.find(x => x.id === btn.dataset.rmEdit);
            if (!rm) return;
            app.openModal(`
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
                <h3 style="font-size:17px;font-weight:800;">Edit Roadmap ${esc(rm.month)} 2027</h3>
                <button type="button" class="icon-btn" id="rme-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
              </div>
              <form id="rme-form">
                <div class="field-group"><label class="field-label">Fokus Bulan Ini</label><div class="field-input-wrap"><input id="rme-focus" value="${esc(rm.focus)}" required /></div></div>
                <div class="field-group"><label class="field-label">Target Output</label><div class="field-input-wrap"><input id="rme-out" value="${esc(rm.output)}" required /></div></div>
                <button type="submit" class="btn-primary">Simpan Perubahan</button>
              </form>
            `, (mEl) => {
              mEl.querySelector("#rme-close")?.addEventListener("click", () => app.closeModal());
              mEl.querySelector("#rme-form").addEventListener("submit", e => {
                e.preventDefault();
                Store.update(s => {
                  const target = s.goals2027.roadmap.find(x => x.id === rm.id);
                  if (target) {
                    target.focus = mEl.querySelector("#rme-focus").value.trim();
                    target.output = mEl.querySelector("#rme-out").value.trim();
                  }
                });
                app.closeModal();
                app.toast(`Roadmap ${rm.month} diperbarui!`);
                app.render(true);
              });
            });
          });
        });

        // Vision Board — Add, Edit, Delete, Full Gallery shortcut
        el.querySelector("#vb-add-inline")?.addEventListener("click", () => openVisionModal(null));
        el.querySelector("#vb-open-full")?.addEventListener("click", () => app.navigate("vision"));
        el.querySelectorAll("[data-vb-edit]").forEach(btn => {
          btn.addEventListener("click", () => {
            const card = Store.get().goals2027.visionBoard.find(v => v.id === btn.dataset.vbEdit);
            if (card) openVisionModal(card);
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
          if (tab === "vision") openVisionModal(null);
          else if (tab === "roadmap") openRhythmModal();
          else openGoalModal(null);
        });
      }
    };
  };

  /* =========================================================================
     3. ACADEMIC & CAREER HUB — FULLY INTERACTIVE & USER-FRIENDLY
     ========================================================================= */
  window.Notesy.Screens.career = () => {
    const { Icons, Store } = window.Notesy;
    const state = Store.get();
    const cr = state.career;
    const tab = cr.tab || "semester";
    const totalSks = cr.semesterCourses.reduce((a, c) => a + (Number(c.sks) || 0), 0);
    const kpDone = cr.kpChecklist.filter(x => x.done).length;
    const pmDone = cr.pmRoadmap.filter(x => x.done).length;
    const pmPct = cr.pmRoadmap.length ? Math.round((pmDone / cr.pmRoadmap.length) * 100) : 0;
    const statuses = ["Belum mulai", "Sedang dipelajari", "Perlu diulang", "Sudah paham"];
    const headerBtnLabel = tab === "semester" ? "Mata Kuliah" : tab === "learning" ? "Log Belajar" : tab === "pm" ? "Tahap Roadmap" : "Proyek";

    return {
      activeTab: "career",
      html: `
        <div class="screen">
          <div class="sub-header">
            <button class="icon-btn" id="cr-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
            <div class="sub-header-titles">
              <h1>Academic & Career Hub</h1>
              <p>Kelola mata kuliah (${totalSks} SKS), log belajar harian, langkah karier & portofolio</p>
            </div>
            <button class="pill-btn brand" id="cr-add-btn">
              ${Icons.get("plus", 14, 2.4)} ${headerBtnLabel}
            </button>
          </div>

          <div class="seg-tabs cols-4">
            <button class="seg-tab ${tab === "semester" ? "active" : ""}" data-crtab="semester">Courses (${totalSks} SKS)</button>
            <button class="seg-tab ${tab === "learning" ? "active" : ""}" data-crtab="learning">Daily Learning (${cr.learningLogs.length})</button>
            <button class="seg-tab ${tab === "pm" ? "active" : ""}" data-crtab="pm">Career Roadmap (${pmDone}/${cr.pmRoadmap.length})</button>
            <button class="seg-tab ${tab === "projects" ? "active" : ""}" data-crtab="projects">Portfolio (${cr.projects.length})</button>
          </div>

          ${tab === "semester" ? `
            <div class="bento-2col">
              <!-- Semester Courses with Full Add / Edit / Status Cycle / Delete -->
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
                  <div>
                    <strong style="font-size:15px;display:block;">Mata Kuliah Semester Ini</strong>
                    <span style="font-size:11px;color:var(--text-secondary);">${cr.semesterCourses.length} matkul · ${totalSks} SKS • Tap status untuk ubah</span>
                  </div>
                  <button type="button" class="pill-btn brand" id="btn-add-course" style="padding:5px 11px;font-size:11px;">
                    ${Icons.get("plus", 12, 2.5)} Matkul
                  </button>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px;">
                  ${cr.semesterCourses.length ? cr.semesterCourses.map(c => `
                    <div class="sem-course-row">
                      <div style="flex:1;min-width:140px;">
                        <strong style="font-size:13.5px;display:block;">${esc(c.name)}</strong>
                        <span style="font-size:11.5px;color:var(--text-secondary);">Jadwal belajar: ${esc(c.studyBlock)}</span>
                      </div>
                      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                        <span class="ws-tag" style="margin:0;">${c.sks} SKS</span>
                        <button type="button" class="time-badge" data-sc-status="${c.id}" title="Klik untuk ganti status">${esc(c.status)}</button>
                        <button type="button" class="mini-act-btn" data-sc-edit="${c.id}">Edit</button>
                        <button type="button" class="mini-act-btn danger" data-sc-del="${c.id}">Hapus</button>
                      </div>
                    </div>
                  `).join("") : `<p style="font-size:12.5px;color:var(--text-secondary);padding:10px;">Belum ada mata kuliah. Klik "+ Matkul" untuk menambahkan.</p>`}
                </div>
              </div>

              <div style="display:flex;flex-direction:column;gap:14px;">
                <!-- Editable Internship / Project Checklist -->
                <div class="card">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                    <div>
                      <strong style="font-size:15px;display:block;">Checklist Magang & Proyek</strong>
                      <span style="font-size:11px;color:var(--text-secondary);">Centang selesai atau klik teks untuk edit langsung</span>
                    </div>
                    <span class="ws-tag" style="margin:0;">${kpDone}/${cr.kpChecklist.length}</span>
                  </div>
                  <div style="display:flex;flex-direction:column;gap:7px;margin-bottom:10px;">
                    ${cr.kpChecklist.map(k => `
                      <div class="outcome-edit-row ${k.done ? "is-done" : ""}">
                        <button type="button" class="check-box ${k.done ? "checked" : ""}" data-kp-toggle="${k.id}">
                          ${Icons.get("check", 12, 2.8)}
                        </button>
                        <input type="text" class="inline-edit-input" data-kp-edit="${k.id}" value="${esc(k.text)}" placeholder="Tulis langkah checklist..." />
                        <button type="button" class="mini-act-btn danger" data-kp-del="${k.id}" title="Hapus">×</button>
                      </div>
                    `).join("")}
                  </div>
                  <form id="kp-quick-form" style="display:flex;gap:7px;">
                    <input id="kp-quick-input" class="mini-input" style="flex:1;" placeholder="+ Tambah langkah baru (mis. Kirim CV ke 5 perusahaan)..." />
                    <button type="submit" class="pill-btn brand" style="padding:6px 12px;font-size:11px;">Tambah</button>
                  </form>
                </div>

                <!-- Editable Elective & Focus Topics -->
                <div class="card">
                  <strong style="font-size:14.5px;display:block;margin-bottom:4px;">Topik Minat & Fokus Belajar</strong>
                  <p style="font-size:11.5px;color:var(--text-secondary);margin-bottom:10px;">Tambahkan skill atau topik yang ingin kamu kuasai semester ini:</p>
                  <div style="display:flex;flex-wrap:wrap;gap:7px;margin-bottom:10px;">
                    ${cr.electives.map((elc, idx) => `
                      <span class="topic-chip-edit">
                        ${esc(elc)}
                        <button type="button" data-elc-del="${idx}" aria-label="Hapus topik">×</button>
                      </span>
                    `).join("")}
                  </div>
                  <form id="elc-quick-form" style="display:flex;gap:7px;">
                    <input id="elc-quick-input" class="mini-input" style="flex:1;" placeholder="+ Tambah topik (mis. UI/UX, Python, Public Speaking)..." />
                    <button type="submit" class="pill-btn brand" style="padding:6px 12px;font-size:11px;">Tambah</button>
                  </form>
                </div>
              </div>
            </div>
          ` : tab === "learning" ? (() => {
            const statusFilter = cr.learningStatusFilter || "Semua";
            const visibleStatuses = statusFilter === "Semua" ? statuses : statuses.filter(st => st === statusFilter);
            const visibleLogs = statusFilter === "Semua" ? cr.learningLogs : cr.learningLogs.filter(l => l.status === statusFilter);
            return `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
              <span style="font-size:12.5px;color:var(--text-secondary);">Pilih status langsung lewat dropdown untuk mempercepat tracking belajarmu</span>
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                <select id="ll-filter-status" class="status-select" aria-label="Filter Status" style="min-width:140px;">
                  <option value="Semua" ${statusFilter === "Semua" ? "selected" : ""}>Semua Status (${cr.learningLogs.length})</option>
                  ${statuses.map(st => {
                    const cnt = cr.learningLogs.filter(l => l.status === st).length;
                    return `<option value="${esc(st)}" ${statusFilter === st ? "selected" : ""}>${esc(st)} (${cnt})</option>`;
                  }).join("")}
                </select>
                <button type="button" class="pill-btn ${cr.learningView === "list" ? "brand" : ""}" data-lview="list" style="font-size:11.5px;">List View</button>
                <button type="button" class="pill-btn ${cr.learningView === "board" ? "brand" : ""}" data-lview="board" style="font-size:11.5px;">Board Status</button>
              </div>
            </div>

            ${cr.learningView === "board" ? `
              <div class="kanban-grid" style="${visibleStatuses.length === 1 ? "grid-template-columns:1fr;" : ""}">
                ${visibleStatuses.map(st => {
                  const items = cr.learningLogs.filter(l => l.status === st);
                  return `
                    <div class="card kanban-col">
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                        <strong style="font-size:13.5px;">${st}</strong>
                        <span class="ws-tag" style="margin:0;">${items.length}</span>
                      </div>
                      <div style="display:flex;flex-direction:column;gap:9px;">
                        ${items.length ? items.map(l => `
                          <div class="kanban-item">
                            <span style="font-size:11px;color:var(--text-muted);">${esc(l.date)} · ${esc(l.day)}</span>
                            <strong style="font-size:13px;display:block;margin:3px 0;">${esc(l.focus)}</strong>
                            <p style="font-size:12px;color:var(--text-secondary);line-height:1.45;">${esc(l.topic)}</p>
                            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:9px;">
                              <select class="status-select" data-ll-status="${l.id}" aria-label="Ubah status" style="flex:1;min-width:128px;">
                                ${statuses.map(opt => `<option value="${esc(opt)}" ${l.status === opt ? "selected" : ""}>${esc(opt)}</option>`).join("")}
                              </select>
                              <button type="button" class="mini-act-btn" data-ll-edit="${l.id}">Edit</button>
                              <button type="button" class="mini-act-btn danger" data-ll-del="${l.id}">×</button>
                            </div>
                          </div>
                        `).join("") : `<span style="font-size:12px;color:var(--text-muted);">Belum ada item di status ini</span>`}
                      </div>
                    </div>
                  `;
                }).join("")}
              </div>
            ` : `
              <div style="display:flex;flex-direction:column;gap:10px;">
                ${visibleLogs.length ? visibleLogs.map(l => {
                  const ck = l.checks || { core: false, practice: false, toefl: false, portfolio: false };
                  const pct = [ck.core, ck.practice, ck.toefl, ck.portfolio].filter(Boolean).length * 25;
                  return `
                    <div class="card">
                      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
                        <div style="flex:1;min-width:180px;">
                          <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                            <span class="time-badge">${esc(l.date)} (${esc(l.day)})</span>
                            <strong style="font-size:14px;">${esc(l.focus)}</strong>
                            <span class="ws-tag" style="margin:0;">${pct}%</span>
                          </div>
                          <p style="font-size:12.5px;margin-top:5px;">${esc(l.topic)}</p>
                          <span style="font-size:11.5px;color:var(--text-secondary);display:block;margin-top:2px;">Output: ${esc(l.output)} • Next: ${esc(l.nextStep)}</span>
                        </div>
                        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                          <select class="status-select" data-ll-status="${l.id}" aria-label="Pilih status belajar">
                            ${statuses.map(opt => `<option value="${esc(opt)}" ${l.status === opt ? "selected" : ""}>${esc(opt)}</option>`).join("")}
                          </select>
                          <button type="button" class="mini-act-btn" data-ll-edit="${l.id}">Edit</button>
                          <button type="button" class="mini-act-btn danger" data-ll-del="${l.id}">Hapus</button>
                        </div>
                      </div>
                      <div style="display:flex;flex-wrap:wrap;gap:7px;margin-top:10px;">
                        ${[
                          ["core", "Belajar Inti"],
                          ["practice", "Latihan / Output"],
                          ["toefl", "English / Bahasa"],
                          ["portfolio", "Portofolio / Review"]
                        ].map(([k, label]) => `
                          <button type="button" class="pill-btn ${ck[k] ? "active-chip" : ""}" data-ll-chk="${l.id}" data-ll-field="${k}" style="font-size:11px;padding:5px 10px;">
                            ${ck[k] ? "✓" : "○"} ${label}
                          </button>
                        `).join("")}
                      </div>
                    </div>
                  `;
                }).join("") : `
                  <div class="card" style="text-align:center;padding:24px;">
                    <p style="font-size:13px;color:var(--text-secondary);">Belum ada log belajar untuk filter ini. Klik "+ Log Belajar" di atas untuk mencatat hari ini!</p>
                  </div>
                `}
              </div>
            `}
          `; })() : tab === "pm" ? `
            <div class="card" style="margin-bottom:14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                <div>
                  <strong style="font-size:15px;display:block;">Career & Skill Roadmap (${cr.pmRoadmap.length} Tahap)</strong>
                  <span style="font-size:11.5px;color:var(--text-secondary);">Sesuaikan tahap belajar kariermu sendiri — tambah, edit, atau centang selesai</span>
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                  <span class="ws-tag" style="margin:0;">${pmPct}% selesai</span>
                  <button type="button" class="pill-btn brand" id="btn-add-stage" style="padding:5px 11px;font-size:11px;">+ Tahap</button>
                </div>
              </div>
              <div class="bar-track" style="height:8px;"><div class="bar-fill" style="width:${pmPct}%;background:var(--grad-brand);"></div></div>
            </div>
            <div class="roadmap-grid">
              ${cr.pmRoadmap.map(pm => `
                <div class="card roadmap-card ${pm.done ? "is-done" : ""}">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
                    <span class="ws-tag" style="margin:0;">${esc(pm.stage)}</span>
                    <div style="display:flex;align-items:center;gap:5px;">
                      <button type="button" class="mini-act-btn" data-pm-edit="${pm.id}">Edit</button>
                      <button type="button" class="mini-act-btn danger" data-pm-del="${pm.id}">×</button>
                      <button type="button" class="check-box ${pm.done ? "checked" : ""}" data-pm-toggle="${pm.id}" title="Tandai selesai">
                        ${Icons.get("check", 12, 2.8)}
                      </button>
                    </div>
                  </div>
                  <strong style="font-size:14px;display:block;margin-bottom:4px;">${esc(pm.title)}</strong>
                  <p style="font-size:12px;color:var(--text-secondary);line-height:1.45;margin-bottom:6px;">${esc(pm.topics)}</p>
                  <span style="font-size:11.5px;font-weight:700;color:var(--rose-600);">📄 Output: ${esc(pm.output)}</span>
                </div>
              `).join("")}
            </div>
          ` : `
            <!-- Projects & Portfolio 2027 (Full CRUD) -->
            <div class="wellness-row">
              ${cr.projects.length ? cr.projects.map(p => `
                <div class="card">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                    <span class="ws-tag" style="margin:0;">${esc(p.month)} · ${esc(p.kind)}</span>
                    <div style="display:flex;align-items:center;gap:5px;">
                      <button type="button" class="pill-btn ${p.status === "Shipped" ? "brand" : ""}" data-pr-status="${p.id}" style="padding:4px 10px;font-size:11px;" title="Klik untuk ganti status">${esc(p.status)}</button>
                      <button type="button" class="mini-act-btn" data-pr-edit="${p.id}">Edit</button>
                      <button type="button" class="mini-act-btn danger" data-pr-del="${p.id}">Hapus</button>
                    </div>
                  </div>
                  <strong style="font-size:15px;display:block;margin-bottom:4px;">${esc(p.name)}</strong>
                  <p style="font-size:12px;color:var(--text-secondary);margin-bottom:8px;">Masalah: ${esc(p.problem)}</p>
                  <div style="font-size:11.5px;color:var(--text-secondary);display:flex;flex-direction:column;gap:3px;">
                    <span>👤 Peran: <strong>${esc(p.role)}</strong></span>
                    <span>🛠️ Tools / Stack: ${esc(p.stack)}</span>
                    <span>✅ Bukti hasil: ${esc(p.proof)}</span>
                  </div>
                </div>
              `).join("") : `
                <div class="card" style="grid-column:1/-1;text-align:center;padding:24px;">
                  <p style="font-size:13px;color:var(--text-secondary);">Belum ada proyek portofolio. Klik "+ Proyek" di atas untuk menambahkan!</p>
                </div>
              `}
            </div>
          `}
        </div>
      `,
      bind(el, app) {
        const courseStatuses = ["Aktif", "Praktikum", "Prioritas", "Selesai"];

        const openCourseModal = (existing = null) => {
          app.openModal(`
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <h3 style="font-size:18px;font-weight:800;">${existing ? "Edit Mata Kuliah" : "Tambah Mata Kuliah"}</h3>
              <button type="button" class="icon-btn" id="sc-m-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
            </div>
            <form id="sc-form">
              <div class="field-group"><label class="field-label">Nama Mata Kuliah</label><div class="field-input-wrap"><input id="sc-name" value="${esc(existing?.name || "")}" placeholder="Contoh: Statistika Terapan / Manajemen Proyek" required /></div></div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div class="field-group"><label class="field-label">Jumlah SKS</label><div class="field-input-wrap"><input id="sc-sks" type="number" min="1" max="8" value="${existing?.sks || 3}" required /></div></div>
                <div class="field-group">
                  <label class="field-label">Status</label>
                  <select id="sc-status" class="mini-input" style="height:44px;">
                    ${courseStatuses.map(st => `<option value="${st}" ${(existing?.status || "Aktif") === st ? "selected" : ""}>${st}</option>`).join("")}
                  </select>
                </div>
              </div>
              <div class="field-group"><label class="field-label">Jadwal / Blok Belajar</label><div class="field-input-wrap"><input id="sc-block" value="${esc(existing?.studyBlock || "Senin · 60m")}" placeholder="Contoh: Selasa & Kamis · 60m" /></div></div>
              <button type="submit" class="btn-primary">${existing ? "Simpan Mata Kuliah" : "Tambah Mata Kuliah"}</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#sc-m-close")?.addEventListener("click", () => app.closeModal());
            mEl.querySelector("#sc-form").addEventListener("submit", e => {
              e.preventDefault();
              const name = mEl.querySelector("#sc-name").value.trim();
              const sks = Math.max(1, Number(mEl.querySelector("#sc-sks").value || 3));
              const status = mEl.querySelector("#sc-status").value;
              const studyBlock = mEl.querySelector("#sc-block").value.trim() || "Fleksibel";
              if (!name) return;
              Store.update(s => {
                if (existing) {
                  const target = s.career.semesterCourses.find(c => c.id === existing.id);
                  if (target) { target.name = name; target.sks = sks; target.status = status; target.studyBlock = studyBlock; }
                } else {
                  s.career.semesterCourses.push({ id: "sc_" + Date.now(), name, sks, status, studyBlock });
                }
              });
              app.closeModal();
              app.toast(existing ? "📚 Mata kuliah diperbarui!" : "📚 Mata kuliah ditambahkan!");
              app.render(true);
            });
          });
        };

        const openLearningModal = (existing = null) => {
          const todayISO = new Date().toISOString().slice(0, 10);
          app.openModal(`
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <h3 style="font-size:18px;font-weight:800;">${existing ? "Edit Log Belajar" : "Catat Daily Learning"}</h3>
              <button type="button" class="icon-btn" id="ll-m-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
            </div>
            <form id="ll-form">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div class="field-group"><label class="field-label">Tanggal</label><div class="field-input-wrap"><input id="ll-date" type="date" value="${esc(existing?.date || todayISO)}" required /></div></div>
                <div class="field-group"><label class="field-label">Fokus</label><div class="field-input-wrap"><input id="ll-focus" value="${esc(existing?.focus || "")}" placeholder="Contoh: SQL / Bahasa Inggris" required /></div></div>
              </div>
              <div class="field-group"><label class="field-label">Materi yang Dipelajari</label><div class="field-input-wrap"><input id="ll-topic" value="${esc(existing?.topic || "")}" placeholder="Contoh: JOIN & GROUP BY untuk analisis data" required /></div></div>
              <div class="field-group"><label class="field-label">Bukti / Output</label><div class="field-input-wrap"><input id="ll-out" value="${esc(existing?.output || "")}" placeholder="Ringkasan / latihan soal / mini project" /></div></div>
              <div class="field-group"><label class="field-label">Langkah Berikutnya</label><div class="field-input-wrap"><input id="ll-next" value="${esc(existing?.nextStep || "Lanjut latihan praktik")}" /></div></div>
              <button type="submit" class="btn-primary">${existing ? "Simpan Perubahan" : "Simpan Log Belajar"}</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#ll-m-close")?.addEventListener("click", () => app.closeModal());
            mEl.querySelector("#ll-form").addEventListener("submit", e => {
              e.preventDefault();
              const date = mEl.querySelector("#ll-date").value;
              const focus = mEl.querySelector("#ll-focus").value.trim();
              const topic = mEl.querySelector("#ll-topic").value.trim();
              const output = mEl.querySelector("#ll-out").value.trim() || "Catatan pemahaman";
              const nextStep = mEl.querySelector("#ll-next").value.trim() || "Lanjut latihan";
              if (!focus || !topic) return;
              Store.update(s => {
                s.career.tab = "learning";
                if (existing) {
                  const target = s.career.learningLogs.find(l => l.id === existing.id);
                  if (target) { target.date = date; target.focus = focus; target.topic = topic; target.output = output; target.nextStep = nextStep; }
                } else {
                  s.career.learningLogs.unshift({
                    id: "ll" + Date.now(),
                    date,
                    day: "Harian",
                    focus,
                    topic,
                    output,
                    status: "Sedang dipelajari",
                    progress: 25,
                    notes: "",
                    nextStep,
                    checks: { core: true, practice: false, toefl: false, portfolio: false }
                  });
                }
              });
              app.closeModal();
              app.toast(existing ? "📚 Log belajar diperbarui!" : "📚 Log belajar tersimpan!");
              app.render(true);
            });
          });
        };

        const openStageModal = (existing = null) => {
          const nextNum = Store.get().career.pmRoadmap.length + 1;
          app.openModal(`
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <h3 style="font-size:18px;font-weight:800;">${existing ? "Edit Tahap Roadmap" : "Tambah Tahap Career Roadmap"}</h3>
              <button type="button" class="icon-btn" id="pm-m-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
            </div>
            <form id="pm-stage-form">
              <div style="display:grid;grid-template-columns:1fr 2fr;gap:10px;">
                <div class="field-group"><label class="field-label">Tahap</label><div class="field-input-wrap"><input id="pms-stage" value="${esc(existing?.stage || `Step ${nextNum}`)}" required /></div></div>
                <div class="field-group"><label class="field-label">Judul Tahap</label><div class="field-input-wrap"><input id="pms-title" value="${esc(existing?.title || "")}" placeholder="Contoh: Bangun Portofolio & Simulasi Interview" required /></div></div>
              </div>
              <div class="field-group"><label class="field-label">Topik yang Dipelajari</label><div class="field-input-wrap"><input id="pms-topics" value="${esc(existing?.topics || "")}" placeholder="Rincian skill/materi utama..." required /></div></div>
              <div class="field-group"><label class="field-label">Target Output</label><div class="field-input-wrap"><input id="pms-out" value="${esc(existing?.output || "")}" placeholder="Contoh: 1 case study / sertifikat / proyek mini" required /></div></div>
              <button type="submit" class="btn-primary">${existing ? "Simpan Tahap" : "Tambah ke Roadmap"}</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#pm-m-close")?.addEventListener("click", () => app.closeModal());
            mEl.querySelector("#pm-stage-form").addEventListener("submit", e => {
              e.preventDefault();
              const stage = mEl.querySelector("#pms-stage").value.trim() || `Step ${nextNum}`;
              const title = mEl.querySelector("#pms-title").value.trim();
              const topics = mEl.querySelector("#pms-topics").value.trim();
              const output = mEl.querySelector("#pms-out").value.trim();
              if (!title) return;
              Store.update(s => {
                if (existing) {
                  const target = s.career.pmRoadmap.find(x => x.id === existing.id);
                  if (target) { target.stage = stage; target.title = title; target.topics = topics; target.output = output; }
                } else {
                  s.career.pmRoadmap.push({ id: "pm" + Date.now(), stage, title, topics, output, done: false });
                }
              });
              app.closeModal();
              app.toast(existing ? "✨ Tahap roadmap diperbarui!" : "✨ Tahap baru ditambahkan!");
              app.render(true);
            });
          });
        };

        const openProjectModal = (existing = null) => {
          const basePeriods = [
            "Jan 2027", "Feb 2027", "Mar 2027", "Apr 2027", "Mei 2027", "Jun 2027",
            "Jul 2027", "Agu 2027", "Sep 2027", "Okt 2027", "Nov 2027", "Des 2027",
            "Q1 2027", "Q2 2027", "Q3 2027", "Q4 2027",
            "Semester Ganjil", "Semester Genap"
          ];
          const savedCustom = Array.isArray(Store.get().career.customPeriods) ? Store.get().career.customPeriods : [];
          const allPeriods = [...new Set([...basePeriods, ...savedCustom])];
          const curPeriod = existing?.month || "Q1 2027";
          const isCustomInit = Boolean(curPeriod && !allPeriods.includes(curPeriod));
          app.openModal(`
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <h3 style="font-size:18px;font-weight:800;">${existing ? "Edit Proyek Portfolio" : "Tambah Proyek Portfolio"}</h3>
              <button type="button" class="icon-btn" id="pr-m-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
            </div>
            <form id="pr-form">
              <div class="field-group"><label class="field-label">Nama Proyek</label><div class="field-input-wrap"><input id="pr-name" value="${esc(existing?.name || "")}" placeholder="Contoh: Aplikasi Booking Klinik / Analisis Penjualan" required /></div></div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div class="field-group">
                  <label class="field-label">Periode / Bulan</label>
                  <select id="pr-month-sel" class="mini-input" style="height:44px;width:100%;">
                    ${allPeriods.map(p => `<option value="${esc(p)}" ${!isCustomInit && curPeriod === p ? "selected" : ""}>${esc(p)}</option>`).join("")}
                    <option value="__custom__" ${isCustomInit ? "selected" : ""}>+ Tambah / Edit Periode Sendiri...</option>
                  </select>
                </div>
                <div class="field-group"><label class="field-label">Jenis Proyek</label><div class="field-input-wrap"><input id="pr-kind" value="${esc(existing?.kind || "Personal Project")}" /></div></div>
              </div>
              <div class="field-group" id="pr-month-custom-wrap" style="display:${isCustomInit ? "block" : "none"};">
                <label class="field-label">Tulis Periode Sendiri (otomatis tersimpan di daftar)</label>
                <div class="field-input-wrap"><input id="pr-month-custom" value="${esc(isCustomInit ? curPeriod : "")}" placeholder="Contoh: Mar–Mei 2027 / Semester 6 / Libur Kuliah" /></div>
              </div>
              <div class="field-group"><label class="field-label">Masalah yang Diselesaikan</label><div class="field-input-wrap"><input id="pr-prob" value="${esc(existing?.problem || "")}" placeholder="Masalah utama yang ingin dipecahkan..." required /></div></div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div class="field-group"><label class="field-label">Peranmu</label><div class="field-input-wrap"><input id="pr-role" value="${esc(existing?.role || "Creator / Builder")}" /></div></div>
                <div class="field-group"><label class="field-label">Tools / Tech Stack</label><div class="field-input-wrap"><input id="pr-stack" value="${esc(existing?.stack || "")}" placeholder="Figma, Excel, Python..." /></div></div>
              </div>
              <div class="field-group"><label class="field-label">Bukti Hasil / Link Demo</label><div class="field-input-wrap"><input id="pr-proof" value="${esc(existing?.proof || "Slide / demo / repo link")}" /></div></div>
              <button type="submit" class="btn-primary">${existing ? "Simpan Proyek" : "Tambah ke Portfolio"}</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#pr-m-close")?.addEventListener("click", () => app.closeModal());
            const selEl = mEl.querySelector("#pr-month-sel");
            const customWrap = mEl.querySelector("#pr-month-custom-wrap");
            const customInp = mEl.querySelector("#pr-month-custom");
            selEl.addEventListener("change", () => {
              const isCustom = selEl.value === "__custom__";
              customWrap.style.display = isCustom ? "block" : "none";
              if (isCustom) customInp.focus();
            });
            mEl.querySelector("#pr-form").addEventListener("submit", e => {
              e.preventDefault();
              const name = mEl.querySelector("#pr-name").value.trim();
              if (!name) return;
              const isCustom = selEl.value === "__custom__";
              const chosenMonth = isCustom ? (customInp.value.trim() || "2027") : selEl.value;
              const payload = {
                month: chosenMonth,
                name,
                kind: mEl.querySelector("#pr-kind").value.trim() || "Portfolio",
                problem: mEl.querySelector("#pr-prob").value.trim(),
                role: mEl.querySelector("#pr-role").value.trim() || "Creator",
                stack: mEl.querySelector("#pr-stack").value.trim() || "-",
                proof: mEl.querySelector("#pr-proof").value.trim() || "Case study & demo"
              };
              Store.update(s => {
                if (isCustom && chosenMonth) {
                  s.career.customPeriods = Array.isArray(s.career.customPeriods) ? s.career.customPeriods : [];
                  if (!allPeriods.includes(chosenMonth) && !s.career.customPeriods.includes(chosenMonth)) {
                    s.career.customPeriods.push(chosenMonth);
                  }
                }
                if (existing) {
                  const target = s.career.projects.find(p => p.id === existing.id);
                  if (target) Object.assign(target, payload);
                } else {
                  s.career.projects.unshift({ id: "pr" + Date.now(), ...payload, status: "Planned", repo: "" });
                }
              });
              app.closeModal();
              app.toast(existing ? "🚀 Proyek diperbarui!" : "🚀 Proyek ditambahkan ke Portfolio!");
              app.render(true);
            });
          });
        };

        el.querySelector("#cr-back").addEventListener("click", () => app.navigate("home"));
        el.querySelectorAll("[data-crtab]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.career.tab = btn.dataset.crtab; });
            app.render(true);
          });
        });

        // Header context-aware + button
        el.querySelector("#cr-add-btn")?.addEventListener("click", () => {
          if (tab === "semester") openCourseModal(null);
          else if (tab === "learning") openLearningModal(null);
          else if (tab === "pm") openStageModal(null);
          else openProjectModal(null);
        });

        // Tab 1: Courses, Checklist, Topics
        el.querySelector("#btn-add-course")?.addEventListener("click", () => openCourseModal(null));
        el.querySelectorAll("[data-sc-status]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const c = s.career.semesterCourses.find(x => x.id === btn.dataset.scStatus);
              if (c) c.status = courseStatuses[(courseStatuses.indexOf(c.status) + 1) % courseStatuses.length];
            });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-sc-edit]").forEach(btn => {
          btn.addEventListener("click", () => {
            const c = Store.get().career.semesterCourses.find(x => x.id === btn.dataset.scEdit);
            if (c) openCourseModal(c);
          });
        });
        el.querySelectorAll("[data-sc-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              s.career.semesterCourses = s.career.semesterCourses.filter(x => x.id !== btn.dataset.scDel);
            });
            app.toast("Mata kuliah dihapus");
            app.render(true);
          });
        });

        el.querySelectorAll("[data-kp-toggle]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const it = s.career.kpChecklist.find(x => x.id === btn.dataset.kpToggle);
              if (it) it.done = !it.done;
            });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-kp-edit]").forEach(inp => {
          inp.addEventListener("input", () => {
            Store.update(s => {
              const it = s.career.kpChecklist.find(x => x.id === inp.dataset.kpEdit);
              if (it) it.text = inp.value;
            });
          });
        });
        el.querySelectorAll("[data-kp-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              s.career.kpChecklist = s.career.kpChecklist.filter(x => x.id !== btn.dataset.kpDel);
            });
            app.render(true);
          });
        });
        el.querySelector("#kp-quick-form")?.addEventListener("submit", e => {
          e.preventDefault();
          const inp = el.querySelector("#kp-quick-input");
          const val = inp?.value.trim();
          if (!val) return;
          Store.update(s => {
            s.career.kpChecklist.push({ id: "kp" + Date.now(), text: val, done: false });
          });
          app.toast("Checklist ditambahkan!");
          app.render(true);
        });

        el.querySelectorAll("[data-elc-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.dataset.elcDel);
            Store.update(s => {
              s.career.electives.splice(idx, 1);
            });
            app.render(true);
          });
        });
        el.querySelector("#elc-quick-form")?.addEventListener("submit", e => {
          e.preventDefault();
          const inp = el.querySelector("#elc-quick-input");
          const val = inp?.value.trim();
          if (!val) return;
          Store.update(s => {
            if (!s.career.electives.includes(val)) s.career.electives.push(val);
          });
          app.toast(`Topik "${val}" ditambahkan!`);
          app.render(true);
        });

        // Tab 2: Daily Learning
        el.querySelectorAll("[data-lview]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.career.learningView = btn.dataset.lview; });
            app.render(true);
          });
        });
        el.querySelector("#ll-filter-status")?.addEventListener("change", (e) => {
          Store.update(s => { s.career.learningStatusFilter = e.target.value; });
          app.render(true);
        });
        el.querySelectorAll("[data-ll-status]").forEach(sel => {
          sel.addEventListener("change", () => {
            Store.update(s => {
              const l = s.career.learningLogs.find(x => x.id === sel.dataset.llStatus);
              if (l) l.status = sel.value;
            });
            app.toast(`Status diubah ke "${sel.value}"`);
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
        el.querySelectorAll("[data-ll-edit]").forEach(btn => {
          btn.addEventListener("click", () => {
            const log = Store.get().career.learningLogs.find(x => x.id === btn.dataset.llEdit);
            if (log) openLearningModal(log);
          });
        });
        el.querySelectorAll("[data-ll-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              s.career.learningLogs = s.career.learningLogs.filter(x => x.id !== btn.dataset.llDel);
            });
            app.toast("Log belajar dihapus");
            app.render(true);
          });
        });

        // Tab 3: Career Roadmap
        el.querySelector("#btn-add-stage")?.addEventListener("click", () => openStageModal(null));
        el.querySelectorAll("[data-pm-toggle]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const p = s.career.pmRoadmap.find(x => x.id === btn.dataset.pmToggle);
              if (p) p.done = !p.done;
            });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-pm-edit]").forEach(btn => {
          btn.addEventListener("click", () => {
            const p = Store.get().career.pmRoadmap.find(x => x.id === btn.dataset.pmEdit);
            if (p) openStageModal(p);
          });
        });
        el.querySelectorAll("[data-pm-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              s.career.pmRoadmap = s.career.pmRoadmap.filter(x => x.id !== btn.dataset.pmDel);
            });
            app.toast("Tahap roadmap dihapus");
            app.render(true);
          });
        });

        // Tab 4: Portfolio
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
        el.querySelectorAll("[data-pr-edit]").forEach(btn => {
          btn.addEventListener("click", () => {
            const p = Store.get().career.projects.find(x => x.id === btn.dataset.prEdit);
            if (p) openProjectModal(p);
          });
        });
        el.querySelectorAll("[data-pr-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              s.career.projects = s.career.projects.filter(x => x.id !== btn.dataset.prDel);
            });
            app.toast("Proyek dihapus");
            app.render(true);
          });
        });
      }
    };
  };
})();
