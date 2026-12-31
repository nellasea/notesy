/* Home (Today) Dashboard & Explore/Search Screens
   Fuses Day Planner Pro Hero, Top Deadlines + Real Notifications, Food & Water Nutrition Schedule,
   Illustrated Workspace Templates & Sleep Arc */
window.Notesy = window.Notesy || {};
window.Notesy.Screens = window.Notesy.Screens || {};

let lastHighlightedIds = new Set();

function escHome(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildDayRingSvg(timelineItems) {
  const r = 36;
  const cx = 46, cy = 46;
  const circ = 2 * Math.PI * r;
  const segments = timelineItems.slice(0, 6).map(item => {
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
      <path d="M 34 110 A 76 76 0 0 1 186 110" fill="none" stroke="transparent" stroke-width="34" stroke-linecap="round" />
      <path d="M 34 110 A 76 76 0 0 1 186 110" fill="none" stroke="var(--border-strong)" stroke-width="11" stroke-linecap="round" stroke-dasharray="3 6" />
      <path id="sleep-arc-fill" d="M 34 110 A 76 76 0 0 1 186 110" fill="none" stroke="url(#sleepGrad)" stroke-width="11" stroke-linecap="round"
        stroke-dasharray="${fillLen.toFixed(1)} ${halfCirc.toFixed(1)}" />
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

function buildNutritionRecommendation(water, nutrition) {
  const missingTargets = (nutrition.targets || []).filter(t => !t.met);
  const nextMeal = (nutrition.meals || []).find(m => !m.done);
  const waterDeficit = Math.max(0, (water.goal || 8) - (water.glasses || 0));

  if (!missingTargets.length && !nextMeal && waterDeficit === 0) {
    return "✨ Keren! Semua target nutrisi, jadwal makan sehat, dan hidrasi harianmu sudah terpenuhi.";
  }
  if (missingTargets.length) {
    const top = missingTargets.slice(0, 2);
    const tipList = top.map(t => `${t.label} (${t.tip})`).join(" & ");
    return `💡 Rekomendasi nutrisi hari ini: penuhi ${tipList}.${nextMeal ? ` Berikutnya: ${nextMeal.slot} jam ${nextMeal.time}.` : ""}`;
  }
  if (waterDeficit > 0) {
    return `💧 Nutrisi sudah mantap! Tinggal ${waterDeficit} gelas air lagi untuk mencapai target harian.`;
  }
  return `🥗 Jadwal makan berikutnya: ${nextMeal.slot} (${nextMeal.time}) — ${nextMeal.title}.`;
}

/* Interactive Smart Day Planner Modal ("Plan My Day") */
function openPlanMyDayModal(app) {
  const { Store, Icons } = window.Notesy;
  const st = Store.get();
  let style = "balanced";
  let startHour = st.preferences.planStart || 8;
  let endHour = st.preferences.planEnd || 21;
  const pendingTasks = st.tasks.filter(t => !t.done);
  const unplannedCount = pendingTasks.filter(t => t.plannedHour === null || t.plannedHour === undefined).length;
  let rebalance = unplannedCount === 0;
  let selectedIds = new Set(
    rebalance
      ? pendingTasks.map(t => t.id)
      : pendingTasks.filter(t => t.plannedHour === null || t.plannedHour === undefined).map(t => t.id)
  );

  function renderModal() {
    const state = Store.get();
    const allPending = state.tasks.filter(t => !t.done);
    const activeDeadlines = (state.deadlines || []).filter(d => !d.done);
    const preview = Store.smartPlanDay({
      style,
      startHour,
      endHour,
      rebalance,
      taskIds: Array.from(selectedIds),
      commit: false
    });

    const hourOpts = (sel) => {
      let out = "";
      for (let h = 6; h <= 22; h++) {
        out += `<option value="${h}" ${h === sel ? "selected" : ""}>${String(h).padStart(2, "0")}:00</option>`;
      }
      return out;
    };

    app.openModal(`
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
        <div>
          <h3 style="font-size:18px;font-weight:800;line-height:1.15;">✨ Smart Plan My Day</h3>
          <span style="font-size:11.5px;color:var(--text-secondary);">Susun tugas ke jam kosong otomatis (hindari bentrok kelas & jam makan siang)</span>
        </div>
        <button type="button" class="icon-btn" id="pm-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
      </div>

      <!-- Quick Add inside Planner -->
      <form id="pm-quick-add" style="display:flex;gap:7px;margin-bottom:12px;">
        <input id="pm-new-task" class="mini-input" style="flex:1;" placeholder="+ Tambah tugas baru untuk hari ini..." autocomplete="off" />
        <button type="submit" class="pill-btn brand" style="padding:7px 13px;">Tambah</button>
      </form>

      <!-- Planning Style -->
      <div style="font-size:10.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);margin-bottom:6px;">Gaya Penjadwalan</div>
      <div class="pm-style-grid">
        ${[
          { id: "balanced", emoji: "⚡", title: "Seimbang", sub: "Pagi, siang & sore" },
          { id: "morning", emoji: "☀️", title: "Fokus Pagi", sub: "Slot awal dulu" },
          { id: "light", emoji: "🌿", title: "Santai", sub: "Jeda lega (2 jam)" }
        ].map(opt => `
          <button type="button" class="pm-style-card ${style === opt.id ? "active" : ""}" data-pm-style="${opt.id}">
            <span>${opt.emoji}</span>
            <strong>${opt.title}</strong>
            <small>${opt.sub}</small>
          </button>
        `).join("")}
      </div>

      <!-- Active Hours + Mode Toggle -->
      <div class="pm-controls-row">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span style="font-size:11.5px;font-weight:700;color:var(--text-secondary);">Jam aktif:</span>
          <select id="pm-start" class="mini-input" style="width:86px;padding:5px 8px;">${hourOpts(startHour)}</select>
          <span style="font-size:11px;color:var(--text-muted);">s/d</span>
          <select id="pm-end" class="mini-input" style="width:86px;padding:5px 8px;">${hourOpts(endHour)}</select>
        </div>
        <button type="button" class="pill-btn ${rebalance ? "active-chip" : ""}" id="pm-rebalance" style="font-size:11px;padding:6px 10px;">
          ${rebalance ? "✓ Susun ulang semua tugas" : "○ Hanya tugas belum terjadwal"}
        </button>
      </div>

      <!-- Tasks Selection -->
      <div style="margin-top:12px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
          <span style="font-size:10.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);">Tugas yang Akan Dijadwalkan (${selectedIds.size}/${allPending.length})</span>
          <button type="button" class="section-link" id="pm-select-all" style="font-size:11px;">Pilih semua</button>
        </div>
        <div class="pm-task-list">
          ${allPending.length ? allPending.map(t => {
            const checked = selectedIds.has(t.id);
            const curSlot = t.plannedHour !== null && t.plannedHour !== undefined ? Store.formatHour(t.plannedHour) : "Belum terjadwal";
            return `
              <button type="button" class="pm-task-row ${checked ? "selected" : ""}" data-pm-task="${t.id}">
                <span class="check-box ${checked ? "checked" : ""}">${Icons.get("check", 11, 2.8)}</span>
                <span style="flex:1;text-align:left;font-size:12.5px;font-weight:600;">${escHome(t.text)}</span>
                <span class="ws-tag" style="margin:0;">${curSlot}</span>
              </button>
            `;
          }).join("") : `<p style="font-size:12px;color:var(--text-secondary);padding:8px;">Semua tugas hari ini sudah selesai! Tambahkan tugas baru di atas atau tarik dari deadline di bawah.</p>`}
        </div>
      </div>

      <!-- Pull from Upcoming Deadlines -->
      ${activeDeadlines.length ? `
        <div style="margin-top:11px;">
          <div style="font-size:10.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);margin-bottom:6px;">Tarik dari Deadline Aktif ke Hari Ini</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${activeDeadlines.slice(0, 4).map(d => `
              <button type="button" class="pill-btn" data-pm-pull-dl="${d.id}" style="font-size:11px;padding:5px 10px;">
                + ${escHome(d.title.slice(0, 28))}${d.title.length > 28 ? "…" : ""}
              </button>
            `).join("")}
          </div>
        </div>
      ` : ""}

      <!-- Live Schedule Preview -->
      <div class="pm-preview-box">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
          <strong style="font-size:12px;">Pratinjau Jadwal Otomatis</strong>
          <span style="font-size:11px;color:var(--text-secondary);">${preview.count} slot siap ditempatkan</span>
        </div>
        ${preview.assignments.length ? `
          <div class="pm-preview-list">
            ${preview.assignments.map(a => `
              <div class="pm-preview-chip">
                <strong>${a.timeLabel}</strong>
                <span>${escHome(a.text)}</span>
              </div>
            `).join("")}
          </div>
        ` : `<p style="font-size:11.5px;color:var(--text-secondary);">Pilih minimal 1 tugas atau aktifkan "Susun ulang semua tugas" untuk melihat hasil jadwal otomatis.</p>`}
      </div>

      <button type="button" class="btn-primary" id="pm-apply" style="margin-top:12px;height:44px;" ${preview.count === 0 ? "disabled" : ""}>
        ✨ Terapkan ${preview.count > 0 ? preview.count + " Jadwal" : "Jadwal"} ke Hari Ini
      </button>
    `, (mEl) => {
      mEl.querySelector("#pm-close")?.addEventListener("click", () => app.closeModal());

      mEl.querySelectorAll("[data-pm-style]").forEach(btn => {
        btn.addEventListener("click", () => {
          style = btn.dataset.pmStyle;
          renderModal();
        });
      });

      mEl.querySelector("#pm-start")?.addEventListener("change", (e) => {
        startHour = Number(e.target.value);
        if (endHour <= startHour + 1) endHour = Math.min(23, startHour + 2);
        renderModal();
      });

      mEl.querySelector("#pm-end")?.addEventListener("change", (e) => {
        endHour = Number(e.target.value);
        if (endHour <= startHour + 1) startHour = Math.max(6, endHour - 2);
        renderModal();
      });

      mEl.querySelector("#pm-rebalance")?.addEventListener("click", () => {
        rebalance = !rebalance;
        const list = Store.get().tasks.filter(t => !t.done);
        selectedIds = new Set(
          rebalance
            ? list.map(t => t.id)
            : list.filter(t => t.plannedHour === null || t.plannedHour === undefined).map(t => t.id)
        );
        renderModal();
      });

      mEl.querySelector("#pm-select-all")?.addEventListener("click", () => {
        rebalance = true;
        selectedIds = new Set(Store.get().tasks.filter(t => !t.done).map(t => t.id));
        renderModal();
      });

      mEl.querySelectorAll("[data-pm-task]").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.pmTask;
          const task = Store.get().tasks.find(t => t.id === id);
          if (selectedIds.has(id)) {
            selectedIds.delete(id);
          } else {
            selectedIds.add(id);
            if (task && task.plannedHour !== null && task.plannedHour !== undefined) {
              rebalance = true;
            }
          }
          renderModal();
        });
      });

      mEl.querySelector("#pm-quick-add")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const inp = mEl.querySelector("#pm-new-task");
        const val = inp.value.trim();
        if (!val) return;
        const added = Store.quickAddAndPlan(val, { autoSlot: false });
        if (added?.task) selectedIds.add(added.task.id);
        renderModal();
      });

      mEl.querySelectorAll("[data-pm-pull-dl]").forEach(btn => {
        btn.addEventListener("click", () => {
          const dl = (Store.get().deadlines || []).find(d => d.id === btn.dataset.pmPullDl);
          if (!dl) return;
          const added = Store.quickAddAndPlan(dl.title, { category: dl.area || "Deadline", autoSlot: false });
          if (added?.task) selectedIds.add(added.task.id);
          app.toast(`Ditambahkan "${dl.title}" ke rencana hari ini`);
          renderModal();
        });
      });

      mEl.querySelector("#pm-apply")?.addEventListener("click", () => {
        const res = Store.smartPlanDay({
          style,
          startHour,
          endHour,
          rebalance,
          taskIds: Array.from(selectedIds),
          commit: true
        });
        lastHighlightedIds = new Set(res.placedIds);
        setTimeout(() => { lastHighlightedIds.clear(); }, 4200);
        window.Notesy.Themes?.playPop(640);
        app.closeModal();
        app.toast(`✨ ${res.count} tugas berhasil dijadwalkan ke timeline!`);
        app.render(true);
        setTimeout(() => {
          document.getElementById("home-timeline-card")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }, 120);
      });
    });
  }

  renderModal();
}

