/* Notes Hub & Editor (Contoh 1 Tabs), Friends & Chat Room, and Account & Planning Hours (Contoh 6) */
window.Notesy = window.Notesy || {};
window.Notesy.Screens = window.Notesy.Screens || {};

/* 1. NOTES INBOX & RICH EDITOR */
window.Notesy.Screens.editor = (params = {}) => {
  const { Icons, Store } = window.Notesy;
  const state = Store.get();
  const esc = (str) => String(str ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));

  let note;
  if (params.noteId === "new") {
    note = {
      id: "n" + Date.now(),
      title: "",
      tag: state.activeNoteFilter && state.activeNoteFilter !== "All" ? state.activeNoteFilter : "Study",
      pinned: false,
      updated: "Baru saja",
      body: "",
      checklist: []
    };
    Store.update(s => { s.notes.unshift(note); });
    params.noteId = note.id;
  } else {
    note = state.notes.find(n => n.id === params.noteId) || state.notes[0];
  }

  const filter = state.activeNoteFilter || "All";
  const query = (state.activeNoteSearch || "").trim().toLowerCase();
  const tags = [
    { id: "All", label: "Semua" },
    { id: "Study", label: "Study" },
    { id: "Personal", label: "Personal" },
    { id: "Ideas", label: "Ideas" },
    { id: "Journal", label: "Journal" }
  ];
  const noteTags = ["Study", "Personal", "Ideas", "Journal"];

  const filteredNotes = state.notes
    .filter(n => filter === "All" || n.tag === filter)
    .filter(n => !query || (n.title || "").toLowerCase().includes(query) || (n.body || "").toLowerCase().includes(query))
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  const checklist = Array.isArray(note?.checklist) ? note.checklist : [];
  const doneCount = checklist.filter(i => i.done).length;
  const wordCount = (note?.body || "").trim() ? (note.body.trim().split(/\s+/).length) : 0;

  return {
    activeTab: "editor",
    html: `
      <div class="screen">
        <div class="sub-header">
          <button class="icon-btn" id="ed-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
          <div class="sub-header-titles" style="min-width:0;">
            <h1>Notes</h1>
            <p id="ed-status" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Tersimpan otomatis • ${state.notes.length} catatan</p>
          </div>
          <button class="pill-btn brand" id="ed-new-btn" style="flex-shrink:0;white-space:nowrap;">${Icons.get("plus", 14, 2.4)} Catatan Baru</button>
          <button class="icon-btn" id="ed-delete" aria-label="Hapus Catatan" title="Hapus catatan ini" style="color:var(--rose-500);flex-shrink:0;">
            ${Icons.get("trash", 17)}
          </button>
        </div>

        <!-- Search & Category Filter -->
        <div class="notes-search-row">
          <div class="notes-search-box">
            <span style="color:var(--text-muted);display:flex;">${Icons.get("search", 15)}</span>
            <input id="ed-search" type="search" value="${esc(state.activeNoteSearch || "")}" placeholder="Cari judul atau isi catatan..." />
          </div>
          <div class="chip-scroll" style="margin:0;padding-bottom:0;">
            ${tags.map(tg => {
              const cnt = tg.id === "All" ? state.notes.length : state.notes.filter(n => n.tag === tg.id).length;
              return `<button type="button" class="chip ${filter === tg.id ? "active" : ""}" data-nfilter="${tg.id}">${tg.label} (${cnt})</button>`;
            }).join("")}
          </div>
        </div>

        <div class="notes-layout">
          <!-- Left: Simple Clean Note List -->
          <div class="notes-list">
            ${filteredNotes.length ? filteredNotes.map(n => {
              const nCk = Array.isArray(n.checklist) ? n.checklist : [];
              const nDone = nCk.filter(i => i.done).length;
              return `
                <button type="button" class="card note-list-card ${note && n.id === note.id ? "active" : ""}" data-pick-note="${n.id}">
                  <div class="note-list-head">
                    <strong class="note-list-title">${n.pinned ? `<span class="note-pin-badge">📌</span>` : ""}${esc(n.title || "Catatan Tanpa Judul")}</strong>
                    <span class="ws-tag" style="margin:0;flex-shrink:0;">${esc(n.tag)}</span>
                  </div>
                  <p class="note-list-preview">${esc(n.body || "Klik untuk mulai menulis...")}</p>
                  <span class="note-list-meta">${nCk.length ? `${nDone}/${nCk.length} tugas • ` : ""}${esc(n.updated || "Baru saja")}</span>
                </button>
              `;
            }).join("") : `
              <div class="card" style="text-align:center;padding:22px 14px;">
                <p style="font-size:13px;color:var(--text-secondary);margin-bottom:10px;">Tidak ada catatan yang cocok.</p>
                <button type="button" class="pill-btn brand" id="ed-empty-new" style="font-size:11.5px;">+ Buat Catatan</button>
              </div>
            `}
          </div>

          <!-- Right: Clean Focused Editor Surface -->
          ${note ? `
            <div class="card note-editor-card">
              <div class="note-editor-head">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <span style="font-size:11.5px;font-weight:700;color:var(--text-muted);">Kategori:</span>
                  <select id="ed-tag-sel" class="status-select" aria-label="Pilih kategori catatan">
                    ${noteTags.map(tg => `<option value="${tg}" ${note.tag === tg ? "selected" : ""}>${tg}</option>`).join("")}
                  </select>
                </div>
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="pill-btn ${note.pinned ? "brand" : ""}" id="ed-pin-btn" style="padding:5px 10px;font-size:11.5px;">
                    ${note.pinned ? "📌 Disematkan" : "📌 Pin"}
                  </button>
                  <select id="ed-tpl-sel" class="status-select" aria-label="Sisipkan template">
                    <option value="">✨ Template...</option>
                    <option value="kuliah">📚 Catatan Kuliah</option>
                    <option value="ringkasan">📖 Rangkuman Materi</option>
                    <option value="harian">📝 Rencana Harian</option>
                  </select>
                </div>
              </div>

              <input class="editor-title" id="ed-title" value="${esc(note.title)}" placeholder="Judul catatan..." />

              <div class="format-toolbar" style="justify-content:space-between;align-items:center;">
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="fmt-btn" data-fmt="bold" title="Tebal (Bold)"><strong>B</strong></button>
                  <button type="button" class="fmt-btn" data-fmt="italic" title="Miring (Italic)"><em>I</em></button>
                  <button type="button" class="fmt-btn" data-fmt="h1" title="Judul Besar (H1)">H1</button>
                  <button type="button" class="fmt-btn" data-fmt="p" title="Paragraf Normal">P</button>
                  <button type="button" class="fmt-btn" data-fmt="list" title="Daftar Poin">• List</button>
                </div>
                <span id="ed-word-count" style="font-size:11.5px;color:var(--text-muted);font-weight:600;">${wordCount} kata</span>
              </div>

              <div class="editor-body rich-editor" id="ed-body" contenteditable="true" data-placeholder="Tulis ide, rangkuman kuliah, atau catatan pentingmu di sini...">${(() => {
                if (note.bodyHtml) return note.bodyHtml;
                const raw = String(note.body || "");
                if (!raw.trim()) return "";
                return raw.split("\n").map(line => {
                  const s = esc(line)
                    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
                    .replace(/_(.+?)_/g, "<em>$1</em>");
                  if (/^##\s+/.test(line)) return `<h2>${s.replace(/^##\s+/, "")}</h2>`;
                  if (/^•\s+/.test(line)) return `<ul><li>${s.replace(/^•\s+/, "")}</li></ul>`;
                  return `<p>${s || "<br>"}</p>`;
                }).join("");
              })()}</div>

              <div style="border-top:1px solid var(--border-subtle);padding-top:12px;margin-top:6px;">
                <div class="section-row" style="margin:0 0 8px;">
                  <h2 style="font-size:14px;">Checklist Tugas</h2>
                  <span class="section-link" id="ed-chk-stat">${doneCount}/${checklist.length} selesai</span>
                </div>

                <div style="display:flex;flex-direction:column;gap:4px;margin-bottom:10px;">
                  ${checklist.length ? checklist.map((item, idx) => `
                    <div class="task-row" style="padding:5px 0;gap:8px;">
                      <button type="button" class="check-box ${item.done ? "checked" : ""}" data-cidx="${idx}" aria-label="Centang tugas">${Icons.get("check", 13, 2.8)}</button>
                      <input type="text" class="inline-edit-input ${item.done ? "done" : ""}" data-chk-text="${idx}" value="${esc(item.text)}" style="font-size:13px;${item.done ? "text-decoration:line-through;opacity:0.65;" : ""}" />
                      <button type="button" class="mini-act-btn danger" data-chk-del="${idx}" aria-label="Hapus item">×</button>
                    </div>
                  `).join("") : `
                    <p style="font-size:12px;color:var(--text-muted);padding:4px 0;">Belum ada checklist. Tambahkan langsung di bawah 👇</p>
                  `}
                </div>

                <form id="ed-chk-quick-form" style="display:flex;gap:8px;">
                  <input id="ed-chk-quick-inp" class="mini-input" style="flex:1;" placeholder="+ Tambah item checklist (tekan Enter)..." />
                  <button type="submit" class="pill-btn brand" style="padding:7px 14px;font-size:11.5px;">Tambah</button>
                </form>
              </div>
            </div>
          ` : ""}
        </div>
      </div>
    `,
    bind(el, app) {
      el.querySelector("#ed-back").addEventListener("click", () => app.navigate("home"));
      el.querySelector("#ed-new-btn").addEventListener("click", () => app.navigate("editor", { noteId: "new" }));
      el.querySelector("#ed-empty-new")?.addEventListener("click", () => app.navigate("editor", { noteId: "new" }));

      const searchInp = el.querySelector("#ed-search");
      if (searchInp) {
        let searchTimer;
        searchInp.addEventListener("input", () => {
          clearTimeout(searchTimer);
          const val = searchInp.value;
          searchTimer = setTimeout(() => {
            Store.update(s => { s.activeNoteSearch = val; });
            app.navigate("editor", { noteId: note?.id }, true);
            setTimeout(() => {
              const nextInp = document.querySelector("#ed-search");
              if (nextInp) {
                nextInp.focus();
                nextInp.setSelectionRange(val.length, val.length);
              }
            }, 0);
          }, 180);
        });
      }

      el.querySelectorAll("[data-nfilter]").forEach(btn => {
        btn.addEventListener("click", () => {
          Store.update(s => { s.activeNoteFilter = btn.dataset.nfilter; });
          app.navigate("editor", { noteId: note?.id }, true);
        });
      });

      el.querySelectorAll("[data-pick-note]").forEach(btn => {
        btn.addEventListener("click", () => app.navigate("editor", { noteId: btn.dataset.pickNote }, true));
      });

      if (!note) return;

      const saveNow = () => {
        const st = el.querySelector("#ed-status");
        if (st) st.textContent = "Tersimpan baru saja";
      };

      el.querySelector("#ed-tag-sel")?.addEventListener("change", (e) => {
        Store.update(s => {
          const target = s.notes.find(n => n.id === note.id);
          if (target) { target.tag = e.target.value; target.updated = "Baru saja"; }
        });
        app.toast(`Kategori diubah ke ${e.target.value}`);
        app.navigate("editor", { noteId: note.id }, true);
      });

      el.querySelector("#ed-pin-btn")?.addEventListener("click", () => {
        Store.update(s => {
          const target = s.notes.find(n => n.id === note.id);
          if (target) target.pinned = !target.pinned;
        });
        app.navigate("editor", { noteId: note.id }, true);
      });

      el.querySelector("#ed-tpl-sel")?.addEventListener("change", (e) => {
        const tpl = e.target.value;
        if (!tpl) return;
        const templates = {
          kuliah: {
            html: "<h2>Pokok Bahasan</h2><ul><li>Tulis topik utama di sini</li></ul><h2>Poin Penting</h2><ul><li>Ringkasan konsep kunci</li></ul><h2>Pertanyaan / PR</h2><ul><li>Hal yang perlu ditanyakan</li></ul>",
            body: "Pokok Bahasan\n• Tulis topik utama di sini\nPoin Penting\n• Ringkasan konsep kunci\nPertanyaan / PR\n• Hal yang perlu ditanyakan",
            checks: ["Review ulang catatan sebelum kelas berikutnya", "Kerjakan latihan / tugas terkait"]
          },
          ringkasan: {
            html: "<h2>Ringkasan Inti</h2><p>Tulis inti materi secara singkat...</p><h2>3 Insight Utama</h2><ul><li>Insight 1</li><li>Insight 2</li><li>Insight 3</li></ul>",
            body: "Ringkasan Inti\nTulis inti materi secara singkat...\n3 Insight Utama\n• Insight 1\n• Insight 2\n• Insight 3",
            checks: ["Buat poin singkat untuk diingat"]
          },
          harian: {
            html: "<h2>Fokus Utama Hari Ini</h2><ul><li>Prioritas #1</li></ul><h2>Catatan Cepat</h2><p>Ide & refleksi singkat...</p>",
            body: "Fokus Utama Hari Ini\n• Prioritas #1\nCatatan Cepat\nIde & refleksi singkat...",
            checks: ["Selesaikan 1 tugas prioritas utama", "Rapikan jadwal besok"]
          }
        };
        const chosen = templates[tpl];
        if (chosen) {
          Store.update(s => {
            const target = s.notes.find(n => n.id === note.id);
            if (target) {
              target.bodyHtml = (target.bodyHtml || "") + chosen.html;
              target.body = target.body ? `${target.body}\n\n${chosen.body}` : chosen.body;
              target.checklist = Array.isArray(target.checklist) ? target.checklist : [];
              chosen.checks.forEach(t => target.checklist.push({ text: t, done: false }));
              target.updated = "Baru saja";
            }
          });
          app.toast("✨ Template berhasil disisipkan!");
          app.navigate("editor", { noteId: note.id }, true);
        }
      });

      el.querySelector("#ed-title")?.addEventListener("input", (e) => {
        const val = e.target.value;
        Store.update(s => {
          const target = s.notes.find(n => n.id === note.id);
          if (target) { target.title = val; target.updated = "Baru saja"; }
        });
        const cardTitle = el.querySelector(`[data-pick-note="${note.id}"] .note-list-title`);
        if (cardTitle) cardTitle.textContent = (note.pinned ? "📌 " : "") + (val || "Catatan Tanpa Judul");
        saveNow();
      });

      const bodyEl = el.querySelector("#ed-body");
      const wcEl = el.querySelector("#ed-word-count");
      const syncRichBody = () => {
        if (!bodyEl) return;
        const plain = (bodyEl.innerText || "").trim();
        const html = bodyEl.innerHTML;
        Store.update(s => {
          const target = s.notes.find(n => n.id === note.id);
          if (target) { target.bodyHtml = html; target.body = plain; target.updated = "Baru saja"; }
        });
        const cardPrev = el.querySelector(`[data-pick-note="${note.id}"] .note-list-preview`);
        if (cardPrev) cardPrev.textContent = plain || "Klik untuk mulai menulis...";
        if (wcEl) {
          const wc = plain ? plain.split(/\s+/).length : 0;
          wcEl.textContent = `${wc} kata`;
        }
        saveNow();
      };
      bodyEl?.addEventListener("input", syncRichBody);

      el.querySelectorAll("[data-fmt]").forEach(btn => {
        btn.addEventListener("mousedown", (e) => e.preventDefault());
        btn.addEventListener("click", () => {
          if (!bodyEl) return;
          bodyEl.focus();
          const kind = btn.dataset.fmt;
          if (kind === "bold") document.execCommand("bold", false, null);
          else if (kind === "italic") document.execCommand("italic", false, null);
          else if (kind === "h1") document.execCommand("formatBlock", false, "H2");
          else if (kind === "p") document.execCommand("formatBlock", false, "P");
          else if (kind === "list") document.execCommand("insertUnorderedList", false, null);
          syncRichBody();
        });
      });

      el.querySelectorAll("[data-cidx]").forEach(btn => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.cidx);
          Store.update(s => {
            const target = s.notes.find(n => n.id === note.id);
            if (target && target.checklist[idx]) target.checklist[idx].done = !target.checklist[idx].done;
          });
          app.navigate("editor", { noteId: note.id }, true);
        });
      });

      el.querySelectorAll("[data-chk-text]").forEach(inp => {
        inp.addEventListener("input", () => {
          const idx = Number(inp.dataset.chkText);
          Store.update(s => {
            const target = s.notes.find(n => n.id === note.id);
            if (target && target.checklist[idx]) { target.checklist[idx].text = inp.value; target.updated = "Baru saja"; }
          });
          saveNow();
        });
      });

      el.querySelectorAll("[data-chk-del]").forEach(btn => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.chkDel);
          Store.update(s => {
            const target = s.notes.find(n => n.id === note.id);
            if (target && target.checklist) target.checklist.splice(idx, 1);
          });
          app.navigate("editor", { noteId: note.id }, true);
        });
      });

      el.querySelector("#ed-chk-quick-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const inp = el.querySelector("#ed-chk-quick-inp");
        const text = inp?.value.trim();
        if (!text) return;
        Store.update(s => {
          const target = s.notes.find(n => n.id === note.id);
          if (target) {
            target.checklist = Array.isArray(target.checklist) ? target.checklist : [];
            target.checklist.push({ text, done: false });
            target.updated = "Baru saja";
          }
        });
        app.navigate("editor", { noteId: note.id }, true);
      });

      el.querySelector("#ed-delete").addEventListener("click", () => {
        if (Store.get().notes.length <= 1) {
          app.toast("Sisakan minimal 1 catatan di workspace");
          return;
        }
        Store.update(s => { s.notes = s.notes.filter(n => n.id !== note.id); });
        app.toast("Catatan dihapus");
        app.navigate("editor");
      });
    }
  };
};