/* Quick Add Deadline Modal (with Reminder Time) */
function openQuickDeadlineModal(app) {
  const { Store, Icons, Notifications } = window.Notesy;
  const today = new Date();
  const nextWeek = new Date(today.getTime() + 3 * 86400000);
  const defaultDate = `${nextWeek.getFullYear()}-${String(nextWeek.getMonth() + 1).padStart(2, "0")}-${String(nextWeek.getDate()).padStart(2, "0")}`;

  app.openModal(`
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
      <div>
        <h3 style="font-size:18px;font-weight:800;">Tambah Deadline Baru</h3>
        <span style="font-size:11.5px;color:var(--text-secondary);">Otomatis muncul di bagian atas & kirim notifikasi pengingat</span>
      </div>
      <button type="button" class="icon-btn" id="qdl-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
    </div>
    <form id="qdl-form">
      <div class="field-group">
        <label class="field-label">Judul Tugas / Deadline</label>
        <div class="field-input-wrap"><input id="qdl-title" placeholder="Contoh: Submit Laporan Statistika" required /></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="field-group">
          <label class="field-label">Tanggal Jatuh Tempo</label>
          <div class="field-input-wrap"><input id="qdl-date" type="date" value="${defaultDate}" required /></div>
        </div>
        <div class="field-group">
          <label class="field-label">Jam Pengingat</label>
          <div class="field-input-wrap"><input id="qdl-time" type="time" value="09:00" /></div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="field-group">
          <label class="field-label">Kategori</label>
          <select id="qdl-area" class="mini-input" style="height:44px;">
            <option value="Kuliah">Kuliah</option>
            <option value="Proyek">Proyek</option>
            <option value="Personal">Personal</option>
            <option value="Administrasi">Administrasi</option>
          </select>
        </div>
        <div class="field-group">
          <label class="field-label">Prioritas</label>
          <select id="qdl-prio" class="mini-input" style="height:44px;">
            <option value="P1">P1 — Penting</option>
            <option value="P2" selected>P2 — Menengah</option>
            <option value="P3">P3 — Santai</option>
          </select>
        </div>
      </div>
      <div class="field-group">
        <label class="field-label">Langkah Berikutnya (Opsional)</label>
        <div class="field-input-wrap"><input id="qdl-next" placeholder="Contoh: Buat kerangka bab 1 dulu" /></div>
      </div>
      <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:600;margin-bottom:14px;cursor:pointer;">
        <input id="qdl-remind" type="checkbox" checked style="width:16px;height:16px;accent-color:var(--rose-600);" />
        Aktifkan notifikasi pengingat H-1 & Hari H
      </label>
      <button type="submit" class="btn-primary">Simpan Deadline & Aktifkan Pengingat</button>
    </form>
  `, (mEl) => {
    mEl.querySelector("#qdl-close")?.addEventListener("click", () => app.closeModal());
    mEl.querySelector("#qdl-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const title = mEl.querySelector("#qdl-title").value.trim();
      const deadline = mEl.querySelector("#qdl-date").value;
      const remindTime = mEl.querySelector("#qdl-time").value || "09:00";
      const area = mEl.querySelector("#qdl-area").value;
      const priority = mEl.querySelector("#qdl-prio").value;
      const nextAction = mEl.querySelector("#qdl-next").value.trim();
      const remind = mEl.querySelector("#qdl-remind").checked;
      if (!title || !deadline) return;

      Store.update(s => {
        if (!Array.isArray(s.deadlines)) s.deadlines = [];
        s.deadlines.unshift({
          id: "dl" + Date.now(),
          title,
          area,
          deadline,
          remindTime,
          remind,
          nextAction,
          priority,
          progress: 0,
          done: false
        });
      });

      if (remind && Notifications && Notifications.getPermission() === "default") {
        await Notifications.requestPermission();
      }
      Notifications?.checkScheduledAlerts();
      app.closeModal();
      app.toast(`📌 Deadline "${title}" tersimpan!`);
      app.render(true);
    });
  });
}

/* Edit Healthy Meal Schedule Modal (Full CRUD: Add, Edit, Delete) */
function openMealEditorModal(app) {
  const { Store, Icons } = window.Notesy;

  const renderModal = () => {
    const meals = Store.get().nutrition?.meals || [];
    app.openModal(`
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
        <div>
          <h3 style="font-size:18px;font-weight:800;">Atur Jadwal Makan Sehat</h3>
          <span style="font-size:11.5px;color:var(--text-secondary);">Tambah, edit jam & menu, atau hapus jadwal makan</span>
        </div>
        <button type="button" class="icon-btn" id="me-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
      </div>
      <form id="me-form" style="display:flex;flex-direction:column;gap:10px;">
        ${meals.map((m, idx) => `
          <div class="meal-edit-row">
            <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px;">
              <input type="text" class="mini-input" data-me-slot="${idx}" value="${escHome(m.slot)}" placeholder="Waktu makan (e.g. Sarapan)" style="flex:1;padding:5px 8px;font-weight:700;" />
              <input type="time" class="mini-input" data-me-time="${idx}" value="${escHome(m.time)}" style="width:100px;padding:5px 8px;" />
              <button type="button" class="mini-act-btn danger" data-me-del="${idx}" title="Hapus jadwal makan">×</button>
            </div>
            <input type="text" class="mini-input" data-me-title="${idx}" value="${escHome(m.title)}" placeholder="Menu makanan sehat..." />
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;">
              <input type="number" class="mini-input" data-me-kcal="${idx}" value="${m.kcal || 350}" placeholder="Kalori (kkal)" />
              <input type="number" class="mini-input" data-me-prot="${idx}" value="${m.protein || 20}" placeholder="Protein (g)" />
            </div>
          </div>
        `).join("")}
        <button type="button" class="btn-soft" id="me-add-meal" style="font-size:12.5px;">+ Tambah Jadwal Makan</button>
        <button type="submit" class="btn-primary" style="margin-top:2px;">Simpan Jadwal Makan</button>
      </form>
    `, (mEl) => {
      const captureDraft = () => {
        Store.update(s => {
          s.nutrition.meals.forEach((m, idx) => {
            const slotVal = mEl.querySelector(`[data-me-slot="${idx}"]`)?.value?.trim();
            const tVal = mEl.querySelector(`[data-me-time="${idx}"]`)?.value;
            const titleVal = mEl.querySelector(`[data-me-title="${idx}"]`)?.value?.trim();
            const kcalVal = Number(mEl.querySelector(`[data-me-kcal="${idx}"]`)?.value || m.kcal);
            const protVal = Number(mEl.querySelector(`[data-me-prot="${idx}"]`)?.value || m.protein);
            if (slotVal) m.slot = slotVal;
            if (tVal) m.time = tVal;
            if (titleVal !== undefined) m.title = titleVal;
            m.kcal = Math.max(0, kcalVal);
            m.protein = Math.max(0, protVal);
          });
        });
      };
      mEl.querySelector("#me-close")?.addEventListener("click", () => app.closeModal());
      mEl.querySelector("#me-add-meal")?.addEventListener("click", () => {
        captureDraft();
        Store.update(s => {
          s.nutrition.meals.push({ id: "m" + Date.now(), slot: "Snack / Tambahan", time: "15:00", title: "Buah segar & air putih", kcal: 180, protein: 6, done: false });
        });
        renderModal();
      });
      mEl.querySelectorAll("[data-me-del]").forEach(btn => {
        btn.addEventListener("click", () => {
          captureDraft();
          const idx = Number(btn.dataset.meDel);
          Store.update(s => { s.nutrition.meals.splice(idx, 1); });
          renderModal();
        });
      });
      mEl.querySelector("#me-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        captureDraft();
        app.closeModal();
        app.toast("🥗 Jadwal makan sehat diperbarui!");
        app.render(true);
      });
    });
  };
  renderModal();
}