/* 2. ACCOUNT & PROFILE — Working Preferences + Download Recap Progress (Mingguan / Bulanan) */
window.Notesy.Screens.profile = () => {
  const { Icons, Store, Cloud, Notifications } = window.Notesy;
  const state = Store.get();
  const cloud = Cloud ? Cloud.getStatus() : { signedIn: false, status: "local" };
  const isDark = state.theme === "dark";
  const esc = (str) => String(str ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));
  const initials = state.user.name.split(" ").map(p => p[0]).join("").slice(0, 2).toUpperCase();
  const spanHours = Math.max(1, (state.preferences.planEnd || 21) - (state.preferences.planStart || 8));
  const syncBadgeLabel = cloud.signedIn
    ? (cloud.status === "syncing" ? "Syncing..." : cloud.status === "error" ? "Sync error" : (state.preferences.autoSync === false ? "Manual sync" : "Synced ✓"))
    : "Local only";

  const recapPref = state.preferences.recap || {
    periodType: "weekly",
    periodSlot: "current",
    sections: { tasks: true, habits: true, study: true, finance: true, journal: true }
  };
  const pType = recapPref.periodType || "weekly";
  const pSlot = recapPref.periodSlot || "current";
  const sec = recapPref.sections || { tasks: true, habits: true, study: true, finance: true, journal: true };

  // Build dynamic Indonesian date labels for Weekly / Monthly options
  const now = new Date();
  const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  const fmtShortDate = (d) => `${d.getDate()} ${monthNames[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`;
  const getWeekRange = (offsetWeeks = 0) => {
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offsetWeeks * 7);
    const start = new Date(end.getFullYear(), end.getMonth(), end.getDate() - 6);
    return { start, end, label: `${fmtShortDate(start)} – ${fmtShortDate(end)}` };
  };
  const getMonthInfo = (offsetMonths = 0) => {
    const d = new Date(now.getFullYear(), now.getMonth() - offsetMonths, 1);
    return { year: d.getFullYear(), month: d.getMonth(), key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, label: `${monthNames[d.getMonth()]} ${d.getFullYear()}` };
  };

  const weeklyOptions = [
    { id: "current", label: `Minggu Ini (${getWeekRange(0).label})` },
    { id: "prev1", label: `Minggu Lalu (${getWeekRange(1).label})` },
    { id: "prev2", label: `2 Minggu Lalu (${getWeekRange(2).label})` }
  ];
  const monthlyOptions = [0, 1, 2, 3, 4, 5].map(i => {
    const m = getMonthInfo(i);
    return { id: m.key, label: i === 0 ? `Bulan Ini — ${m.label}` : m.label };
  });
  const activeOptions = pType === "weekly" ? weeklyOptions : monthlyOptions;
  const activeOpt = activeOptions.find(o => o.id === pSlot) || activeOptions[0];

  // Compute live recap metrics from user's real state
  const tasksTotal = (state.tasks || []).length;
  const tasksDone = (state.tasks || []).filter(t => t.done).length;
  const tasksPct = tasksTotal ? Math.round((tasksDone / tasksTotal) * 100) : 0;
  const activeDeadlines = (state.deadlines || []).filter(d => !d.done);

  const habitsTotal = (state.habits || []).length;
  const habitsDone = (state.habits || []).filter(h => h.done).length;
  const habitsPct = habitsTotal ? Math.round((habitsDone / habitsTotal) * 100) : 0;

  const fin = Store.getFinanceSummary();
  const careList = state.lifestyle?.selfCareChecks || [];
  const careDone = careList.filter(c => c.done).length;
  const goalsList = state.goals?.yearlyGoals || [];
  const goalsAvg = goalsList.length
    ? Math.round(goalsList.reduce((acc, g) => acc + Number(g.progress || 0), 0) / goalsList.length)
    : 0;

  return {
    activeTab: "profile",
    html: `
      <div class="screen">
        <!-- Illustrated Account Banner -->
        <div class="day-hero" style="min-height:146px;padding:20px 24px;margin-bottom:18px;">
          ${Icons.heroLandscape(isDark)}
          <div class="hero-overlay"></div>
          <div class="hero-top">
            <div style="display:flex;align-items:center;gap:14px;">
              <button type="button" class="profile-avatar-btn" id="btn-avatar-edit" title="Ketuk untuk ganti foto atau avatar" aria-label="Ganti Foto Profil">
                ${state.user.avatar
                  ? `<img src="${state.user.avatar}" alt="Foto Profil" class="profile-avatar-img" />`
                  : `<span style="font-size:${state.user.avatarEmoji ? "30px" : "22px"};line-height:1;">${esc(state.user.avatarEmoji || initials)}</span>`}
                <span class="profile-avatar-cam" aria-hidden="true">📷</span>
              </button>
              <div>
                <h1 style="font-family:var(--font-serif);font-size:32px;font-weight:400;line-height:1.05;">${esc(state.user.name)}</h1>
                <p style="font-size:12.5px;opacity:0.9;">${esc(state.user.email || "Guest Workspace (Local)")}</p>
                <span style="font-size:11.5px;opacity:0.85;">${esc(state.user.bio)}</span>
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="pill-btn" id="btn-edit-profile" style="background:rgba(255,255,255,0.22);border-color:rgba(255,255,255,0.36);color:#fff;">
                ✏️ Edit Profile
              </button>
              <button type="button" class="pill-btn" id="btn-logout" style="background:rgba(255,255,255,0.22);border-color:rgba(255,255,255,0.36);color:#fff;">
                ${Icons.get("logout", 14)} Log out
              </button>
            </div>
          </div>
        </div>

        <div class="bento-2col">
          <!-- Left: Language, Appearance, Planning Hours & Preferences -->
          <div style="display:flex;flex-direction:column;gap:14px;">
            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                <strong style="font-size:15px;">🌐 ${(state.preferences?.language === "en") ? "App Language" : "Bahasa Aplikasi"}</strong>
                <span class="ws-tag" style="margin:0;">${(state.preferences?.language === "en") ? "🇬🇧 English" : "🇮🇩 Indonesia"}</span>
              </div>
              <p style="font-size:12px;color:var(--text-secondary);margin-bottom:12px;">
                ${(state.preferences?.language === "en") ? "Choose the primary language for all Notesy menus, dates, and features." : "Pilih bahasa utama untuk seluruh menu, tanggal, dan fitur Notesy."}
              </p>
              <div class="theme-cards">
                <button type="button" class="theme-pick ${(state.preferences?.language || "id") === "id" ? "active" : ""}" data-pick-lang="id" style="text-align:left;padding:12px 14px;">
                  <div style="font-size:24px;line-height:1;margin-bottom:6px;">🇮🇩</div>
                  <strong style="font-size:13.5px;display:block;">Bahasa Indonesia</strong>
                  <span style="font-size:11px;color:var(--text-muted);">Tampilan & tanggal Indonesia</span>
                </button>
                <button type="button" class="theme-pick ${state.preferences?.language === "en" ? "active" : ""}" data-pick-lang="en" style="text-align:left;padding:12px 14px;">
                  <div style="font-size:24px;line-height:1;margin-bottom:6px;">🇬🇧</div>
                  <strong style="font-size:13.5px;display:block;">English</strong>
                  <span style="font-size:11px;color:var(--text-muted);">Full English interface</span>
                </button>
              </div>
            </div>

            <div class="card">
              <strong style="font-size:15px;display:block;margin-bottom:4px;">Look & Atmosphere</strong>
              <p style="font-size:12px;color:var(--text-secondary);margin-bottom:12px;">Pilih tampilan Cherry Cream (terang) atau Burgundy Velvet (gelap).</p>
              <div class="theme-cards">
                <button type="button" class="theme-pick ${!isDark ? "active" : ""}" data-pick-theme="light">
                  <div class="theme-swatch" style="background:linear-gradient(135deg,#F7C5CD 0%,#FCE4DF 48%,#F5B5C0 80%,#B51F35 100%);"></div>
                  <strong style="font-size:13px;display:block;">Cherry Cream</strong>
                  <span style="font-size:11px;color:var(--text-muted);">Terang • Soft Pink</span>
                </button>
                <button type="button" class="theme-pick ${isDark ? "active" : ""}" data-pick-theme="dark">
                  <div class="theme-swatch" style="background:linear-gradient(135deg,#250409 0%,#5B000A 52%,#BF2B54 84%,#DAA8B1 100%);"></div>
                  <strong style="font-size:13px;display:block;">Burgundy Velvet</strong>
                  <span style="font-size:11px;color:var(--text-muted);">Gelap • Burgundy & Rose</span>
                </button>
              </div>
              <button type="button" class="pill-btn brand" id="prof-open-colors" style="width:100%;justify-content:center;margin-top:10px;">
                🎨 Explore 20+ Color Palettes & Tap Sounds
              </button>
            </div>

            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <strong style="font-size:15px;">Planning Hours</strong>
                <span class="ws-tag" style="margin:0;font-family:var(--font-mono);">${spanHours} jam/hari</span>
              </div>
              <p style="font-size:12px;color:var(--text-secondary);margin-bottom:12px;">Fitur "Plan my day" menempatkan tugas otomatis di rentang jam ini.</p>
              <div class="grade-slider-row" style="margin-bottom:10px;">
                <div><span>Mulai jadwal jam</span><span style="font-family:var(--font-mono);">${Store.formatHour(state.preferences.planStart)}</span></div>
                <input type="range" id="plan-start-sl" min="6" max="12" value="${state.preferences.planStart}" />
              </div>
              <div class="grade-slider-row">
                <div><span>Selesai jadwal jam</span><span style="font-family:var(--font-mono);">${Store.formatHour(state.preferences.planEnd)}</span></div>
                <input type="range" id="plan-end-sl" min="16" max="23" value="${state.preferences.planEnd}" />
              </div>
            </div>

            <div class="card">
              <strong style="font-size:15px;display:block;margin-bottom:10px;">Preferences (Aktif Langsung)</strong>

              <div style="display:flex;align-items:center;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--border-subtle);gap:10px;">
                <div>
                  <strong style="font-size:13px;display:block;">Daily Reminders</strong>
                  <span style="font-size:11.5px;color:var(--text-secondary);">${state.preferences.reminders ? "Aktif • pengingat jadwal & deadline menyala" : "Nonaktif • pengingat dijeda"}</span>
                </div>
                <button type="button" class="toggle-switch ${state.preferences.reminders ? "on" : ""}" data-pref="reminders" aria-label="Toggle Daily Reminders"><span class="knob"></span></button>
              </div>

              <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border-subtle);gap:10px;">
                <div>
                  <strong style="font-size:13px;display:block;">Cloud Auto-Sync</strong>
                  <span style="font-size:11.5px;color:var(--text-secondary);">${state.preferences.autoSync ? "Otomatis simpan ke Supabase tiap ada perubahan" : "Manual • tekan Sync Now saat ingin sinkron"}</span>
                </div>
                <button type="button" class="toggle-switch ${state.preferences.autoSync ? "on" : ""}" data-pref="autoSync" aria-label="Toggle Cloud Auto-Sync"><span class="knob"></span></button>
              </div>

              <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0 2px;gap:10px;">
                <div>
                  <strong style="font-size:13px;display:block;">Focus Mode</strong>
                  <span style="font-size:11.5px;color:var(--text-secondary);">${state.preferences.focusMode ? "Aktif • suara & popup notifikasi disenyapkan" : "Normal • notifikasi muncul dengan suara"}</span>
                </div>
                <button type="button" class="toggle-switch ${state.preferences.focusMode ? "on" : ""}" data-pref="focusMode" aria-label="Toggle Focus Mode"><span class="knob"></span></button>
              </div>
            </div>
          </div>

          <!-- Right: Cloud Sync + Download Recap Progress (Mingguan / Bulanan) + Advanced Backup -->
          <div style="display:flex;flex-direction:column;gap:14px;">
            <div class="card">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
                <strong style="font-size:15px;">Supabase Cloud Database</strong>
                <span class="ws-tag" style="margin:0;">${syncBadgeLabel}</span>
              </div>
              ${cloud.signedIn ? `
                <p style="font-size:12px;color:var(--text-secondary);margin-bottom:12px;">
                  Terhubung sebagai <strong>${esc(cloud.user.email)}</strong>. Perubahan tersinkron antara laptop & HP/iPad.
                </p>
                ${cloud.error ? `<p style="font-size:11.5px;color:var(--rose-500);margin-bottom:10px;">${esc(cloud.error)}</p>` : ""}
                <div style="display:flex;gap:8px;">
                  <button type="button" class="pill-btn brand" id="btn-cloud-sync-now" style="flex:1;justify-content:center;">${Icons.get("refresh", 13)} Sync Now</button>
                  <button type="button" class="pill-btn" id="btn-cloud-signout">Sign Out</button>
                </div>
              ` : `
                <p style="font-size:12px;color:var(--text-secondary);margin-bottom:12px;">
                  Masuk atau buat akun cloud gratis supaya jadwal, catatan & progres Notesy selalu tersinkron di semua perangkat.
                </p>
                <div style="display:flex;gap:8px;">
                  <button type="button" class="pill-btn brand" id="btn-cloud-login" style="flex:1;justify-content:center;">Sign In</button>
                  <button type="button" class="pill-btn" id="btn-cloud-signup" style="flex:1;justify-content:center;">Create Account</button>
                </div>
              `}
            </div>

            <!-- NEW: Download Recap Progress (Mingguan / Bulanan) -->
            <div class="card">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
                <strong style="font-size:15.5px;">📊 Download Recap Progress</strong>
                <span class="ws-tag" style="margin:0;">${pType === "weekly" ? "Mingguan" : "Bulanan"}</span>
              </div>
              <p style="font-size:12.5px;color:var(--text-secondary);margin-bottom:12px;line-height:1.45;">
                Unduh ringkasan progres yang penting-penting saja — rapi dibaca, bukan file kode mentah.
              </p>

              <!-- Period Type Switcher -->
              <div class="seg-tabs" style="margin-bottom:10px;">
                <button type="button" class="seg-tab ${pType === "weekly" ? "active" : ""}" data-recap-type="weekly">📅 Per Minggu</button>
                <button type="button" class="seg-tab ${pType === "monthly" ? "active" : ""}" data-recap-type="monthly">🗓️ Per Bulan</button>
              </div>

              <!-- Period Selector Dropdown -->
              <div style="margin-bottom:12px;">
                <label class="field-label" style="display:block;margin-bottom:5px;">Pilih Periode Recap</label>
                <select id="recap-slot-sel" class="status-select" style="width:100%;height:40px;font-size:12.5px;">
                  ${activeOptions.map(o => `<option value="${esc(o.id)}" ${o.id === activeOpt.id ? "selected" : ""}>${esc(o.label)}</option>`).join("")}
                </select>
              </div>

              <!-- Section Selector Chips -->
              <div style="margin-bottom:12px;">
                <span class="field-label" style="display:block;margin-bottom:6px;">Pilih Bagian Penting yang Disertakan:</span>
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  ${[
                    ["tasks", "✅ Tugas & Deadline"],
                    ["habits", "✨ Habit & Self-Care"],
                    ["study", "🎓 Akademik & Goals"],
                    ["finance", "💰 Keuangan & Wishlist"],
                    ["journal", "📖 Journaling & Review"]
                  ].map(([k, lbl]) => `
                    <button type="button" class="pill-btn ${sec[k] ? "brand" : ""}" data-recap-sec="${k}" style="font-size:11.5px;padding:5px 10px;">
                      ${lbl}
                    </button>
                  `).join("")}
                </div>
              </div>

              <!-- Live Mini Recap Preview -->
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">
                <div class="stat-mini-box">
                  <span>Tugas Selesai</span>
                  <strong>${tasksDone}/${tasksTotal} (${tasksPct}%)</strong>
                </div>
                <div class="stat-mini-box">
                  <span>Habit & Self-Care</span>
                  <strong>${habitsPct}% · ${careDone}/${careList.length} care</strong>
                </div>
                <div class="stat-mini-box">
                  <span>Rasio Tabungan</span>
                  <strong style="color:var(--emerald-600);">${fin.incomePct}% (${Store.formatShortIDR(fin.balance)})</strong>
                </div>
                <div class="stat-mini-box">
                  <span>Rata-rata Goals</span>
                  <strong>${goalsAvg}% · ${activeDeadlines.length} deadline</strong>
                </div>
              </div>

              <!-- Action Buttons -->
              <div style="display:flex;flex-direction:column;gap:8px;">
                <button type="button" class="btn-primary" id="btn-recap-preview" style="margin:0;">
                  👁️ Lihat Preview & Simpan PDF / Salin
                </button>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                  <button type="button" class="btn-soft" id="btn-recap-html" style="font-size:12px;padding:10px;">
                    ${Icons.get("download", 15)} Download Recap (.html)
                  </button>
                  <button type="button" class="btn-soft" id="btn-recap-txt" style="font-size:12px;padding:10px;">
                    ${Icons.get("file", 15)} Ringkasan (.txt)
                  </button>
                </div>
              </div>
            </div>

            <!-- Collapsible Advanced Backup & Reset -->
            <details class="card" style="padding:14px 16px;">
              <summary style="cursor:pointer;font-size:13.5px;font-weight:700;color:var(--text-secondary);list-style:none;display:flex;justify-content:space-between;align-items:center;">
                <span>⚙️ Pengaturan Lanjutan & Backup Teknis</span>
                <span style="font-size:11px;opacity:0.75;">Buka ▾</span>
              </summary>
              <div style="display:flex;flex-direction:column;gap:9px;margin-top:12px;">
                <button type="button" class="btn-soft" id="btn-export-json">${Icons.get("download", 15)} Export Backup Penuh (JSON)</button>
                <label class="btn-soft" style="cursor:pointer;justify-content:center;">
                  ${Icons.get("upload", 15)} Pulihkan Backup (Import JSON)
                  <input id="inp-import-json" type="file" accept="application/json,.json" style="display:none;" />
                </label>
                <button type="button" class="btn-soft" id="btn-onboarding">${Icons.get("sparkle", 15)} Lihat Panduan Awal (Onboarding)</button>
                <button type="button" class="btn-soft" id="btn-reset" style="background:var(--bg-subtle);color:var(--text-secondary);">
                  ${Icons.get("refresh", 15)} Reset ke Data Awal
                </button>
              </div>
            </details>
          </div>
        </div>
      </div>
    `,
    bind(el, app) {
      const saveRecapPref = (mutator) => {
        Store.update(s => {
          s.preferences.recap = s.preferences.recap || {
            periodType: "weekly",
            periodSlot: "current",
            sections: { tasks: true, habits: true, study: true, finance: true, journal: true }
          };
          mutator(s.preferences.recap);
        });
      };

      // Build structured Progress Recap data (both plain text & beautiful printable HTML)
      const buildRecapPayload = () => {
        const s = Store.get();
        const rp = s.preferences.recap || recapPref;
        const chosenType = rp.periodType || "weekly";
        const chosenSec = rp.sections || { tasks: true, habits: true, study: true, finance: true, journal: true };
        const periodTitle = chosenType === "weekly" ? "Recap Progress Mingguan" : "Recap Progress Bulanan";
        const periodLabel = activeOpt.label;
        const generatedAt = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

        const tAll = s.tasks || [];
        const tDone = tAll.filter(t => t.done);
        const tPct = tAll.length ? Math.round((tDone.length / tAll.length) * 100) : 0;
        const dls = (s.deadlines || []).filter(d => !d.done);

        const hAll = s.habits || [];
        const hDone = hAll.filter(h => h.done);
        const hPct = hAll.length ? Math.round((hDone.length / hAll.length) * 100) : 0;
        const scAll = s.lifestyle?.selfCareChecks || [];
        const scDone = scAll.filter(c => c.done);

        const courses = s.career?.semesterCourses || [];
        const totalSks = courses.reduce((a, c) => a + (Number(c.sks) || 0), 0);
        const logs = s.career?.learningLogs || [];
        const rm = s.career?.pmRoadmap || [];
        const rmDone = rm.filter(x => x.done).length;
        const goals = s.goals?.yearlyGoals || [];

        const fSum = Store.getFinanceSummary();
        const wb = s.wishlistBudget || { wishlist: [], budgetAllocations: [] };
        const bPlanned = (wb.budgetAllocations || []).reduce((a, b) => a + (b.planned || 0), 0);
        const bActual = (wb.budgetAllocations || []).reduce((a, b) => a + (b.actual || 0), 0);
        const wishes = (wb.wishlist || []).filter(w => !w.bought);

        const jr = s.journal || {};
        const rev = s.reviews || {};

        const blocks = [];

        if (chosenSec.tasks) {
          blocks.push({
            title: "✅ Tugas & Deadline",
            summary: `${tDone.length}/${tAll.length} tugas selesai (${tPct}%) • ${dls.length} deadline aktif`,
            items: [
              ...tDone.slice(0, 6).map(t => `✓ ${t.title}`),
              ...dls.slice(0, 5).map(d => `⏰ Deadline: ${d.title} (${d.due || d.dueDate || d.date || "-"})`)
            ]
          });
        }

        if (chosenSec.habits) {
          blocks.push({
            title: "✨ Habit, Hidrasi & Self-Care",
            summary: `Habit ${hDone.length}/${hAll.length} (${hPct}%) • Air ${s.water?.glasses || 0}/${s.water?.goal || 8} gelas • Tidur ${s.sleep?.hours || 0} jam`,
            items: [
              ...hAll.map(h => `${h.done ? "✓" : "○"} ${h.name} (streak ${h.streak || 0} hari)`),
              `🌸 Self-Care Today: ${scDone.length}/${scAll.length} selesai`,
              `🏃‍♀️ Olahraga mingguan: ${s.lifestyle?.athlete?.weeklyKm || 0}/${s.lifestyle?.athlete?.weeklyGoalKm || 10} km`
            ]
          });
        }

        if (chosenSec.study) {
          blocks.push({
            title: "🎓 Akademik, Belajar & Goals",
            summary: `${courses.length} matkul (${totalSks} SKS) • ${logs.length} log belajar • Roadmap ${rmDone}/${rm.length}`,
            items: [
              ...goals.slice(0, 5).map(g => `🎯 ${g.title} — ${g.progress || 0}%`),
              ...logs.slice(0, 4).map(l => `📚 ${l.focus}: ${l.topic} (${l.status})`)
            ]
          });
        }

        if (chosenSec.finance) {
          blocks.push({
            title: "💰 Keuangan, Budget & Wishlist",
            summary: `Saldo ${Store.formatIDR(fSum.balance)} • Tabungan ${fSum.incomePct}% • Budget terpakai ${Store.formatIDR(bActual)}/${Store.formatIDR(bPlanned)}`,
            items: [
              `Pemasukan: ${Store.formatIDR(fSum.income)} | Pengeluaran: ${Store.formatIDR(fSum.expense)}`,
              ...wishes.slice(0, 4).map(w => {
                const wp = Math.min(100, Math.round(((w.saved || 0) / Math.max(1, w.price)) * 100));
                return `🎁 Wishlist: ${w.name} — ${Store.formatIDR(w.saved || 0)} / ${Store.formatIDR(w.price)} (${wp}%)`;
              })
            ]
          });
        }

        if (chosenSec.journal) {
          const revWins = chosenType === "weekly" ? rev.weeklyNotes?.wins : rev.monthlyNotes?.wins;
          const revNext = chosenType === "weekly" ? rev.weeklyNotes?.nextFocus : rev.monthlyNotes?.nextFocus;
          blocks.push({
            title: "📖 Journaling & Refleksi",
            summary: `Mood terakhir: ${jr.mood || "Happy"} • ${(jr.grateful || []).length} hal disyukuri`,
            items: [
              ...(jr.grateful || []).slice(0, 4).map((g, i) => `🌷 Syukur #${i + 1}: ${g}`),
              ...(revWins ? [`🏆 Pencapaian: ${revWins}`] : []),
              ...(revNext ? [`🚀 Fokus berikutnya: ${revNext}`] : [])
            ]
          });
        }

        if (!blocks.length) {
          blocks.push({
            title: "ℹ️ Ringkasan Umum",
            summary: "Pilih minimal 1 bagian di atas untuk menampilkan detail recap.",
            items: []
          });
        }

        const plainText = [
          `==========================================`,
          `NOTESY — ${periodTitle.toUpperCase()}`,
          `Nama    : ${s.user.name}`,
          `Periode : ${periodLabel}`,
          `Tanggal : ${generatedAt}`,
          `==========================================`,
          "",
          ...blocks.flatMap(b => [
            b.title,
            b.summary,
            ...b.items.map(it => `  - ${it}`),
            ""
          ]),
          `Dibuat otomatis dari Notesy Workspace (notesy-app.vercel.app)`
        ].join("\n");

        const htmlDoc = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Notesy — ${esc(periodTitle)} (${esc(periodLabel)})</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #FDF6F7; color: #2D121A; margin: 0; padding: 28px 18px; }
    .sheet { max-width: 760px; margin: 0 auto; background: #fff; border-radius: 22px; padding: 28px 30px; box-shadow: 0 12px 36px rgba(139,21,41,0.09); border: 1px solid #F2D7DC; }
    .top { display: flex; justify-content: space-between; align-items: flex-start; gap: 14px; border-bottom: 2px solid #F6DFE4; padding-bottom: 16px; margin-bottom: 20px; flex-wrap: wrap; }
    .badge { display: inline-block; background: #FCE8EC; color: #9F1D3A; font-size: 12px; font-weight: 700; padding: 4px 12px; border-radius: 999px; margin-bottom: 6px; }
    h1 { margin: 0; font-size: 24px; color: #5B0E20; }
    .meta { font-size: 13px; color: #7C515C; margin-top: 4px; }
    .print-btn { background: #B52248; color: #fff; border: none; border-radius: 999px; padding: 10px 18px; font-weight: 700; font-size: 13px; cursor: pointer; }
    .sec { background: #FFF9FA; border: 1px solid #F3DCE1; border-radius: 16px; padding: 16px 18px; margin-bottom: 14px; }
    .sec h2 { margin: 0 0 4px; font-size: 16px; color: #6E1428; }
    .sec .sum { margin: 0 0 10px; font-size: 13px; font-weight: 600; color: #3D6E59; }
    .sec ul { margin: 0; padding-left: 18px; font-size: 13.5px; line-height: 1.65; color: #3A1D26; }
    .foot { text-align: center; font-size: 12px; color: #946D77; margin-top: 18px; }
    @media print { body { background: #fff; padding: 0; } .sheet { box-shadow: none; border: none; } .print-btn { display: none; } }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="top">
      <div>
        <span class="badge">${esc(periodTitle)}</span>
        <h1>${esc(s.user.name)}</h1>
        <div class="meta">Periode: <strong>${esc(periodLabel)}</strong> • Dibuat: ${esc(generatedAt)}</div>
      </div>
      <button class="print-btn" onclick="window.print()">🖨️ Cetak / Simpan PDF</button>
    </div>
    ${blocks.map(b => `
      <div class="sec">
        <h2>${esc(b.title)}</h2>
        <p class="sum">${esc(b.summary)}</p>
        ${b.items.length ? `<ul>${b.items.map(it => `<li>${esc(it)}</li>`).join("")}</ul>` : ""}
      </div>
    `).join("")}
    <div class="foot">Notesy Progress Recap • notesy-app.vercel.app</div>
  </div>
</body>
</html>`;

        const slug = `${chosenType === "weekly" ? "mingguan" : "bulanan"}-${new Date().toISOString().slice(0, 10)}`;
        return { periodTitle, periodLabel, generatedAt, blocks, plainText, htmlDoc, slug };
      };

      const downloadFile = (content, filename, mime) => {
        const blob = new Blob([content], { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      };

      el.querySelectorAll("[data-pick-lang]").forEach(btn => {
        btn.addEventListener("click", () => {
          const target = btn.dataset.pickLang === "en" ? "en" : "id";
          if (window.Notesy.I18n) {
            window.Notesy.I18n.setLang(target, app);
          } else {
            Store.update(s => { s.preferences.language = target; });
            app.render(true);
          }
        });
      });

      el.querySelectorAll("[data-pick-theme]").forEach(btn => {
        btn.addEventListener("click", () => {
          const target = btn.dataset.pickTheme;
          if (Store.get().theme !== target) app.toggleTheme();
          app.render(true);
        });
      });
      el.querySelector("#prof-open-colors")?.addEventListener("click", () => window.Notesy.Themes?.openColorsModal(app));

      el.querySelector("#plan-start-sl").addEventListener("change", (e) => {
        Store.update(s => { s.preferences.planStart = Number(e.target.value); });
        app.toast("Jam mulai jadwal diperbarui");
        app.render(true);
      });
      el.querySelector("#plan-end-sl").addEventListener("change", (e) => {
        Store.update(s => { s.preferences.planEnd = Number(e.target.value); });
        app.toast("Jam selesai jadwal diperbarui");
        app.render(true);
      });

      // Preferences — genuinely wired!
      el.querySelectorAll("[data-pref]").forEach(sw => {
        sw.addEventListener("click", async () => {
          const key = sw.dataset.pref;
          let nextVal = false;
          Store.update(s => {
            s.preferences[key] = !s.preferences[key];
            nextVal = s.preferences[key];
            if (key === "reminders") {
              s.notifications = s.notifications || { enabled: true, deadlines: true, schedule: true, mealsWater: true, sound: true, customReminders: [], log: [], notifiedKeys: {} };
              s.notifications.enabled = nextVal;
            }
          });
          if (key === "reminders") {
            if (nextVal && Notifications && Notifications.getPermission?.() === "default") {
              await Notifications.requestPermission();
            }
            app.toast(nextVal ? "🔔 Pengingat harian diaktifkan!" : "🔕 Pengingat harian dijeda");
          } else if (key === "autoSync") {
            app.toast(nextVal ? "☁️ Cloud Auto-Sync aktif!" : "☁️ Auto-Sync dimatikan (gunakan Sync Now untuk manual)");
            if (nextVal && Cloud?.getStatus().signedIn) Cloud.pushNow(true);
          } else if (key === "focusMode") {
            app.toast(nextVal ? "🎧 Focus Mode aktif — notifikasi disenyapkan saat belajar" : "✨ Focus Mode dimatikan");
          }
          app.render(true);
        });
      });

      // Recap Period & Section Selection
      el.querySelectorAll("[data-recap-type]").forEach(btn => {
        btn.addEventListener("click", () => {
          const nextType = btn.dataset.recapType;
          saveRecapPref(rp => {
            rp.periodType = nextType;
            rp.periodSlot = nextType === "weekly" ? "current" : getMonthInfo(0).key;
          });
          app.render(true);
        });
      });
      el.querySelector("#recap-slot-sel")?.addEventListener("change", (e) => {
        saveRecapPref(rp => { rp.periodSlot = e.target.value; });
        app.render(true);
      });
      el.querySelectorAll("[data-recap-sec]").forEach(btn => {
        btn.addEventListener("click", () => {
          const k = btn.dataset.recapSec;
          saveRecapPref(rp => {
            rp.sections = rp.sections || { tasks: true, habits: true, study: true, finance: true, journal: true };
            rp.sections[k] = !rp.sections[k];
          });
          app.render(true);
        });
      });

      el.querySelector("#btn-recap-html")?.addEventListener("click", () => {
        const rec = buildRecapPayload();
        downloadFile(rec.htmlDoc, `notesy-recap-${rec.slug}.html`, "text/html;charset=utf-8");
        app.toast(`📄 Recap ${pType === "weekly" ? "Mingguan" : "Bulanan"} berhasil diunduh!`);
      });

      el.querySelector("#btn-recap-txt")?.addEventListener("click", () => {
        const rec = buildRecapPayload();
        downloadFile(rec.plainText, `notesy-recap-${rec.slug}.txt`, "text/plain;charset=utf-8");
        app.toast(`📝 Ringkasan teks berhasil diunduh!`);
      });

      el.querySelector("#btn-recap-preview")?.addEventListener("click", () => {
        const rec = buildRecapPayload();
        app.openModal(`
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;gap:8px;">
            <div>
              <span class="ws-tag" style="margin:0 0 4px;">${esc(rec.periodTitle)}</span>
              <h3 style="font-size:17px;font-weight:800;">${esc(rec.periodLabel)}</h3>
            </div>
            <button type="button" class="icon-btn" id="rcp-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
          </div>
          <div style="max-height:52vh;overflow-y:auto;display:flex;flex-direction:column;gap:10px;margin-bottom:14px;padding-right:2px;">
            ${rec.blocks.map(b => `
              <div style="padding:12px 14px;border-radius:14px;background:var(--bg-surface-soft);border:1px solid var(--border-subtle);">
                <strong style="font-size:14px;display:block;margin-bottom:3px;">${esc(b.title)}</strong>
                <span style="font-size:12px;font-weight:700;color:var(--emerald-600);display:block;margin-bottom:6px;">${esc(b.summary)}</span>
                ${b.items.length ? `<div style="font-size:12.5px;color:var(--text-secondary);line-height:1.55;">${b.items.map(it => `<div>• ${esc(it)}</div>`).join("")}</div>` : ""}
              </div>
            `).join("")}
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button type="button" class="pill-btn brand" id="rcp-print-pdf" style="justify-content:center;padding:10px;">🖨️ Cetak / Simpan PDF</button>
            <button type="button" class="pill-btn" id="rcp-copy-txt" style="justify-content:center;padding:10px;">📋 Salin Teks</button>
          </div>
        `, (mEl) => {
          mEl.querySelector("#rcp-close")?.addEventListener("click", () => app.closeModal());
          mEl.querySelector("#rcp-copy-txt")?.addEventListener("click", async () => {
            try {
              await navigator.clipboard.writeText(rec.plainText);
              app.toast("📋 Ringkasan recap tersalin ke clipboard!");
            } catch (_) {
              downloadFile(rec.plainText, `notesy-recap-${rec.slug}.txt`, "text/plain;charset=utf-8");
              app.toast("📝 Diunduh sebagai file teks!");
            }
          });
          mEl.querySelector("#rcp-print-pdf")?.addEventListener("click", () => {
            const win = window.open("", "_blank");
            if (win) {
              win.document.open();
              win.document.write(rec.htmlDoc);
              win.document.close();
              setTimeout(() => { try { win.focus(); win.print(); } catch (_) {} }, 250);
            } else {
              downloadFile(rec.htmlDoc, `notesy-recap-${rec.slug}.html`, "text/html;charset=utf-8");
              app.toast("📄 File Recap HTML diunduh — buka lalu pilih Print → Save as PDF!");
            }
          });
        });
      });

      el.querySelector("#btn-cloud-login")?.addEventListener("click", () => app.navigate("login"));
      el.querySelector("#btn-cloud-signup")?.addEventListener("click", () => app.navigate("signup"));
      el.querySelector("#btn-cloud-sync-now")?.addEventListener("click", async () => {
        app.toast("Menyinkronkan ke Supabase...");
        const ok = await Cloud.pushNow(true);
        app.toast(ok ? "☁️ Workspace tersinkron ke Supabase!" : "Sinkron gagal — cek koneksi");
        app.render(true);
      });
      el.querySelector("#btn-cloud-signout")?.addEventListener("click", async () => {
        await Cloud.signOut();
        app.toast("Terputus dari cloud (Mode lokal)");
        app.render(true);
      });
      el.querySelector("#btn-export-json")?.addEventListener("click", () => {
        downloadFile(JSON.stringify(Store.get(), null, 2), `notesy-2027-backup-${new Date().toISOString().slice(0, 10)}.json`, "application/json");
        app.toast("💾 Backup penuh JSON berhasil diunduh!");
      });
      el.querySelector("#inp-import-json")?.addEventListener("change", (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const data = JSON.parse(String(reader.result || "{}"));
            if (!data || typeof data !== "object") throw new Error("Invalid");
            Store.update(s => { Object.assign(s, data); });
            app.toast("✨ Backup JSON berhasil dipulihkan!");
            app.render(true);
          } catch (_) {
            app.toast("Gagal membaca file backup JSON");
          }
        };
        reader.readAsText(file);
      });
      const compressAvatarFile = (file) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Gagal membaca gambar"));
        reader.onload = () => {
          const img = new Image();
          img.onerror = () => reject(new Error("Format gambar tidak didukung"));
          img.onload = () => {
            const size = 240;
            const canvas = document.createElement("canvas");
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext("2d");
            const minSide = Math.min(img.width, img.height);
            const sx = (img.width - minSide) / 2;
            const sy = (img.height - minSide) / 2;
            ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
            resolve(canvas.toDataURL("image/jpeg", 0.84));
          };
          img.src = String(reader.result || "");
        };
        reader.readAsDataURL(file);
      });

      const openEditProfileModal = () => {
        const cur = Store.get().user;
        let draftAvatar = cur.avatar || "";
        let draftEmoji = cur.avatarEmoji || "";
        const avatarEmojis = ["", "🌸", "🦋", "🧸", "✨", "🍓", "🎀", "🐱", "🌙"];

        const renderPreviewHtml = (nameVal) => {
          if (draftAvatar) return `<img src="${draftAvatar}" alt="Preview" class="profile-avatar-img" />`;
          if (draftEmoji) return `<span style="font-size:34px;line-height:1;">${esc(draftEmoji)}</span>`;
          const init = (nameVal || "NU").trim().split(/\s+/).map(p => p[0]).join("").slice(0, 2).toUpperCase() || "NU";
          return `<span>${esc(init)}</span>`;
        };

        app.openModal(`
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
            <h3 style="font-size:18px;font-weight:800;">Update Profil</h3>
            <button type="button" class="icon-btn" id="pe-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
          </div>
          <form id="prof-edit-form">
            <div class="avatar-picker-wrap">
              <div class="avatar-picker-preview" id="pe-preview">
                ${renderPreviewHtml(cur.name)}
              </div>
              <div style="flex:1;min-width:0;">
                <strong style="font-size:13.5px;display:block;margin-bottom:4px;">Foto / Avatar Profil</strong>
                <div style="display:flex;gap:7px;flex-wrap:wrap;">
                  <label class="pill-btn brand" style="cursor:pointer;font-size:11.5px;padding:6px 11px;">
                    📷 Pilih Foto
                    <input id="pe-file" type="file" accept="image/*" style="display:none;" />
                  </label>
                  <button type="button" class="pill-btn" id="pe-clear-photo" style="font-size:11.5px;padding:6px 10px;display:${draftAvatar ? "inline-flex" : "none"};">Hapus Foto</button>
                </div>
                <span style="font-size:11px;color:var(--text-muted);display:block;margin-top:5px;">Bisa unggah foto dari galeri atau pilih emot di bawah</span>
              </div>
            </div>

            <div class="field-group">
              <label class="field-label">Atau Pilih Emot Avatar</label>
              <div class="avatar-emoji-row" id="pe-emoji-row">
                ${avatarEmojis.map(em => `
                  <button type="button" class="avatar-emoji-btn ${!draftAvatar && draftEmoji === em ? "active" : ""}" data-pe-em="${esc(em)}">
                    ${em || `<span style="font-size:11.5px;font-weight:700;">Inisial</span>`}
                  </button>
                `).join("")}
              </div>
            </div>

            <div class="field-group">
              <label class="field-label">Nama Tampilan</label>
              <div class="field-input-wrap"><input id="pe-name" value="${esc(cur.name || "")}" placeholder="Nama kamu..." required /></div>
            </div>
            <div class="field-group">
              <label class="field-label">Bio Singkat</label>
              <div class="field-input-wrap"><input id="pe-bio" value="${esc(cur.bio || "")}" placeholder="Contoh: Mahasiswa • Fokus kuliah & self-care" /></div>
            </div>
            <div class="field-group">
              <label class="field-label">No. HP / WhatsApp (Opsional)</label>
              <div class="field-input-wrap"><input id="pe-phone" value="${esc(cur.phone || "")}" placeholder="08xxxxxxxxxx" /></div>
            </div>
            <button type="submit" class="btn-primary">Simpan Perubahan Profil</button>
          </form>
        `, (mEl) => {
          const prevEl = mEl.querySelector("#pe-preview");
          const nameInp = mEl.querySelector("#pe-name");
          const clearBtn = mEl.querySelector("#pe-clear-photo");
          const refreshPreview = () => {
            if (prevEl) prevEl.innerHTML = renderPreviewHtml(nameInp.value);
            if (clearBtn) clearBtn.style.display = draftAvatar ? "inline-flex" : "none";
            mEl.querySelectorAll("[data-pe-em]").forEach(b => {
              b.classList.toggle("active", !draftAvatar && draftEmoji === b.dataset.peEm);
            });
          };

          mEl.querySelector("#pe-close")?.addEventListener("click", () => app.closeModal());
          nameInp?.addEventListener("input", () => { if (!draftAvatar && !draftEmoji) refreshPreview(); });

          mEl.querySelector("#pe-file")?.addEventListener("change", async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
              draftAvatar = await compressAvatarFile(file);
              draftEmoji = "";
              refreshPreview();
              app.toast("📷 Foto siap! Klik Simpan untuk menerapkan.");
            } catch (_) {
              app.toast("Gagal memproses foto — coba pilih gambar lain");
            }
          });

          clearBtn?.addEventListener("click", () => {
            draftAvatar = "";
            refreshPreview();
          });

          mEl.querySelectorAll("[data-pe-em]").forEach(btn => {
            btn.addEventListener("click", () => {
              draftAvatar = "";
              draftEmoji = btn.dataset.peEm;
              refreshPreview();
            });
          });

          mEl.querySelector("#prof-edit-form").addEventListener("submit", async (e) => {
            e.preventDefault();
            const nextName = nameInp.value.trim() || "Notesy User";
            const nextBio = mEl.querySelector("#pe-bio").value.trim();
            const nextPhone = mEl.querySelector("#pe-phone").value.trim();
            Store.update(s => {
              s.user.name = nextName;
              s.user.bio = nextBio;
              s.user.phone = nextPhone;
              s.user.avatar = draftAvatar;
              s.user.avatarEmoji = draftEmoji;
            });
            app.closeModal();
            app.toast("✨ Profil berhasil diperbarui!");
            app.render(true);
            if (Cloud?.getStatus().signedIn) {
              Cloud.pushNow(true);
            }
          });
        });
      };

      el.querySelector("#btn-edit-profile")?.addEventListener("click", openEditProfileModal);
      el.querySelector("#btn-avatar-edit")?.addEventListener("click", openEditProfileModal);

      el.querySelector("#btn-onboarding")?.addEventListener("click", () => app.navigate("welcome"));
      el.querySelector("#btn-reset")?.addEventListener("click", () => {
        app.openModal(`
          <h3 style="font-size:18px;font-weight:800;margin-bottom:8px;">Reset ke Data Awal?</h3>
          <p style="font-size:13px;color:var(--text-secondary);margin-bottom:14px;line-height:1.5;">
            Semua perubahan lokal akan dikembalikan ke data awal. Sebaiknya unduh Recap Progress dulu jika masih diperlukan.
          </p>
          <div style="display:flex;gap:8px;justify-content:flex-end;">
            <button type="button" class="pill-btn" id="rst-cancel">Batal</button>
            <button type="button" class="pill-btn brand" id="rst-confirm">Ya, Reset Data</button>
          </div>
        `, (mEl) => {
          mEl.querySelector("#rst-cancel")?.addEventListener("click", () => app.closeModal());
          mEl.querySelector("#rst-confirm")?.addEventListener("click", () => {
            Store.reset();
            document.documentElement.dataset.theme = "light";
            app.closeModal();
            app.toast("Data awal berhasil dipulihkan!");
            app.render(true);
          });
        });
      });
      el.querySelector("#btn-logout")?.addEventListener("click", async () => {
        if (Cloud) await Cloud.signOut();
        Store.update(s => { s.loggedIn = false; }, { skipCloudPush: true });
        app.toast("Signed out of Notesy");
        app.navigate("login");
      });
    }
  };
};