window.Notesy.Screens.home = () => {
  const { Icons, Store, Notifications } = window.Notesy;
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

  const nutrition = state.nutrition || { meals: [], targets: [] };
  const mealsDone = nutrition.meals.filter(m => m.done).length;
  const totalKcalDone = nutrition.meals.filter(m => m.done).reduce((sum, m) => sum + (m.kcal || 0), 0);
  const totalProtDone = nutrition.meals.filter(m => m.done).reduce((sum, m) => sum + (m.protein || 0), 0);
  const targetsMet = nutrition.targets.filter(t => t.met).length;
  const nutritionTip = buildNutritionRecommendation(state.water, nutrition);

  const sleepLabel = formatSleepHours(state.sleep.hours);
  const wakeTimeLive = calcWakeTime(state.sleep.bedTime, state.sleep.hours);
  const nextBlock = timeline.find(i => !i.done) || timeline[0];

  // Active deadlines sorted by nearest date first
  const activeDeadlines = (state.deadlines || [])
    .filter(d => !d.done)
    .slice()
    .sort((a, b) => (a.deadline || "9999").localeCompare(b.deadline || "9999"));

  const notifPerm = Notifications?.getPermission ? Notifications.getPermission() : "default";

  // Illustrated Workspace Template Cards
  const boards = [
    {
      id: "study", tag: "Student Hub", title: "Flashcards & Grades",
      sub: `${state.study.examDaysLeft}d to ${state.study.examTitle}`,
      cover: "assets/covers/study.jpg",
      bg: "linear-gradient(135deg, #F5E9D0 0%, #E7D2B0 100%)",
      color: "#5B000A", ic: "gradCap",
      badge: "Cards • GPA"
    },
    {
      id: "journaling", tag: "Journal", title: "Journaling",
      sub: `Jul ${state.journal.selectedDate} • Mood: ${state.journal.mood}`,
      cover: "assets/covers/journal.jpg",
      bg: "linear-gradient(135deg, #F4DFE3 0%, #DAA8B1 100%)",
      color: "#5B000A", ic: "book",
      badge: "Diary • Mood"
    },
    {
      id: "finance", tag: "Finance", title: "Financial Records",
      sub: `${Store.formatShortIDR(fin.balance)} balance`,
      cover: "assets/covers/finance.jpg",
      bg: "linear-gradient(135deg, #ECEFF6 0%, #DCE0EB 100%)",
      color: "#49577A", ic: "wallet",
      badge: "Cashflow • Jars"
    },
    {
      id: "habits", tag: "Wellness", title: "Habits & Streaks",
      sub: `${hStats.doneToday}/${hStats.total} done today`,
      cover: "assets/covers/habits.jpg",
      bg: "linear-gradient(135deg, #F2D3DA 0%, #DA6C81 100%)",
      color: "#5B000A", ic: "flame",
      badge: "Streaks • Daily"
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
    if (!list.length) return `<div class="swim-empty">Slot kosong — klik "Plan my day" untuk isi otomatis</div>`;
    return list.map((item, i) => `
      <div class="t-block ${pickTone(item, offset + i)} ${item.done ? "done" : ""} ${lastHighlightedIds.has(item.id) ? "just-planned" : ""}" data-block-id="${item.id}" data-block-kind="${item.kind}">
        <div class="t-block-top">
          <span>${item.timeLabel}</span>
          <span>${item.done ? "✓ DONE" : (item.kind === "course" ? "CLASS" : "TASK")}</span>
        </div>
        <strong>${escHome(item.title)}</strong>
        <span>${escHome(item.subtitle)}</span>
      </div>
    `).join("");
  }

  return {
    activeTab: "home",
    html: `
      <div class="screen">
        <!-- Top Utility Bar (Live Real-Time Date & Clock) -->
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;gap:8px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span style="font-size:12px;font-weight:700;color:var(--text-secondary);">Today • ${Store.getTodayInfo().fullLabel} • <strong id="live-home-clock" style="font-variant-numeric:tabular-nums;">${Store.getTodayInfo().timeStr}</strong></span>
            <span class="ws-tag" style="margin:0;">${isDark ? "Burgundy Velvet" : "Cherry Cream"}</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button class="icon-btn" id="btn-home-theme" title="Toggle Daylight / Berry Glass">
              ${Icons.get(isDark ? "sun" : "moon", 17)}
            </button>
            <button class="icon-btn accent" id="btn-home-ai" title="Ask Notesy Assistant">
              ${Icons.get("sparkle", 17)}
            </button>
            <button class="icon-btn" id="btn-home-notif" title="Pusat Notifikasi & Pengingat" style="position:relative;">
              ${Icons.get("bell", 17)}
              <span class="notif-count-badge" data-notif-badge style="display:none;">0</span>
            </button>
          </div>
        </div>

        <!-- ILLUSTRATED LIVING DAY HERO -->
        <section class="day-hero">
          ${Icons.heroLandscape(isDark)}
          <div class="hero-overlay"></div>
          <div class="hero-top">
            <div>
              <div class="hero-date-pill">
                ${Icons.get("calendar", 12)} ${Store.getTodayInfo().heroPill}
              </div>
              <h1 class="hero-greeting">${greetWord}, ${escHome(firstName)}.</h1>
              <p class="hero-sub">${pendingTasks} tasks still ahead • ${state.study.examDaysLeft} days until ${escHome(state.study.examTitle)}</p>
            </div>
            <div class="hero-ring-card" id="hero-ring-jump" style="cursor:pointer;" title="Open Full Schedule">
              ${buildDayRingSvg(timeline)}
              <div class="day-ring-meta">
                <small>Up Next</small>
                <strong>${nextBlock ? nextBlock.timeLabel : "Free"}</strong>
                <span title="${nextBlock ? escHome(nextBlock.title) : "All clear!"}">${nextBlock ? escHome(nextBlock.title) : "All clear!"}</span>
              </div>
            </div>
          </div>

          <!-- Smarter Hero Quick-Add & Plan My Day Bar -->
          <form class="hero-capture-bar" id="hero-quick-form">
            <span style="color:var(--rose-500);display:grid;place-items:center;">${Icons.get("plus", 17, 2.4)}</span>
            <input id="hero-quick-input" type="text" placeholder="Ketik tugas lalu Enter untuk langsung dijadwalkan..." autocomplete="off" />
            <button type="submit" class="pill-btn" id="btn-hero-quick-add" style="padding:7px 11px;font-size:11.5px;">
              + Slot
            </button>
            <button type="button" class="pill-btn violet" id="btn-hero-plan" title="Buka Smart Day Planner untuk atur ulang & pilih gaya jadwal">
              ${Icons.get("wand", 13)} Plan my day${unplanned.length ? ` (${unplanned.length})` : ""}
            </button>
          </form>
        </section>

        <!-- TOP DEADLINES & ACTIVE REMINDERS (Moved to top so users never forget!) -->
        <section class="card top-deadlines-card" id="home-deadlines-card">
          <div class="top-dl-head">
            <div style="display:flex;align-items:center;gap:9px;min-width:0;">
              <span class="top-dl-icon">${Icons.get("bell", 16)}</span>
              <div style="min-width:0;">
                <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                  <strong style="font-size:14.5px;">Upcoming Deadlines</strong>
                  <span class="ws-tag" style="margin:0;">${activeDeadlines.length} aktif</span>
                </div>
                <span style="font-size:11px;color:var(--text-secondary);">
                  ${notifPerm === "granted" ? "🔔 Notifikasi perangkat aktif" : "Tap ikon lonceng untuk aktifkan pengingat otomatis"}
                </span>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
              <button type="button" class="pill-btn brand" id="btn-top-add-dl" style="padding:6px 11px;font-size:11px;">
                ${Icons.get("plus", 12, 2.6)} Deadline
              </button>
              <button type="button" class="section-link" data-open="checkin" style="font-size:11.5px;">Lihat semua</button>
            </div>
          </div>

          ${activeDeadlines.length ? `
            <div class="top-dl-list">
              ${activeDeadlines.slice(0, 4).map(d => {
                const cd = Notifications?.formatCountdown ? Notifications.formatCountdown(d.deadline) : { label: d.deadline, tone: "calm" };
                const remindOn = d.remind !== false;
                return `
                  <div class="top-dl-row">
                    <button type="button" class="check-box" data-home-dl-done="${d.id}" title="Tandai selesai">
                      ${Icons.get("check", 11, 2.8)}
                    </button>
                    <span class="prio-badge prio-${(d.priority || "p2").toLowerCase()}">${escHome(d.priority || "P2")}</span>
                    <button type="button" class="top-dl-main" data-open="checkin">
                      <strong>${escHome(d.title)}</strong>
                      <span>${escHome(d.area)} • ${escHome(d.deadline)}${d.remindTime ? ` (${escHome(d.remindTime)})` : ""}</span>
                    </button>
                    <span class="dl-cd-pill tone-${cd.tone}">${escHome(cd.label)}</span>
                    <button type="button" class="dl-bell-btn ${remindOn ? "on" : ""}" data-home-dl-remind="${d.id}" title="${remindOn ? "Notifikasi aktif (klik untuk matikan)" : "Notifikasi nonaktif (klik untuk aktifkan)"}">
                      ${Icons.get("bell", 13)}
                    </button>
                    <button type="button" class="pill-btn" data-home-dl-slot="${d.id}" title="Masukkan ke jadwal hari ini" style="padding:4px 8px;font-size:10.5px;">
                      + Hari ini
                    </button>
                  </div>
                `;
              }).join("")}
            </div>
          ` : `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:14px;background:var(--bg-subtle);margin-top:8px;">
              <span style="font-size:12px;font-weight:600;color:var(--text-secondary);">✨ Semua deadline beres! Tambah deadline baru biar selalu diingatkan.</span>
            </div>
          `}
        </section>

        <!-- 4 PASTEL / GLASS KPI CARDS -->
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

        <!-- YOUR DAY VISUAL TIMELINE -->
        <section class="card timeline-card" id="home-timeline-card">
          <div class="timeline-head">
            <div>
              <h2>Your day</h2>
              <p>${timeline.length} blocks planned • ${unplanned.length} waiting in To Plan</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="pill-btn" data-open="schedule">${Icons.get("calendar", 13)} Full Schedule</button>
              <button class="pill-btn brand" id="btn-timeline-plan">${Icons.get("sparkle", 13)} Smart Plan</button>
            </div>
          </div>

          ${unplanned.length ? `
            <div class="unplanned-strip">
              <span class="unplanned-label">To plan</span>
              ${unplanned.map(t => `
                <button class="unplanned-pill" data-plan-one="${t.id}" title="Klik untuk langsung isi ke jam kosong berikutnya">
                  <span class="unplanned-dot" style="background:${t.color || "#BF2B54"};"></span>
                  ${escHome(t.text)}
                </button>
              `).join("")}
            </div>
          ` : `
            <div class="unplanned-strip" style="justify-content:space-between;">
              <span style="font-size:12px;font-weight:700;color:var(--kpi-finance-accent);">✓ Semua tugas terjadwal! Klik "Smart Plan" untuk atur ulang gaya jadwal atau tarik deadline.</span>
            </div>
          `}

          <div class="swimlane">
            <div class="swim-label"><strong>Morning</strong><span>08:00–12:00</span></div>
            <div class="swim-blocks">${renderSwimBlocks(morningItems)}</div>
          </div>
          <div class="swimlane">
            <div class="swim-label"><strong>Afternoon</strong><span>12:00–17:00</span></div>
            <div class="swim-blocks">${renderSwimBlocks(afternoonItems, 2)}</div>
          </div>
          <div class="swimlane">
            <div class="swim-label"><strong>Evening</strong><span>17:00–22:00</span></div>
            <div class="swim-blocks">${renderSwimBlocks(eveningItems, 4)}</div>
          </div>
        </section>

        <!-- TACTILE WELLNESS ROW: FOOD & WATER (Hydration + Healthy Meal Schedule + Nutrition Targets) + SLEEP -->
        <section class="wellness-row wellness-rich">
          <div class="card food-water-card">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:8px;">
                <span style="width:30px;height:30px;border-radius:10px;background:var(--sky-100);color:var(--kpi-water-accent);display:grid;place-items:center;">${Icons.get("droplet", 16)}</span>
                <div>
                  <strong style="font-size:15px;display:block;line-height:1.15;">Food & water</strong>
                  <span style="font-size:11px;color:var(--text-muted);">${totalKcalDone} kkal • ${totalProtDone}g protein tercatat</span>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <button type="button" class="pill-btn" id="btn-edit-water-goal" style="padding:5px 10px;font-size:11px;">Target Air</button>
                <button type="button" class="pill-btn" id="btn-edit-meals" style="padding:5px 10px;font-size:11px;">Atur Menu</button>
                <span class="ws-tag" style="margin:0;background:var(--sky-100);color:var(--kpi-water-accent);">
                  ${state.water.glasses}/${state.water.goal} air • ${mealsDone}/${nutrition.meals.length} makan
                </span>
              </div>
            </div>

            <div class="food-water-grid">
              <!-- Left: Hydration Glass -->
              <div class="water-widget-body">
                <div class="glass-vessel" id="water-glass-tap" title="Tap gelas untuk +1">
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

              <!-- Right: Healthy Meal Schedule -->
              <div class="meal-schedule-col">
                <div class="meal-col-head">
                  <strong>Jadwal Makan Sehat</strong>
                  <span>${mealsDone}/${nutrition.meals.length} selesai</span>
                </div>
                <div class="meal-list">
                  ${nutrition.meals.map(m => `
                    <button type="button" class="meal-row ${m.done ? "is-done" : ""}" data-meal-toggle="${m.id}">
                      <span class="check-box ${m.done ? "checked" : ""}">${Icons.get("check", 11, 2.8)}</span>
                      <span class="meal-time">${escHome(m.time)}</span>
                      <div class="meal-info">
                        <strong>${escHome(m.slot)}</strong>
                        <span>${escHome(m.title)}</span>
                      </div>
                      <span class="meal-macro">${m.kcal} kkal</span>
                    </button>
                  `).join("")}
                </div>
              </div>
            </div>

            <!-- Nutrition Recommendations Checklist & Dynamic Tip (Full CRUD) -->
            <div class="nutrition-panel">
              <div class="nutrition-head">
                <strong>Rekomendasi Nutrisi Harian</strong>
                <span style="display:inline-flex;align-items:center;gap:6px;">
                  <span>${targetsMet}/${nutrition.targets.length} terpenuhi</span>
                  <button type="button" class="mini-act-btn" id="btn-add-nutri">+ Target</button>
                </span>
              </div>
              <div class="nutrition-chips">
                ${nutrition.targets.map(nt => `
                  <span style="display:inline-flex;align-items:center;gap:3px;">
                    <button type="button" class="nutri-chip ${nt.met ? "met" : ""}" data-nutri-toggle="${nt.id}" title="${escHome(nt.tip)}">
                      <span>${nt.met ? "✓" : "+"}</span>
                      <strong>${escHome(nt.label)}</strong>
                      <small>${escHome(nt.goal)}</small>
                    </button>
                    <button type="button" class="mini-act-btn" data-nutri-edit="${nt.id}" title="Edit target">✎</button>
                    <button type="button" class="mini-act-btn danger" data-nutri-del="${nt.id}" title="Hapus target">×</button>
                  </span>
                `).join("")}
              </div>
              <div class="nutrition-tip-box">${escHome(nutritionTip)}</div>
            </div>
          </div>

          <div class="card">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <div style="display:flex;align-items:center;gap:8px;">
                <span style="width:30px;height:30px;border-radius:10px;background:var(--violet-100);color:var(--kpi-study-accent);display:grid;place-items:center;">${Icons.get("moon", 16)}</span>
                <strong style="font-size:15px;">Sleep</strong>
              </div>
              <button type="button" id="sleep-time-span" title="Tap untuk atur jam tidur" style="font-size:11.5px;color:var(--text-muted);font-variant-numeric:tabular-nums;padding:4px 8px;border-radius:999px;background:var(--bg-subtle);">${state.sleep.bedTime} → ${wakeTimeLive} ✎</button>
            </div>

            <div class="sleep-arc-wrap">
              ${buildSleepArcSvg(state.sleep.hours)}
              <div class="sleep-arc-readout">
                <strong id="sleep-hours-val">${sleepLabel}</strong>
                <span id="sleep-qual-val">${getSleepQuality(state.sleep.hours)}</span>
              </div>
            </div>

            <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center;margin-top:4px;">
              ${state.sleep.checks.map(ch => `
                <span style="display:inline-flex;align-items:center;gap:3px;">
                  <button class="pill-btn ${ch.done ? "active-chip" : ""}" data-sleep-chk="${ch.id}" style="font-size:11px;padding:6px 10px;">
                    ${ch.done ? "✓" : "○"} ${escHome(ch.text)}
                  </button>
                  <button type="button" class="mini-act-btn danger" data-sleep-del="${ch.id}" style="padding:3px 6px;" title="Hapus">×</button>
                </span>
              `).join("")}
              <button type="button" class="pill-btn" id="btn-add-sleep-chk" style="font-size:11px;padding:6px 10px;">+ Check</button>
            </div>
          </div>
        </section>

        <!-- MY WORKSPACES — FULL-WIDTH ILLUSTRATED TEMPLATE CARDS (Recent Notes removed from Home) -->
        <section style="margin-bottom:18px;">
          <div class="section-row" style="margin-top:4px;">
            <h2>My Workspaces</h2>
            <button class="section-link" data-open="search">Explore all</button>
          </div>
          <div class="workspace-grid workspace-grid-4">
            ${boards.map(b => `
              <button class="ws-card" data-open="${b.id}">
                <div class="ws-cover ws-cover-art" style="background:${b.bg};">
                  <img class="ws-cover-img" src="${b.cover}" alt="${escHome(b.title)} template cover" loading="lazy" />
                  <div class="ws-cover-scrim"></div>
                  <div class="ws-cover-top">
                    <div class="ws-cover-icon" style="color:${b.color};">${Icons.get(b.ic, 17, 2.2)}</div>
                    <span class="ws-cover-pill" style="color:${b.color};">${escHome(b.badge)}</span>
                  </div>
                  <span class="ws-open-pill" style="color:${b.color};">Open ›</span>
                </div>
                <span class="ws-tag">${b.tag}</span>
                <h3>${b.title}</h3>
                <p>${b.sub}</p>
              </button>
            `).join("")}
          </div>
        </section>

        <!-- 2027 LIFE OS HUB -->
        <section style="margin-top:14px;">
          <div class="section-row">
            <h2>2027 Life OS — Pusat Kendali Aktivitas</h2>
            <button class="section-link" id="btn-home-colors">🎨 Colors & Sounds</button>
          </div>
          <div class="life-os-grid">
            ${[
              { id: "notebook", title: "Agenda Notebook", sub: "Spiral hourly 06:00–21:00 & Top 3", ic: "book" },
              { id: "month", title: "Week / Month / Year", sub: "Kalender 2027 & peta 12 bulan", ic: "calendar" },
              { id: "vision", title: "Vision Board", sub: "Foto, wallpaper HP & 8 my folders", ic: "image" },
              { id: "checkin", title: "Daily Check-in", sub: `Mode: ${state.checkin?.mode === "bad" ? "Low Energy" : state.checkin?.mode === "free" ? "Free Day" : "Productive Day"}`, ic: "compass" },
              { id: "goals", title: "Goals & Roadmap", sub: `${(state.goals2027?.roadmap || []).filter(r => r.done).length}/12 bln • Kuartal & Ritme`, ic: "target" },
              { id: "career", title: "Academic & Career", sub: "Courses • Skills & Portfolio", ic: "briefcase" },
              { id: "wishlist", title: "Wishlist & Budget+", sub: "Monthly Budget • Savings Jars • No-Spend", ic: "gift" },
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
        </section>
      </div>
    `,
    bind(el, app) {
      // Live clock ticker on Today screen
      const clockInterval = setInterval(() => {
        const clk = document.getElementById("live-home-clock");
        if (clk) clk.textContent = Store.getTodayInfo().timeStr;
      }, 15000);

      el.querySelector("#btn-edit-water-goal")?.addEventListener("click", () => {
        const w = Store.get().water;
        app.openModal(`
          <h3 style="font-size:17px;font-weight:800;margin-bottom:12px;">Atur Target Air Minum</h3>
          <form id="wg-home-form">
            <div class="field-group"><label class="field-label">Target Gelas per Hari</label><div class="field-input-wrap"><input id="wgh-goal" type="number" min="2" max="20" value="${w.goal}" required /></div></div>
            <div class="field-group"><label class="field-label">Volume per Gelas (ml)</label><div class="field-input-wrap"><input id="wgh-ml" type="number" min="100" max="1000" step="50" value="${w.mlPerGlass || 250}" required /></div></div>
            <button type="submit" class="btn-primary">Simpan Target</button>
          </form>
        `, (mEl) => {
          mEl.querySelector("#wg-home-form").addEventListener("submit", (e) => {
            e.preventDefault();
            Store.update(s => {
              s.water.goal = Math.max(2, Math.min(20, Number(mEl.querySelector("#wgh-goal").value) || 8));
              s.water.mlPerGlass = Math.max(100, Math.min(1000, Number(mEl.querySelector("#wgh-ml").value) || 250));
            });
            app.closeModal();
            app.toast("💧 Target air diperbarui!");
            app.render(true);
          });
        });
      });

      el.querySelector("#btn-add-nutri")?.addEventListener("click", () => {
        app.openModal(`
          <h3 style="font-size:17px;font-weight:800;margin-bottom:12px;">Tambah Target Nutrisi</h3>
          <form id="na-form">
            <div class="field-group"><label class="field-label">Nama Nutrisi</label><div class="field-input-wrap"><input id="na-lbl" placeholder="e.g. Vitamin C / Omega-3" required /></div></div>
            <div class="field-group"><label class="field-label">Target Harian</label><div class="field-input-wrap"><input id="na-goal" placeholder="e.g. 1 porsi buah" required /></div></div>
            <div class="field-group"><label class="field-label">Tips Singkat</label><div class="field-input-wrap"><input id="na-tip" placeholder="e.g. Jeruk, kiwi, atau jambu" /></div></div>
            <button type="submit" class="btn-primary">Tambah Target</button>
          </form>
        `, (mEl) => {
          mEl.querySelector("#na-form").addEventListener("submit", (e) => {
            e.preventDefault();
            Store.update(s => {
              s.nutrition.targets.push({ id: "nt" + Date.now(), label: mEl.querySelector("#na-lbl").value.trim(), goal: mEl.querySelector("#na-goal").value.trim(), tip: mEl.querySelector("#na-tip").value.trim(), met: false });
            });
            app.closeModal();
            app.toast("Target nutrisi ditambahkan!");
            app.render(true);
          });
        });
      });

      el.querySelectorAll("[data-nutri-edit]").forEach(btn => {
        btn.addEventListener("click", () => {
          const nt = Store.get().nutrition.targets.find(x => x.id === btn.dataset.nutriEdit);
          if (!nt) return;
          app.openModal(`
            <h3 style="font-size:17px;font-weight:800;margin-bottom:12px;">Edit Target Nutrisi</h3>
            <form id="ne-form">
              <div class="field-group"><label class="field-label">Nama</label><div class="field-input-wrap"><input id="ne-lbl" value="${escHome(nt.label)}" required /></div></div>
              <div class="field-group"><label class="field-label">Target</label><div class="field-input-wrap"><input id="ne-goal" value="${escHome(nt.goal)}" required /></div></div>
              <div class="field-group"><label class="field-label">Tips</label><div class="field-input-wrap"><input id="ne-tip" value="${escHome(nt.tip || "")}" /></div></div>
              <button type="submit" class="btn-primary">Simpan</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#ne-form").addEventListener("submit", (e) => {
              e.preventDefault();
              Store.update(s => {
                const t = s.nutrition.targets.find(x => x.id === nt.id);
                if (t) { t.label = mEl.querySelector("#ne-lbl").value.trim(); t.goal = mEl.querySelector("#ne-goal").value.trim(); t.tip = mEl.querySelector("#ne-tip").value.trim(); }
              });
              app.closeModal();
              app.toast("Target nutrisi diperbarui!");
              app.render(true);
            });
          });
        });
      });

      el.querySelectorAll("[data-nutri-del]").forEach(btn => {
        btn.addEventListener("click", () => {
          Store.update(s => { s.nutrition.targets = s.nutrition.targets.filter(x => x.id !== btn.dataset.nutriDel); });
          app.toast("Target nutrisi dihapus");
          app.render(true);
        });
      });

      el.querySelector("#btn-home-theme")?.addEventListener("click", () => {
        app.toggleTheme();
        app.render(true);
      });
      el.querySelector("#btn-home-ai")?.addEventListener("click", () => app.toggleAssistant(true));
      el.querySelector("#btn-home-colors")?.addEventListener("click", () => window.Notesy.Themes?.openColorsModal(app));
      el.querySelector("#hero-ring-jump")?.addEventListener("click", () => app.navigate("schedule"));

      // Real Notification Center
      el.querySelector("#btn-home-notif")?.addEventListener("click", () => {
        window.Notesy.Notifications?.openCenter(app);
      });

      // Quick Capture Task -> Immediately auto-slots into timeline with visual highlight!
      const handleHeroQuickAdd = () => {
        const inp = el.querySelector("#hero-quick-input");
        const val = inp?.value.trim();
        if (!val) return false;
        const result = Store.quickAddAndPlan(val, { autoSlot: true });
        inp.value = "";
        if (result?.task) {
          lastHighlightedIds = new Set([result.task.id]);
          setTimeout(() => { lastHighlightedIds.clear(); }, 4200);
        }
        window.Notesy.Themes?.playPop(620);
        app.toast(
          result?.timeLabel
            ? `✨ "${val}" langsung dijadwalkan pukul ${result.timeLabel}!`
            : `Ditambahkan "${val}" ke To Plan`
        );
        app.render(true);
        setTimeout(() => {
          document.getElementById("home-timeline-card")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }, 120);
        return true;
      };

      el.querySelector("#hero-quick-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!handleHeroQuickAdd()) {
          openPlanMyDayModal(app);
        }
      });

      // Plan My Day button: if user typed a task, add & slot it immediately; otherwise open interactive Smart Day Planner!
      el.querySelector("#btn-hero-plan")?.addEventListener("click", () => {
        if (!handleHeroQuickAdd()) {
          openPlanMyDayModal(app);
        }
      });
      el.querySelector("#btn-timeline-plan")?.addEventListener("click", () => openPlanMyDayModal(app));

      // Top Deadlines actions
      el.querySelector("#btn-top-add-dl")?.addEventListener("click", () => openQuickDeadlineModal(app));

      el.querySelectorAll("[data-home-dl-done]").forEach(btn => {
        btn.addEventListener("click", () => {
          Store.update(s => {
            const dl = (s.deadlines || []).find(x => x.id === btn.dataset.homeDlDone);
            if (dl) {
              dl.done = true;
              dl.progress = 100;
            }
          });
          window.Notesy.Themes?.playPop(680);
          window.Notesy.Themes?.addLightPoints(20);
          app.toast("🎉 Deadline selesai! +20 light points");
          app.render(true);
        });
      });

      el.querySelectorAll("[data-home-dl-remind]").forEach(btn => {
        btn.addEventListener("click", async () => {
          const id = btn.dataset.homeDlRemind;
          let turnedOn = false;
          Store.update(s => {
            const dl = (s.deadlines || []).find(x => x.id === id);
            if (dl) {
              dl.remind = dl.remind === false ? true : false;
              turnedOn = dl.remind;
            }
          });
          if (turnedOn && window.Notesy.Notifications?.getPermission() === "default") {
            await window.Notesy.Notifications.requestPermission();
          }
          app.toast(turnedOn ? "🔔 Pengingat deadline diaktifkan" : "🔕 Pengingat deadline dimatikan");
          app.render(true);
        });
      });

      el.querySelectorAll("[data-home-dl-slot]").forEach(btn => {
        btn.addEventListener("click", () => {
          const dl = (Store.get().deadlines || []).find(x => x.id === btn.dataset.homeDlSlot);
          if (!dl) return;
          const res = Store.quickAddAndPlan(dl.title, { category: dl.area || "Deadline", autoSlot: true });
          if (res?.task) {
            lastHighlightedIds = new Set([res.task.id]);
            setTimeout(() => { lastHighlightedIds.clear(); }, 4200);
          }
          window.Notesy.Themes?.playPop(600);
          app.toast(
            res?.timeLabel
              ? `📌 "${dl.title}" dimasukkan ke jadwal pukul ${res.timeLabel}!`
              : `📌 "${dl.title}" ditambahkan ke To Plan`
          );
          app.render(true);
        });
      });

      // Click single unplanned pill to slot it
      el.querySelectorAll("[data-plan-one]").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.planOne;
          const res = Store.smartPlanDay({ style: "morning", rebalance: false, taskIds: [id], commit: true });
          if (res.placedIds.length) {
            lastHighlightedIds = new Set(res.placedIds);
            setTimeout(() => { lastHighlightedIds.clear(); }, 4200);
            app.toast(`✨ Dijadwalkan pukul ${res.assignments[0].timeLabel}!`);
          } else {
            app.toast("Semua jam aktif hari ini penuh");
          }
          app.render(true);
        });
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
          window.Notesy.Themes?.playPop(580);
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
        window.Notesy.Themes?.playPop(560);
        app.render(true);
      };
      el.querySelector("#kpi-water-tap")?.addEventListener("click", () => { addWater(1); app.toast("💧 +1 gelas air tercatat!"); });
      el.querySelector("#water-glass-tap")?.addEventListener("click", () => { addWater(1); app.toast("💧 +1 gelas air tercatat!"); });
      el.querySelector("#btn-w-glass")?.addEventListener("click", () => addWater(1));
      el.querySelector("#btn-w-bottle")?.addEventListener("click", () => { addWater(2); app.toast("💧 +0.5L botol tercatat!"); });
      el.querySelector("#btn-w-undo")?.addEventListener("click", () => addWater(-1));

      // Food & Nutrition Interactions
      el.querySelector("#btn-edit-meals")?.addEventListener("click", () => openMealEditorModal(app));

      el.querySelectorAll("[data-meal-toggle]").forEach(btn => {
        btn.addEventListener("click", () => {
          let markedDone = false;
          let slotName = "";
          Store.update(s => {
            const m = (s.nutrition?.meals || []).find(x => x.id === btn.dataset.mealToggle);
            if (m) {
              m.done = !m.done;
              markedDone = m.done;
              slotName = m.slot;
            }
          });
          if (markedDone) {
            window.Notesy.Themes?.playPop(640);
            window.Notesy.Themes?.addLightPoints(10);
            app.toast(`🥗 ${slotName} selesai! +10 light points`);
          }
          app.render(true);
        });
      });

      el.querySelectorAll("[data-nutri-toggle]").forEach(btn => {
        btn.addEventListener("click", () => {
          Store.update(s => {
            const nt = (s.nutrition?.targets || []).find(x => x.id === btn.dataset.nutriToggle);
            if (nt) nt.met = !nt.met;
          });
          window.Notesy.Themes?.playPop(600);
          app.render(true);
        });
      });

      // Interactive Draggable Sleep Arc Dial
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

      el.querySelector("#sleep-time-span")?.addEventListener("click", () => {
        const cur = Store.get().sleep;
        app.openModal(`
          <h3 style="font-size:17px;font-weight:800;margin-bottom:12px;">Atur Jam Tidur</h3>
          <form id="bed-form">
            <div class="field-group">
              <label class="field-label">Jam Tidur (24j)</label>
              <div class="field-input-wrap"><input id="bed-val" type="time" value="${cur.bedTime || "23:00"}" required /></div>
            </div>
            <button type="submit" class="btn-primary">Simpan Jam Tidur</button>
          </form>
        `, (mEl) => {
          mEl.querySelector("#bed-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const bt = mEl.querySelector("#bed-val").value || "23:00";
            Store.update(s => {
              s.sleep.bedTime = bt;
              s.sleep.wakeTime = calcWakeTime(bt, s.sleep.hours);
            });
            app.closeModal();
            app.toast(`Jam tidur diatur ke ${bt}`);
            app.render(true);
          });
        });
      });
      el.querySelectorAll("[data-sleep-del]").forEach(btn => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          Store.update(s => { s.sleep.checks = s.sleep.checks.filter(c => c.id !== btn.dataset.sleepDel); });
          app.toast("Checklist tidur dihapus");
          app.render(true);
        });
      });
      el.querySelector("#btn-add-sleep-chk")?.addEventListener("click", () => {
        app.openModal(`
          <h3 style="font-size:17px;font-weight:800;margin-bottom:12px;">Tambah Checklist Tidur</h3>
          <form id="sc-add-form">
            <div class="field-group"><div class="field-input-wrap"><input id="sc-add-inp" placeholder="e.g. No phone 30m before bed" required /></div></div>
            <button type="submit" class="btn-primary">Tambah</button>
          </form>
        `, (mEl) => {
          mEl.querySelector("#sc-add-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const text = mEl.querySelector("#sc-add-inp").value.trim();
            if (!text) return;
            Store.update(s => { s.sleep.checks.push({ id: "sl" + Date.now(), text, done: false }); });
            app.closeModal();
            app.toast("Checklist tidur ditambahkan!");
            app.render(true);
          });
        });
      });
      el.querySelectorAll("[data-sleep-chk]").forEach(btn => {
        btn.addEventListener("click", () => {
          Store.update(s => {
            const item = s.sleep.checks.find(c => c.id === btn.dataset.sleepChk);
            if (item) item.done = !item.done;
          });
          app.render(true);
        });
      });

      el.querySelectorAll("[data-open]").forEach(card => {
        card.addEventListener("click", () => app.navigate(card.dataset.open));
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
    { id: "finance", name: "Financial Records", desc: "Income, expenses & multi-account balance split", ic: "wallet", col: "#059669", bg: "var(--emerald-100)" },
    { id: "checkin", name: "Daily Check-in & Deadlines", desc: "3 Mood modes (Good/Bad/Free), Task Tracker & Close Your Day", ic: "compass", col: "#b51f35", bg: "var(--rose-100)" },
    { id: "goals", name: "Goals, Roadmap & Vision", desc: "Annual roadmap Jan–Des, quarterly map, weekly rhythm & Vision Board", ic: "target", col: "#9c3a45", bg: "var(--amber-100)" },
    { id: "career", name: "Academic & Career Hub", desc: "Courses, Checklist, Daily Learning Tracker, Career Roadmap & Portfolio", ic: "briefcase", col: "#575478", bg: "var(--indigo-100)" },
    { id: "wishlist", name: "Wishlist & Budget", desc: "Wishlist items & experiences, Monthly Budget, Savings Jars, No-Spend & Bills", ic: "gift", col: "#4b7d6a", bg: "var(--emerald-100)" },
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
          <input id="search-input" type="text" value="${escHome(params.query || "")}" placeholder="Try 'Student', 'Kalkulus', 'Water', 'Budget'..." />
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
                <strong style="font-size:14px;display:block;margin-bottom:2px;">${escHome(n.title)}</strong>
                <span style="font-size:12px;color:var(--text-secondary);">${escHome(n.body.slice(0, 82))}...</span>
              </button>
            `).join("")}
          </div>
        ` : ""}

        ${matchedTasks.length ? `
          <div class="section-row"><h2>Matching Tasks</h2></div>
          <div class="card">
            ${matchedTasks.map(t => `<div style="font-size:13px;font-weight:600;padding:5px 0;">• ${escHome(t.text)}</div>`).join("")}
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
