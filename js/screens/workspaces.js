/* Core Workspaces: Schedule & Focus, Student Hub (Contoh 6), Habits & Wellness (Contoh 1), Journaling, Finance */
window.Notesy = window.Notesy || {};
window.Notesy.Screens = window.Notesy.Screens || {};

/* 1. SCHEDULE & FOCUS TIMER (Full Monthly Calendar + Timeline + Pomodoro) */
window.Notesy.Screens.schedule = () => {
  const { Icons, Store } = window.Notesy;
  const state = Store.get();
  const todayInfo = Store.getTodayInfo();
  const isIsoDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ""));
  const activeDay = isIsoDate(state.selectedScheduleDay) ? state.selectedScheduleDay : todayInfo.iso;
  const viewYear = Number.isFinite(state.scheduleViewYear) ? state.scheduleViewYear : todayInfo.year;
  const viewMonth = Number.isFinite(state.scheduleViewMonth) ? state.scheduleViewMonth : todayInfo.monthIdx;
  const monthsId = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDow = new Date(viewYear, viewMonth, 1).getDay();
  const padStart = firstDow === 0 ? 6 : firstDow - 1;
  const isoFor = (d) => `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const activeDateObj = new Date(activeDay + "T00:00:00");
  const activeDayLabel = Store.getTodayInfo(activeDateObj).fullLabel;

  const dayCourses = state.courses.filter(c => c.day === activeDay || (activeDay === todayInfo.iso && c.day === "Wed 29"));
  const timeline = Store.getTimelineItems(activeDay);
  const unplanned = state.tasks.filter(t => !t.done && (t.plannedHour === null || t.plannedHour === undefined));

  const pom = state.pomodoro;
  const mins = String(Math.floor(pom.remainingSec / 60)).padStart(2, "0");
  const secs = String(pom.remainingSec % 60).padStart(2, "0");

  const dayCourseItems = dayCourses
    .slice()
    .sort((a, b) => (a.startHour || 9) - (b.startHour || 9));
  const doneCoursesCount = dayCourseItems.filter(c => c.done).length;

  const taskItems = state.tasks
    .slice()
    .sort((a, b) => {
      const ha = a.plannedHour ?? 99;
      const hb = b.plannedHour ?? 99;
      return ha - hb;
    });
  const doneTasksCount = taskItems.filter(t => t.done).length;
  const totalDayItems = dayCourseItems.length + taskItems.length;
  const doneDayItems = doneCoursesCount + doneTasksCount;
  const dayPct = totalDayItems ? Math.round((doneDayItems / totalDayItems) * 100) : 0;
  const nextUpItem = timeline.find(i => !i.done);
  const courseTones = ["tone-raspberry", "tone-pearl", "tone-burgundy", "tone-grapefruit", "tone-powdery"];
  const taskTones = ["tone-vanilla", "tone-powdery", "tone-grapefruit", "tone-pearl", "tone-raspberry", "tone-burgundy"];
  function pickCourseTone(c, idx) {
    const k = (c.title || "").toLowerCase();
    if (k.includes("kalkulus")) return "tone-raspberry";
    if (k.includes("logika")) return "tone-pearl";
    if (k.includes("statistics")) return "tone-burgundy";
    return courseTones[idx % courseTones.length];
  }
  function pickTaskTone(t, idx) {
    const k = (t.text || "").toLowerCase();
    if (k.includes("yoga")) return "tone-powdery";
    if (k.includes("grocery") || k.includes("meal")) return "tone-grapefruit";
    if (k.includes("kalkulus")) return "tone-vanilla";
    if (k.includes("logika")) return "tone-pearl";
    return taskTones[idx % taskTones.length];
  }

  return {
    activeTab: "schedule",
    html: `
      <div class="screen">
        <div class="sub-header">
          <button class="icon-btn" id="sch-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
          <div class="sub-header-titles">
            <h1>Schedule & Focus</h1>
            <p>${activeDayLabel} • Monthly Calendar & Pomodoro</p>
          </div>
          <button class="pill-btn brand" id="sch-plan-btn">${Icons.get("sparkle", 13)} Plan my day</button>
          <button class="icon-btn accent" id="sch-add" aria-label="Add">${Icons.get("plus", 19, 2.3)}</button>
        </div>

        <!-- Full Interactive Monthly Calendar -->
        <div class="card sch-cal-card">
          <div class="sch-cal-head">
            <div style="display:flex;align-items:center;gap:8px;">
              <button type="button" class="icon-btn" id="sch-cal-prev" style="width:32px;height:32px;" aria-label="Bulan sebelumnya">‹</button>
              <strong style="font-size:15px;">${monthsId[viewMonth]} ${viewYear}</strong>
              <button type="button" class="icon-btn" id="sch-cal-next" style="width:32px;height:32px;" aria-label="Bulan berikutnya">›</button>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="ws-tag" style="margin:0;">Dipilih: ${activeDayLabel}</span>
              <button type="button" class="pill-btn" id="sch-cal-today" style="padding:4px 10px;font-size:11px;">Hari Ini</button>
            </div>
          </div>
          <div class="sch-cal-grid">
            ${["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map(w => `<div class="cal-head">${w}</div>`).join("")}
            ${Array.from({ length: padStart }).map(() => `<div></div>`).join("")}
            ${Array.from({ length: daysInMonth }, (_, i) => i + 1).map(d => {
              const iso = isoFor(d);
              const isSel = iso === activeDay;
              const isTod = iso === todayInfo.iso;
              const hasCourse = state.courses.some(c => c.day === iso || (iso === todayInfo.iso && c.day === "Wed 29"));
              const hasDl = (state.deadlines || []).some(dl => dl.deadline === iso && !dl.done);
              const hasEv = Boolean(state.calendar2027?.events?.[iso]?.length);
              return `
                <button type="button" class="sch-cal-day ${isTod ? "is-today" : ""} ${isSel ? "selected" : ""}" data-day="${iso}">
                  <span>${d}</span>
                  ${(hasCourse || hasDl || hasEv) ? `<i class="sch-cal-dot"></i>` : ""}
                </button>
              `;
            }).join("")}
          </div>
        </div>

        <div class="bento-2col" style="margin-bottom:18px;">
          <!-- Focus Timer Card (Warm Vanilla Cream with Interactive Sessions!) -->
          <div class="card focus-timer-card">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;gap:8px;">
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="focus-clock-icon">${Icons.get("clock", 16)}</span>
                <strong style="font-size:15px;">Focus Timer</strong>
              </div>
              <button type="button" class="focus-session-btn" id="pom-sessions-btn" title="Click to log or edit focus sessions">
                <span>${pom.sessionsDone} of ${pom.sessionsGoal} sessions</span>
                <span class="focus-session-plus">+</span>
              </button>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">
              <div>
                <div class="mono-big" id="pom-display" style="font-size:38px;">${mins}:${secs}</div>
                <span class="focus-sub-text">${pom.durationMin}m sprint • ${pom.totalFocusMin}m focused today</span>
              </div>
              <div style="display:flex;gap:7px;align-items:center;">
                <button class="pill-btn brand" id="pom-toggle">
                  ${Icons.get(pom.running ? "pause" : "play", 13)} ${pom.running ? "Pause" : "Start"}
                </button>
                <button class="pill-btn focus-reset-btn" id="pom-complete" title="Complete & log this focus session">
                  ${Icons.get("check", 13, 2.5)} Done
                </button>
                <button class="pill-btn focus-reset-btn" id="pom-reset">Reset</button>
              </div>
            </div>

            <div style="display:flex;gap:6px;margin-top:12px;">
              ${[15, 25, 45].map(m => `
                <button class="focus-dur-chip ${pom.durationMin === m ? "active" : ""}" data-pom-min="${m}">${m} min</button>
              `).join("")}
            </div>
          </div>

          <!-- Live Day Progress Card (Larger, Bold & Balanced!) -->
          <div class="card" style="display:flex;align-items:center;gap:22px;padding:22px 26px;">
            <svg width="112" height="112" viewBox="0 0 100 100" style="flex-shrink:0;">
              <circle cx="50" cy="50" r="41" stroke="var(--border-strong)" stroke-width="8.5" fill="none" />
              <circle cx="50" cy="50" r="41" stroke="var(--rose-600)" stroke-width="8.5" fill="none"
                stroke-linecap="round" stroke-dasharray="${(2 * Math.PI * 41).toFixed(1)}" stroke-dashoffset="${((2 * Math.PI * 41) - (dayPct / 100) * (2 * Math.PI * 41)).toFixed(1)}"
                transform="rotate(-90 50 50)" />
              <text x="50" y="57" text-anchor="middle" font-family="Poppins, sans-serif" font-size="21" font-weight="700" fill="currentColor">${dayPct}%</text>
            </svg>
            <div style="min-width:0;flex:1;">
              <span style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.07em;color:var(--text-secondary);display:block;margin-bottom:3px;">Today's Progress</span>
              <strong style="font-size:26px;font-weight:700;display:block;line-height:1.15;margin-bottom:6px;">${doneDayItems} of ${totalDayItems} Done</strong>
              <span style="font-size:13.5px;color:var(--text-secondary);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                ${nextUpItem ? `Up next: ${nextUpItem.timeLabel} · ${nextUpItem.title}` : "All classes & tasks completed! ✨"}
              </span>
            </div>
          </div>
        </div>

        <!-- Separated: Course Schedule (left) & Tasks & Me Time (right) -->
        <div class="wellness-row" style="align-items:start;">
          <!-- COURSE SCHEDULE -->
          <div>
            <div class="section-row" style="margin-top:4px;">
              <h2>Course Schedule (${dayCourseItems.length})</h2>
              <span class="section-link">${doneCoursesCount}/${dayCourseItems.length} done</span>
            </div>

            ${dayCourseItems.length ? dayCourseItems.map((c, idx) => `
              <div class="course-card ${pickCourseTone(c, idx)} ${c.done ? "is-done" : ""}" data-sch-item="${c.id}" data-sch-kind="course" style="cursor:pointer;">
                <span class="check-box ${c.done ? "checked" : ""}">${Icons.get("check", 13, 2.8)}</span>
                <div class="course-info">
                  <h4 style="${c.done ? "text-decoration:line-through;opacity:0.75;" : ""}">${c.title}</h4>
                  <p>${c.room}</p>
                </div>
                <span class="time-badge">${Store.formatHour(c.startHour || 9)}</span>
                <span style="display:inline-flex;gap:4px;flex-shrink:0;">
                  <button type="button" class="mini-act-btn" data-edit-course="${c.id}">Edit</button>
                  <button type="button" class="mini-act-btn danger" data-del-course="${c.id}">×</button>
                </span>
              </div>
            `).join("") : `
              <div class="card" style="text-align:center;padding:22px;">
                <strong style="font-size:14px;display:block;margin-bottom:3px;">No classes on ${activeDay}</strong>
                <p style="font-size:12px;color:var(--text-secondary);">Tap + above to add a course.</p>
              </div>
            `}
          </div>

          <!-- TASKS & ME TIME -->
          <div>
            <div class="section-row" style="margin-top:4px;">
              <h2>Tasks & Me Time (${taskItems.length})</h2>
              <span class="section-link">${doneTasksCount}/${taskItems.length} done</span>
            </div>

            ${taskItems.length ? taskItems.map((t, idx) => `
              <div class="course-card ${pickTaskTone(t, idx)} ${t.done ? "is-done" : ""}" data-sch-item="${t.id}" data-sch-kind="task" style="cursor:pointer;">
                <span class="check-box ${t.done ? "checked" : ""}">${Icons.get("check", 13, 2.8)}</span>
                <div class="course-info">
                  <h4 style="${t.done ? "text-decoration:line-through;opacity:0.75;" : ""}">${t.text}</h4>
                  <p>${t.category}</p>
                </div>
                <span class="time-badge">${t.plannedHour !== null && t.plannedHour !== undefined ? Store.formatHour(t.plannedHour) : "To Plan"}</span>
                <span style="display:inline-flex;gap:4px;flex-shrink:0;">
                  <button type="button" class="mini-act-btn" data-edit-task="${t.id}">Edit</button>
                  <button type="button" class="mini-act-btn danger" data-del-task="${t.id}">×</button>
                </span>
              </div>
            `).join("") : `
              <div class="card" style="text-align:center;padding:22px;">
                <strong style="font-size:14px;display:block;margin-bottom:3px;">All caught up!</strong>
                <p style="font-size:12px;color:var(--text-secondary);">Tap + above to add a new task.</p>
              </div>
            `}
          </div>
        </div>
      </div>
    `,
    bind(el, app) {
      el.querySelector("#sch-back").addEventListener("click", () => app.navigate("home"));
      el.querySelector("#sch-plan-btn").addEventListener("click", () => {
        const count = Store.planMyDay();
        app.toast(count > 0 ? `✨ Auto-planned ${count} tasks into free gaps!` : "All pending tasks are already scheduled!");
        app.render(true);
      });

      el.querySelector("#sch-cal-prev")?.addEventListener("click", () => {
        Store.update(s => {
          const nm = viewMonth === 0 ? 11 : viewMonth - 1;
          const ny = viewMonth === 0 ? viewYear - 1 : viewYear;
          s.scheduleViewMonth = nm;
          s.scheduleViewYear = ny;
        });
        app.render(true);
      });
      el.querySelector("#sch-cal-next")?.addEventListener("click", () => {
        Store.update(s => {
          const nm = viewMonth === 11 ? 0 : viewMonth + 1;
          const ny = viewMonth === 11 ? viewYear + 1 : viewYear;
          s.scheduleViewMonth = nm;
          s.scheduleViewYear = ny;
        });
        app.render(true);
      });
      el.querySelector("#sch-cal-today")?.addEventListener("click", () => {
        const t = Store.getTodayInfo();
        Store.update(s => {
          s.selectedScheduleDay = t.iso;
          s.scheduleViewMonth = t.monthIdx;
          s.scheduleViewYear = t.year;
        });
        app.render(true);
      });
      el.querySelectorAll("[data-day]").forEach(p => {
        p.addEventListener("click", () => {
          Store.update(s => { s.selectedScheduleDay = p.dataset.day; });
          app.render(true);
        });
      });

      // Pomodoro controls
      el.querySelector("#pom-toggle").addEventListener("click", () => app.togglePomodoro());
      el.querySelector("#pom-complete").addEventListener("click", () => {
        Store.update(s => {
          s.pomodoro.running = false;
          s.pomodoro.sessionsDone += 1;
          s.pomodoro.totalFocusMin += s.pomodoro.durationMin;
          s.pomodoro.remainingSec = s.pomodoro.durationMin * 60;
        });
        const p = Store.get().pomodoro;
        app.toast(`🎉 Session ${p.sessionsDone}/${p.sessionsGoal} logged (+${p.durationMin}m)!`);
        app.render(true);
      });
      el.querySelector("#pom-sessions-btn").addEventListener("click", () => {
        const p = Store.get().pomodoro;
        app.openModal(`
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
            <div>
              <h3 style="font-size:18px;font-weight:700;">Focus Sessions</h3>
              <p style="font-size:12px;color:var(--text-secondary);">Log completed sprints or adjust daily goal</p>
            </div>
            <button type="button" class="icon-btn" id="ps-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
          </div>
          <div class="card" style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;box-shadow:none;">
            <button type="button" class="pill-btn" id="ps-dec" style="width:42px;height:42px;font-size:18px;">−</button>
            <div style="text-align:center;">
              <strong id="ps-count" style="font-size:26px;font-variant-numeric:tabular-nums;">${p.sessionsDone} / ${p.sessionsGoal}</strong>
              <span style="display:block;font-size:11.5px;color:var(--text-secondary);">sessions completed today</span>
            </div>
            <button type="button" class="pill-btn brand" id="ps-inc" style="width:42px;height:42px;font-size:18px;">+</button>
          </div>
          <div class="field-group">
            <label class="field-label">Daily Session Goal</label>
            <div class="modal-time-row" style="grid-template-columns:repeat(4,1fr);">
              ${[4, 6, 8, 10].map(g => `
                <button type="button" class="modal-time-pill ${p.sessionsGoal === g ? "active" : ""}" data-ps-goal="${g}">${g}</button>
              `).join("")}
            </div>
          </div>
          <button type="button" class="btn-primary" id="ps-done-btn" style="margin-top:6px;">Done</button>
        `, (mEl) => {
          const refreshCount = () => {
            const cur = Store.get().pomodoro;
            mEl.querySelector("#ps-count").textContent = `${cur.sessionsDone} / ${cur.sessionsGoal}`;
          };
          mEl.querySelector("#ps-close")?.addEventListener("click", () => { app.closeModal(); app.render(true); });
          mEl.querySelector("#ps-done-btn")?.addEventListener("click", () => { app.closeModal(); app.render(true); });
          mEl.querySelector("#ps-inc")?.addEventListener("click", () => {
            Store.update(s => {
              s.pomodoro.sessionsDone += 1;
              s.pomodoro.totalFocusMin += s.pomodoro.durationMin;
            });
            refreshCount();
          });
          mEl.querySelector("#ps-dec")?.addEventListener("click", () => {
            Store.update(s => {
              if (s.pomodoro.sessionsDone > 0) {
                s.pomodoro.sessionsDone -= 1;
                s.pomodoro.totalFocusMin = Math.max(0, s.pomodoro.totalFocusMin - s.pomodoro.durationMin);
              }
            });
            refreshCount();
          });
          mEl.querySelectorAll("[data-ps-goal]").forEach(btn => {
            btn.addEventListener("click", () => {
              const goal = Number(btn.dataset.psGoal);
              Store.update(s => { s.pomodoro.sessionsGoal = goal; });
              mEl.querySelectorAll("[data-ps-goal]").forEach(b => b.classList.remove("active"));
              btn.classList.add("active");
              refreshCount();
            });
          });
        });
      });
      el.querySelector("#pom-reset").addEventListener("click", () => {
        Store.update(s => {
          s.pomodoro.running = false;
          s.pomodoro.remainingSec = s.pomodoro.durationMin * 60;
        });
        app.render(true);
      });
      el.querySelectorAll("[data-pom-min]").forEach(btn => {
        btn.addEventListener("click", () => {
          const m = Number(btn.dataset.pomMin);
          Store.update(s => {
            s.pomodoro.running = false;
            s.pomodoro.durationMin = m;
            s.pomodoro.remainingSec = m * 60;
          });
          app.render(true);
        });
      });

      el.querySelectorAll(".task-row").forEach(row => {
        row.addEventListener("click", () => {
          Store.update(s => {
            const item = s.tasks.find(t => t.id === row.dataset.task);
            if (item) item.done = !item.done;
          });
          app.render(true);
        });
      });

      el.querySelectorAll("[data-del-course]").forEach(btn => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          Store.update(s => { s.courses = s.courses.filter(c => c.id !== btn.dataset.delCourse); });
          app.toast("Jadwal kelas dihapus");
          app.render(true);
        });
      });
      el.querySelectorAll("[data-edit-course]").forEach(btn => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const c = Store.get().courses.find(x => x.id === btn.dataset.editCourse);
          if (!c) return;
          app.openModal(`
            <h3 style="font-size:18px;font-weight:700;margin-bottom:12px;">Edit Jadwal Kelas</h3>
            <form id="ec-form">
              <div class="field-group"><label class="field-label">Nama Kelas</label><div class="field-input-wrap"><input id="ec-title" value="${(c.title || "").replace(/"/g, "&quot;")}" required /></div></div>
              <div class="field-group"><label class="field-label">Ruang & Topik</label><div class="field-input-wrap"><input id="ec-room" value="${(c.room || "").replace(/"/g, "&quot;")}" /></div></div>
              <div class="field-group"><label class="field-label">Jam Mulai (6–22)</label><div class="field-input-wrap"><input id="ec-hr" type="number" min="6" max="22" step="0.5" value="${c.startHour || 9}" required /></div></div>
              <button type="submit" class="btn-primary">Simpan Perubahan</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#ec-form").addEventListener("submit", (ev) => {
              ev.preventDefault();
              const title = mEl.querySelector("#ec-title").value.trim();
              const room = mEl.querySelector("#ec-room").value.trim() || "Campus Room";
              const hr = Number(mEl.querySelector("#ec-hr").value) || 9;
              if (!title) return;
              Store.update(s => {
                const target = s.courses.find(x => x.id === c.id);
                if (target) { target.title = title; target.room = room; target.startHour = hr; target.time = Store.formatHour(hr); }
              });
              app.closeModal();
              app.toast("Kelas diperbarui!");
              app.render(true);
            });
          });
        });
      });
      el.querySelectorAll("[data-del-task]").forEach(btn => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          Store.update(s => { s.tasks = s.tasks.filter(t => t.id !== btn.dataset.delTask); });
          app.toast("Tugas dihapus");
          app.render(true);
        });
      });
      el.querySelectorAll("[data-edit-task]").forEach(btn => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const t = Store.get().tasks.find(x => x.id === btn.dataset.editTask);
          if (!t) return;
          const cats = ["Study", "Me Time", "Personal", "Quick"];
          app.openModal(`
            <h3 style="font-size:18px;font-weight:700;margin-bottom:12px;">Edit Tugas</h3>
            <form id="et-form">
              <div class="field-group"><label class="field-label">Tugas</label><div class="field-input-wrap"><input id="et-text" value="${(t.text || "").replace(/"/g, "&quot;")}" required /></div></div>
              <div class="field-group"><label class="field-label">Kategori</label>
                <div class="modal-pill-grid">
                  ${cats.map(cat => `<button type="button" class="modal-pick-pill ${t.category === cat ? "active" : ""}" data-et-cat="${cat}">${cat}</button>`).join("")}
                </div>
                <input type="hidden" id="et-cat" value="${t.category || "Study"}" />
              </div>
              <div class="field-group"><label class="field-label">Jam Terjadwal (kosong = To Plan)</label><div class="field-input-wrap"><input id="et-hr" type="number" min="6" max="23" value="${t.plannedHour ?? ""}" placeholder="e.g. 14" /></div></div>
              <button type="submit" class="btn-primary">Simpan Tugas</button>
            </form>
          `, (mEl) => {
            mEl.querySelectorAll("[data-et-cat]").forEach(b => {
              b.addEventListener("click", () => {
                mEl.querySelectorAll("[data-et-cat]").forEach(x => x.classList.remove("active"));
                b.classList.add("active");
                mEl.querySelector("#et-cat").value = b.dataset.etCat;
              });
            });
            mEl.querySelector("#et-form").addEventListener("submit", (ev) => {
              ev.preventDefault();
              const text = mEl.querySelector("#et-text").value.trim();
              const category = mEl.querySelector("#et-cat").value;
              const hrVal = mEl.querySelector("#et-hr").value.trim();
              if (!text) return;
              Store.update(s => {
                const target = s.tasks.find(x => x.id === t.id);
                if (target) { target.text = text; target.category = category; target.plannedHour = hrVal === "" ? null : Number(hrVal); }
              });
              app.closeModal();
              app.toast("Tugas diperbarui!");
              app.render(true);
            });
          });
        });
      });

      el.querySelectorAll("[data-sch-item]").forEach(row => {
        row.addEventListener("click", () => {
          Store.update(s => {
            if (row.dataset.schKind === "course") {
              const c = s.courses.find(x => x.id === row.dataset.schItem);
              if (c) c.done = !c.done;
            } else {
              const t = s.tasks.find(x => x.id === row.dataset.schItem);
              if (t) t.done = !t.done;
            }
          });
          app.render(true);
        });
      });

      el.querySelector("#sch-add").addEventListener("click", () => {
        const categories = [
          { val: "Study", label: "Study Task" },
          { val: "Me Time", label: "Me Time" },
          { val: "Personal", label: "Personal" },
          { val: "Class", label: `Course (${activeDay})` }
        ];
        const quickHours = [
          { val: "", label: "Auto" },
          { val: "9", label: "09:00" },
          { val: "11", label: "11:00" },
          { val: "14", label: "14:00" },
          { val: "16", label: "16:00" },
          { val: "19", label: "19:00" }
        ];
        app.openModal(`
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
            <div>
              <h3 style="font-size:18px;font-weight:700;line-height:1.2;">Add to Schedule</h3>
              <p style="font-size:12px;color:var(--text-secondary);">${activeDay} • Pick a type and time</p>
            </div>
            <button type="button" class="icon-btn" id="nt-close" style="width:34px;height:34px;" aria-label="Close">${Icons.get("close", 16)}</button>
          </div>
          <form id="modal-task-form">
            <div class="field-group">
              <label class="field-label">Category</label>
              <div class="modal-pill-grid" id="nt-cat-grid">
                ${categories.map((c, idx) => `
                  <button type="button" class="modal-pick-pill ${idx === 0 ? "active" : ""}" data-cat-val="${c.val}">${c.label}</button>
                `).join("")}
              </div>
              <input type="hidden" id="nt-cat" value="Study" />
            </div>

            <div class="field-group">
              <label class="field-label" for="nt-title">Title</label>
              <div class="field-input-wrap">
                <input id="nt-title" placeholder="e.g. Study Linear Algebra" autocomplete="off" required />
              </div>
            </div>

            <div class="field-group" id="nt-room-group" style="display:none;">
              <label class="field-label" for="nt-room">Room & Topic</label>
              <div class="field-input-wrap">
                <input id="nt-room" placeholder="e.g. Room B-204 • Chapter 3" autocomplete="off" />
              </div>
            </div>

            <div class="field-group">
              <label class="field-label">Time Slot</label>
              <div class="modal-time-row" id="nt-time-row">
                ${quickHours.map((h, idx) => `
                  <button type="button" class="modal-time-pill ${idx === 0 ? "active" : ""}" data-hr-val="${h.val}">${h.label}</button>
                `).join("")}
              </div>
              <input type="hidden" id="nt-hour" value="" />
            </div>

            <button type="submit" class="btn-primary" style="margin-top:6px;">Save to Schedule</button>
          </form>
        `, (mEl) => {
          const catInp = mEl.querySelector("#nt-cat");
          const hourInp = mEl.querySelector("#nt-hour");
          const roomGrp = mEl.querySelector("#nt-room-group");
          const titleInp = mEl.querySelector("#nt-title");

          mEl.querySelector("#nt-close")?.addEventListener("click", () => app.closeModal());

          mEl.querySelectorAll("[data-cat-val]").forEach(btn => {
            btn.addEventListener("click", () => {
              mEl.querySelectorAll("[data-cat-val]").forEach(b => b.classList.remove("active"));
              btn.classList.add("active");
              catInp.value = btn.dataset.catVal;
              const isClass = catInp.value === "Class";
              roomGrp.style.display = isClass ? "block" : "none";
              titleInp.placeholder = isClass ? "e.g. Linear Algebra" : "e.g. Finish Statistics quiz";
            });
          });

          mEl.querySelectorAll("[data-hr-val]").forEach(btn => {
            btn.addEventListener("click", () => {
              mEl.querySelectorAll("[data-hr-val]").forEach(b => b.classList.remove("active"));
              btn.classList.add("active");
              hourInp.value = btn.dataset.hrVal;
            });
          });

          titleInp?.focus();

          mEl.querySelector("#modal-task-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const title = titleInp.value.trim();
            const cat = catInp.value;
            const roomVal = mEl.querySelector("#nt-room").value.trim() || "Campus Room • Lecture";
            const hrRaw = hourInp.value;
            const hr = hrRaw ? Number(hrRaw) : null;
            if (!title) return;
            Store.update(s => {
              if (cat === "Class") {
                const startH = hr ?? 14;
                s.courses.push({
                  id: "c" + Date.now(), day: activeDay, title,
                  room: roomVal, startHour: startH, duration: 1.5,
                  time: Store.formatHour(startH), color: "#BF2B54", done: false
                });
              } else {
                s.tasks.unshift({
                  id: "t" + Date.now(), text: title, category: cat,
                  duration: 1, done: false, plannedHour: hr, color: "#DA6C81"
                });
              }
            });
            if (cat !== "Class" && hr === null) Store.planMyDay();
            app.closeModal();
            app.toast("Added to Schedule!");
            app.render(true);
          });
        });
      });
    }
  };
};

/* 2. STUDENT HUB (Contoh 6: Flashcards Flip Deck + "What you need" Grade Calculator!) */
window.Notesy.Screens.study = (params = {}) => {
  const { Icons, Store } = window.Notesy;
  const state = Store.get();
  const study = state.study;
  const subjectSet = new Set([
    ...(study.grades || []).map(g => g.subject),
    ...(study.flashcards || []).map(c => c.subject)
  ].filter(Boolean));
  if (!subjectSet.size) subjectSet.add("General");
  const subjects = Array.from(subjectSet);
  const activeSub = subjects.includes(study.activeSubject) ? study.activeSubject : subjects[0];
  const deck = study.flashcards.filter(c => c.subject === activeSub);
  const cardIdx = Math.min(params.cardIdx || 0, Math.max(0, deck.length - 1));
  const currentCard = deck[cardIdx];
  const masteredCount = deck.filter(c => c.mastered).length;
  const isDark = state.theme === "dark";

  return {
    activeTab: "study",
    html: `
      <div class="screen">
        <div class="sub-header">
          <button class="icon-btn" id="st-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
          <div class="sub-header-titles">
            <h1>Student Hub</h1>
            <p>Flashcards, auto-import PDF/PNG & grade calculator</p>
          </div>
          <button class="pill-btn brand" id="st-import-file">${Icons.get("upload", 14, 2.2)} Import File</button>
          <button class="icon-btn accent" id="st-add-card" aria-label="Add Flashcard Manually">${Icons.get("plus", 19, 2.3)}</button>
        </div>

        <!-- Illustrated Exam Countdown Strip -->
        <div class="day-hero" style="min-height:142px;padding:18px 22px;margin-bottom:16px;">
          ${Icons.heroLandscape(isDark)}
          <div class="hero-overlay"></div>
          <div class="hero-top">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                <div class="hero-date-pill" style="margin-bottom:0;">${Icons.get("gradCap", 12)} EXAM COUNTDOWN</div>
                <button type="button" class="pill-btn" id="st-edit-exam" style="padding:4px 10px;font-size:11px;background:rgba(255,255,255,0.22);border-color:rgba(255,255,255,0.34);color:inherit;">Edit</button>
              </div>
              <h2 style="font-family:var(--font-serif);font-size:34px;font-weight:400;line-height:1.05;">${study.examDaysLeft} days until ${study.examTitle}</h2>
              <p class="hero-sub">${masteredCount} of ${deck.length} ${activeSub} cards mastered</p>
            </div>
            <div class="chip-scroll" style="max-width:290px;">
              ${subjects.map(sub => `
                <button class="chip ${activeSub === sub ? "active" : ""}" data-sub="${sub}">${sub}</button>
              `).join("")}
            </div>
          </div>
        </div>

        <!-- 3D FLIP FLASHCARD DECK (Supports Manual + PDF/PNG/TXT Auto-Import!) -->
        <div class="card" style="margin-bottom:18px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div>
              <strong style="font-size:15px;">${activeSub} Flashcards</strong>
              <p style="font-size:12px;color:var(--text-secondary);">Tap to flip — or import slides/PDF to auto-generate cards</p>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <button class="pill-btn" id="st-import-inline" style="padding:5px 11px;font-size:11px;">${Icons.get("upload", 12)} PDF / PNG / TXT</button>
              <span class="ws-tag" style="margin:0;">Card ${deck.length ? cardIdx + 1 : 0} / ${deck.length}</span>
            </div>
          </div>

          ${currentCard ? `
            <div class="flashcard-stage">
              <div class="flashcard-inner ${currentCard.image ? "has-img" : ""}" id="fc-flip">
                <div class="flashcard-face flashcard-front">
                  <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;opacity:0.78;">
                    <span>QUESTION • ${currentCard.subject.toUpperCase()}</span>
                    <span>${currentCard.mastered ? "✓ Mastered" : "Reviewing"}</span>
                  </div>
                  ${currentCard.image ? `<img src="${currentCard.image}" alt="Study slide" class="fc-slide-img" />` : ""}
                  <h3>${currentCard.q}</h3>
                  <span style="font-size:11.5px;font-weight:600;opacity:0.78;">Tap card to reveal answer ↻</span>
                </div>
                <div class="flashcard-face flashcard-back">
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:700;opacity:0.85;">
                    <span>ANSWER</span>
                    <span style="display:inline-flex;gap:10px;align-items:center;">
                      <button type="button" id="fc-edit-card" style="color:inherit;opacity:0.9;font-size:11px;font-weight:700;">Edit</button>
                      <button type="button" id="fc-del-card" style="color:inherit;opacity:0.8;font-size:11px;font-weight:600;">Delete</button>
                    </span>
                  </div>
                  <h3>${currentCard.a}</h3>
                  <span style="font-size:11.5px;font-weight:600;opacity:0.85;">Did you know it? Rate below</span>
                </div>
              </div>
            </div>

            <div style="display:flex;gap:10px;justify-content:space-between;">
              <button class="btn-soft" id="fc-notyet" style="flex:1;background:var(--bg-subtle);color:var(--text-primary);">Not yet</button>
              <button class="btn-primary" id="fc-knew" style="flex:1;">${Icons.get("check", 16, 2.5)} I knew it</button>
            </div>
          ` : `
            <p style="padding:20px 0;font-size:13px;color:var(--text-secondary);">No flashcards for ${activeSub} yet. Tap Import File or + above to create cards!</p>
          `}
        </div>

        <!-- TARGET NILAI UJIAN (Indonesian Campus Grade Calculator!) -->
        <div class="section-row" style="margin-top:4px;gap:8px;flex-wrap:wrap;">
          <div>
            <h2>Target Nilai UAS</h2>
            <span style="font-size:11.5px;color:var(--text-secondary);">Tambah mata kuliah bebas & geser slider untuk cek nilai minimal UAS</span>
          </div>
          <button type="button" class="pill-btn brand" id="btn-add-grade-target" style="padding:7px 12px;font-size:11.5px;">
            ${Icons.get("plus", 13, 2.5)} Tambah Matkul
          </button>
        </div>

        <div class="wellness-row">
          ${study.grades.length ? study.grades.map((gr, idx) => {
            const toLetter = (score) => score >= 85 ? "A" : score >= 78 ? "AB" : score >= 70 ? "B" : score >= 63 ? "BC" : score >= 55 ? "C" : score >= 45 ? "D" : "E";
            const w = gr.examWeight / 100;
            const rawNeeded = Math.round((gr.target - gr.workSoFar * (1 - w)) / w);
            const displayPct = Math.max(0, Math.min(100, rawNeeded));
            const maxFinal = Math.round(gr.workSoFar * (1 - w) + 100 * w);
            const targetLetter = toLetter(gr.target);
            const maxLetter = toLetter(maxFinal);
            const r = 34;
            const circ = 2 * Math.PI * r;
            const offset = circ - (displayPct / 100) * circ;
            const diff = displayPct - gr.workSoFar;
            const accentVars = ["var(--kpi-habit-accent)", "var(--kpi-water-accent)", "var(--kpi-finance-accent)", "var(--kpi-study-accent)"];
            const accent = accentVars[idx % accentVars.length];
            const statusText = rawNeeded > 100
              ? `Meski UAS 100%, nilai akhir maks ${maxFinal}% (Grade ${maxLetter})`
              : rawNeeded <= 0
                ? `Target ${gr.target}% (Grade ${targetLetter}) sudah aman! ✨`
                : diff > 0
                  ? `Butuh minimal ${displayPct}% di UAS (+${diff}% dari nilai sekarang)`
                  : `Cukup ${displayPct}% di UAS (aman ${Math.abs(diff)}% dari nilai sekarang)`;
            return `
              <div class="card grade-card">
                <div style="display:flex;align-items:center;gap:14px;">
                  <svg width="84" height="84" viewBox="0 0 84 84" style="flex-shrink:0;">
                    <circle cx="42" cy="42" r="${r}" stroke="var(--border-strong)" stroke-width="8" fill="none" />
                    <circle cx="42" cy="42" r="${r}" stroke="${accent}" stroke-width="8" fill="none"
                      stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
                      transform="rotate(-90 42 42)" />
                    <text x="42" y="42" text-anchor="middle" font-family="Poppins, sans-serif" font-size="16" font-weight="700" fill="currentColor">${displayPct}%</text>
                    <text x="42" y="54" text-anchor="middle" font-family="Poppins, sans-serif" font-size="8.5" font-weight="600" fill="var(--text-muted)">UAS</text>
                  </svg>
                  <div style="flex:1;min-width:0;">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
                      <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;min-width:0;">
                        <strong style="font-size:15.5px;color:${accent};">${gr.subject}</strong>
                        <span class="ws-tag" style="margin:0;">Target ${targetLetter}</span>
                      </div>
                      <div style="display:flex;align-items:center;gap:5px;">
                        <button type="button" class="mini-act-btn" data-gedit="${gr.id}">Edit</button>
                        <button type="button" class="mini-act-btn danger" data-gdel="${gr.id}">Hapus</button>
                      </div>
                    </div>
                    <span style="font-size:12px;color:var(--text-secondary);line-height:1.45;display:block;margin-top:3px;">${statusText}</span>
                  </div>
                </div>

                <div class="grade-slider-row">
                  <div><span>Nilai Tugas & UTS</span><span data-gval="${gr.id}-workSoFar" style="font-variant-numeric:tabular-nums;">${gr.workSoFar}%</span></div>
                  <input type="range" min="0" max="100" value="${gr.workSoFar}" data-gid="${gr.id}" data-gfield="workSoFar" />
                </div>
                <div class="grade-slider-row">
                  <div><span>Bobot UAS</span><span data-gval="${gr.id}-examWeight" style="font-variant-numeric:tabular-nums;">${gr.examWeight}%</span></div>
                  <input type="range" min="10" max="70" value="${gr.examWeight}" data-gid="${gr.id}" data-gfield="examWeight" />
                </div>
                <div class="grade-slider-row">
                  <div><span>Target Nilai Akhir</span><span data-gval="${gr.id}-target" style="font-variant-numeric:tabular-nums;">${gr.target}% (${targetLetter})</span></div>
                  <input type="range" min="50" max="100" value="${gr.target}" data-gid="${gr.id}" data-gfield="target" />
                </div>
              </div>
            `;
          }).join("") : `
            <div class="card" style="grid-column:1/-1;text-align:center;padding:24px;">
              <p style="font-size:13px;color:var(--text-secondary);margin-bottom:10px;">Belum ada target mata kuliah. Tambahkan mata kuliah semester ini!</p>
              <button type="button" class="pill-btn brand" id="btn-add-grade-empty">${Icons.get("plus", 13)} Tambah Mata Kuliah Pertama</button>
            </div>
          `}
        </div>
      </div>
    `,
    bind(el, app) {
      el.querySelector("#st-back").addEventListener("click", () => app.navigate("home"));
      el.querySelectorAll("[data-sub]").forEach(btn => {
        btn.addEventListener("click", () => {
          Store.update(s => { s.study.activeSubject = btn.dataset.sub; });
          app.navigate("study", { cardIdx: 0 }, true);
        });
      });

      const flipCard = el.querySelector("#fc-flip");
      if (flipCard) flipCard.addEventListener("click", () => flipCard.classList.toggle("flipped"));

      el.querySelector("#st-edit-exam")?.addEventListener("click", () => {
        const cur = Store.get().study;
        app.openModal(`
          <h3 style="font-size:17px;font-weight:800;margin-bottom:12px;">Edit Exam Countdown</h3>
          <form id="ex-form">
            <div class="field-group"><label class="field-label">Nama Ujian</label><div class="field-input-wrap"><input id="ex-title" value="${(cur.examTitle || "").replace(/"/g, "&quot;")}" required /></div></div>
            <div class="field-group"><label class="field-label">Sisa Hari</label><div class="field-input-wrap"><input id="ex-days" type="number" min="0" max="365" value="${cur.examDaysLeft}" required /></div></div>
            <button type="submit" class="btn-primary">Simpan</button>
          </form>
        `, (mEl) => {
          mEl.querySelector("#ex-form").addEventListener("submit", (e) => {
            e.preventDefault();
            Store.update(s => {
              s.study.examTitle = mEl.querySelector("#ex-title").value.trim() || "Upcoming Exam";
              s.study.examDaysLeft = Math.max(0, Number(mEl.querySelector("#ex-days").value) || 0);
            });
            app.closeModal();
            app.toast("Countdown ujian diperbarui!");
            app.render(true);
          });
        });
      });

      el.querySelector("#fc-edit-card")?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!currentCard) return;
        app.openModal(`
          <h3 style="font-size:17px;font-weight:800;margin-bottom:12px;">Edit Flashcard</h3>
          <form id="fce-form">
            <div class="field-group"><label class="field-label">Pertanyaan</label><div class="field-input-wrap"><input id="fce-q" value="${(currentCard.q || "").replace(/"/g, "&quot;")}" required /></div></div>
            <div class="field-group"><label class="field-label">Jawaban</label><div class="field-input-wrap"><input id="fce-a" value="${(currentCard.a || "").replace(/"/g, "&quot;")}" required /></div></div>
            <button type="submit" class="btn-primary">Simpan Flashcard</button>
          </form>
        `, (mEl) => {
          mEl.querySelector("#fce-form").addEventListener("submit", (ev) => {
            ev.preventDefault();
            const q = mEl.querySelector("#fce-q").value.trim();
            const a = mEl.querySelector("#fce-a").value.trim();
            if (!q || !a) return;
            Store.update(s => {
              const target = s.study.flashcards.find(c => c.id === currentCard.id);
              if (target) { target.q = q; target.a = a; }
            });
            app.closeModal();
            app.toast("Flashcard diperbarui!");
            app.navigate("study", { cardIdx }, true);
          });
        });
      });

      el.querySelector("#fc-del-card")?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!currentCard) return;
        Store.update(s => { s.study.flashcards = s.study.flashcards.filter(c => c.id !== currentCard.id); });
        app.toast("Flashcard removed");
        app.navigate("study", { cardIdx: 0 }, true);
      });

      /* Smart Import File Modal v2 — Offline Smart + Optional Gemini AI + Inline Editable Preview */
      const openImportModal = () => {
        const { FlashcardImporter } = window.Notesy;
        let pendingCards = [];
        let imageMode = "both";
        let useAI = Boolean(FlashcardImporter.getApiKey());

        app.openModal(`
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
            <div>
              <h3 style="font-size:18px;font-weight:700;line-height:1.2;">Import Flashcards</h3>
              <p style="font-size:12px;color:var(--text-secondary);">Buat kartu ${activeSub} dari PDF, PNG/JPG, TXT, MD, atau CSV</p>
            </div>
            <button type="button" class="icon-btn" id="imp-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
          </div>

          <div class="field-group" style="margin-bottom:11px;">
            <label class="field-label">Mode Generator</label>
            <div class="modal-pill-grid" id="imp-engine-modes">
              <button type="button" class="modal-pick-pill ${!useAI ? "active" : ""}" data-engine="offline">Smart Parser (Gratis)</button>
              <button type="button" class="modal-pick-pill ${useAI ? "active" : ""}" data-engine="ai">✨ AI Gemini (Paling Rapi)</button>
            </div>
          </div>

          <div id="imp-ai-key-wrap" class="field-group" style="display:${useAI ? "block" : "none"};margin-bottom:11px;">
            <label class="field-label" for="imp-api-key">Gemini API Key (tersimpan lokal di browsermu)</label>
            <div class="field-input-wrap" style="height:40px;">
              <input id="imp-api-key" type="password" value="${FlashcardImporter.getApiKey()}" placeholder="Tempel AIza... dari aistudio.google.com" style="font-size:12px;" />
            </div>
            <span style="font-size:10.5px;color:var(--text-muted);display:block;margin-top:4px;">Mode AI langsung membaca gambar & PDF untuk menghasilkan soal ujian yang sangat rapi.</span>
          </div>

          <div class="field-group" style="margin-bottom:11px;">
            <label class="field-label">Untuk File Gambar (PNG / JPG)</label>
            <div class="modal-time-row" id="imp-img-modes">
              <button type="button" class="modal-time-pill active" data-imode="both">Teks + Slide</button>
              <button type="button" class="modal-time-pill" data-imode="ocr">Teks Saja</button>
              <button type="button" class="modal-time-pill" data-imode="visual">Visual Card</button>
            </div>
          </div>

          <label class="import-dropzone" id="imp-dropzone" for="imp-file-input">
            <span class="import-drop-icon">${Icons.get("upload", 22)}</span>
            <strong>Tarik file ke sini atau klik untuk memilih</strong>
            <span>Mendukung .pdf, .png, .jpg, .webp, .txt, .md, .csv</span>
            <input id="imp-file-input" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md,.csv,.tsv,image/*,application/pdf,text/plain" style="display:none;" />
          </label>

          <div id="imp-progress-wrap" style="display:none;margin-top:12px;">
            <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600;margin-bottom:5px;">
              <span id="imp-status-text">Memproses file...</span>
              <span id="imp-pct-text" style="font-variant-numeric:tabular-nums;">0%</span>
            </div>
            <div class="bar-track" style="height:8px;"><div id="imp-bar-fill" class="bar-fill" style="width:0%;background:var(--grad-brand);"></div></div>
          </div>

          <div id="imp-error" style="display:none;margin-top:10px;padding:10px 12px;border-radius:12px;background:var(--rose-100);color:var(--rose-600);font-size:12px;font-weight:600;"></div>

          <div id="imp-preview-wrap" style="display:none;margin-top:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <strong id="imp-preview-title" style="font-size:13.5px;">Hasil Flashcards</strong>
              <span style="font-size:11px;color:var(--text-secondary);">Bisa langsung diedit sebelum disimpan</span>
            </div>
            <div id="imp-preview-list" class="imp-preview-list"></div>
            <button type="button" class="btn-primary" id="imp-confirm-btn" style="margin-top:12px;">Add to ${activeSub}</button>
          </div>
        `, (mEl) => {
          const dropzone = mEl.querySelector("#imp-dropzone");
          const fileInput = mEl.querySelector("#imp-file-input");
          const progWrap = mEl.querySelector("#imp-progress-wrap");
          const statusTxt = mEl.querySelector("#imp-status-text");
          const pctTxt = mEl.querySelector("#imp-pct-text");
          const barFill = mEl.querySelector("#imp-bar-fill");
          const errBox = mEl.querySelector("#imp-error");
          const prevWrap = mEl.querySelector("#imp-preview-wrap");
          const prevList = mEl.querySelector("#imp-preview-list");
          const prevTitle = mEl.querySelector("#imp-preview-title");
          const confirmBtn = mEl.querySelector("#imp-confirm-btn");
          const aiKeyWrap = mEl.querySelector("#imp-ai-key-wrap");
          const apiKeyInput = mEl.querySelector("#imp-api-key");

          mEl.querySelector("#imp-close")?.addEventListener("click", () => app.closeModal());

          mEl.querySelectorAll("[data-engine]").forEach(btn => {
            btn.addEventListener("click", () => {
              mEl.querySelectorAll("[data-engine]").forEach(b => b.classList.remove("active"));
              btn.classList.add("active");
              useAI = btn.dataset.engine === "ai";
              aiKeyWrap.style.display = useAI ? "block" : "none";
            });
          });

          apiKeyInput?.addEventListener("change", () => FlashcardImporter.setApiKey(apiKeyInput.value));

          mEl.querySelectorAll("[data-imode]").forEach(btn => {
            btn.addEventListener("click", () => {
              mEl.querySelectorAll("[data-imode]").forEach(b => b.classList.remove("active"));
              btn.classList.add("active");
              imageMode = btn.dataset.imode;
            });
          });

          function escAttr(str) {
            return String(str || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
          }

          function updateConfirmLabel() {
            const selectedCount = pendingCards.filter(c => c.selected).length;
            prevTitle.textContent = `Hasil ${pendingCards.length} Flashcard`;
            confirmBtn.textContent = `Simpan ${selectedCount} Kartu ke ${activeSub}`;
            confirmBtn.disabled = selectedCount === 0;
          }

          function renderPreview() {
            updateConfirmLabel();
            prevList.innerHTML = pendingCards.map((c, i) => `
              <div class="imp-card-item ${c.selected ? "selected" : ""}">
                <button type="button" class="check-box ${c.selected ? "checked" : ""}" data-ptoggle="${i}" style="margin-top:3px;">${Icons.get("check", 12, 2.8)}</button>
                <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:5px;">
                  <textarea class="imp-edit-q" data-pq="${i}" rows="2" placeholder="Pertanyaan...">${escAttr(c.q)}</textarea>
                  <textarea class="imp-edit-a" data-pa="${i}" rows="2" placeholder="Jawaban...">${escAttr(c.a)}</textarea>
                  ${c.image ? `<span class="ws-tag" style="margin:0;align-self:flex-start;">🖼 Slide image terlampir</span>` : ""}
                </div>
              </div>
            `).join("");

            prevList.querySelectorAll("[data-ptoggle]").forEach(btn => {
              btn.addEventListener("click", () => {
                const idx = Number(btn.dataset.ptoggle);
                if (pendingCards[idx]) pendingCards[idx].selected = !pendingCards[idx].selected;
                renderPreview();
              });
            });
            prevList.querySelectorAll("[data-pq]").forEach(inp => {
              inp.addEventListener("input", () => {
                const idx = Number(inp.dataset.pq);
                if (pendingCards[idx]) pendingCards[idx].q = inp.value;
              });
            });
            prevList.querySelectorAll("[data-pa]").forEach(ta => {
              ta.addEventListener("input", () => {
                const idx = Number(ta.dataset.pa);
                if (pendingCards[idx]) pendingCards[idx].a = ta.value;
              });
            });
          }

          async function processSelectedFile(file) {
            if (!file) return;
            errBox.style.display = "none";
            prevWrap.style.display = "none";
            progWrap.style.display = "block";
            statusTxt.textContent = `Membaca ${file.name}...`;
            pctTxt.textContent = "5%";
            barFill.style.width = "5%";

            const keyVal = apiKeyInput ? apiKeyInput.value.trim() : "";
            if (useAI && keyVal) FlashcardImporter.setApiKey(keyVal);

            try {
              const res = await FlashcardImporter.importFile(
                file,
                { imageMode, useAI, apiKey: keyVal, subject: activeSub },
                (pct, label) => {
                  pctTxt.textContent = `${pct}%`;
                  barFill.style.width = `${pct}%`;
                  if (label) statusTxt.textContent = label;
                }
              );
              pendingCards = (res.cards || []).map(c => Object.assign({ selected: true }, c));
              progWrap.style.display = "none";
              prevWrap.style.display = "block";
              renderPreview();
            } catch (err) {
              progWrap.style.display = "none";
              errBox.style.display = "block";
              errBox.textContent = err?.message || "Gagal membaca file ini.";
            }
          }

          fileInput.addEventListener("change", () => {
            if (fileInput.files?.[0]) processSelectedFile(fileInput.files[0]);
          });
          dropzone.addEventListener("dragover", (e) => {
            e.preventDefault();
            dropzone.classList.add("dragover");
          });
          dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
          dropzone.addEventListener("drop", (e) => {
            e.preventDefault();
            dropzone.classList.remove("dragover");
            if (e.dataTransfer?.files?.[0]) processSelectedFile(e.dataTransfer.files[0]);
          });

          confirmBtn.addEventListener("click", () => {
            const chosen = pendingCards.filter(c => c.selected && c.q.trim() && c.a.trim());
            if (!chosen.length) return;
            const startIdx = deck.length;
            Store.update(s => {
              chosen.forEach((c, i) => {
                s.study.flashcards.push({
                  id: "fc" + Date.now() + "_" + i,
                  subject: activeSub,
                  q: c.q.trim(),
                  a: c.a.trim(),
                  image: c.image || null,
                  mastered: false
                });
              });
            });
            app.closeModal();
            app.toast(`✨ ${chosen.length} flashcards ditambahkan ke ${activeSub}!`);
            app.navigate("study", { cardIdx: startIdx }, true);
          });
        });
      };

      el.querySelector("#st-import-file")?.addEventListener("click", openImportModal);
      el.querySelector("#st-import-inline")?.addEventListener("click", openImportModal);

      const advance = (mastered) => {
        if (!currentCard) return;
        Store.update(s => {
          const fc = s.study.flashcards.find(c => c.id === currentCard.id);
          if (fc) fc.mastered = mastered;
        });
        const nextIdx = deck.length > 1 ? (cardIdx + 1) % deck.length : 0;
        app.toast(mastered ? "✨ Marked as mastered!" : "Saved for another review");
        app.navigate("study", { cardIdx: nextIdx }, true);
      };
      el.querySelector("#fc-knew")?.addEventListener("click", () => advance(true));
      el.querySelector("#fc-notyet")?.addEventListener("click", () => advance(false));

      const openGradeModal = (existing = null) => {
        app.openModal(`
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
            <div>
              <h3 style="font-size:17px;font-weight:800;">${existing ? "Edit Target Mata Kuliah" : "Tambah Target Nilai UAS"}</h3>
              <span style="font-size:11.5px;color:var(--text-secondary);">Hitung nilai minimal UAS sesuai bobot kampusmu</span>
            </div>
            <button type="button" class="icon-btn" id="gr-m-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
          </div>
          <form id="gr-m-form">
            <div class="field-group">
              <label class="field-label">Nama Mata Kuliah</label>
              <div class="field-input-wrap"><input id="gr-m-sub" value="${existing ? existing.subject.replace(/"/g, "&quot;") : ""}" placeholder="Contoh: Kalkulus, Basis Data, Akuntansi..." required /></div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
              <div class="field-group">
                <label class="field-label">Tugas & UTS (%)</label>
                <div class="field-input-wrap"><input id="gr-m-work" type="number" min="0" max="100" value="${existing ? existing.workSoFar : 80}" required /></div>
              </div>
              <div class="field-group">
                <label class="field-label">Bobot UAS (%)</label>
                <div class="field-input-wrap"><input id="gr-m-weight" type="number" min="10" max="70" value="${existing ? existing.examWeight : 40}" required /></div>
              </div>
              <div class="field-group">
                <label class="field-label">Target Akhir (%)</label>
                <div class="field-input-wrap"><input id="gr-m-target" type="number" min="50" max="100" value="${existing ? existing.target : 85}" required /></div>
              </div>
            </div>
            <button type="submit" class="btn-primary">${existing ? "Simpan Perubahan" : "Tambah Target Matkul"}</button>
          </form>
        `, (mEl) => {
          mEl.querySelector("#gr-m-close")?.addEventListener("click", () => app.closeModal());
          mEl.querySelector("#gr-m-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const subject = mEl.querySelector("#gr-m-sub").value.trim();
            const workSoFar = Math.max(0, Math.min(100, Number(mEl.querySelector("#gr-m-work").value || 80)));
            const examWeight = Math.max(10, Math.min(70, Number(mEl.querySelector("#gr-m-weight").value || 40)));
            const target = Math.max(50, Math.min(100, Number(mEl.querySelector("#gr-m-target").value || 85)));
            if (!subject) return;
            const palette = ["#e11d62", "#6366f1", "#10b981", "#f59e0b", "#8b5cf6"];
            Store.update(s => {
              if (existing) {
                const g = s.study.grades.find(x => x.id === existing.id);
                if (g) { g.subject = subject; g.workSoFar = workSoFar; g.examWeight = examWeight; g.target = target; }
              } else {
                s.study.grades.push({
                  id: "gr" + Date.now(),
                  subject,
                  color: palette[s.study.grades.length % palette.length],
                  workSoFar,
                  examWeight,
                  target
                });
              }
            });
            app.closeModal();
            app.toast(existing ? `✅ Target "${subject}" diperbarui!` : `🎯 Target "${subject}" ditambahkan!`);
            app.render(true);
          });
        });
      };

      el.querySelector("#btn-add-grade-target")?.addEventListener("click", () => openGradeModal(null));
      el.querySelector("#btn-add-grade-empty")?.addEventListener("click", () => openGradeModal(null));
      el.querySelectorAll("[data-gedit]").forEach(btn => {
        btn.addEventListener("click", () => {
          const gr = Store.get().study.grades.find(x => x.id === btn.dataset.gedit);
          if (gr) openGradeModal(gr);
        });
      });
      el.querySelectorAll("[data-gdel]").forEach(btn => {
        btn.addEventListener("click", () => {
          Store.update(s => {
            s.study.grades = s.study.grades.filter(x => x.id !== btn.dataset.gdel);
          });
          app.toast("Target mata kuliah dihapus");
          app.render(true);
        });
      });

      el.querySelectorAll("[data-gid]").forEach(sl => {
        sl.addEventListener("input", () => {
          const valEl = el.querySelector(`[data-gval="${sl.dataset.gid}-${sl.dataset.gfield}"]`);
          if (valEl) valEl.textContent = `${sl.value}%`;
        });
        sl.addEventListener("change", () => {
          const id = sl.dataset.gid;
          const field = sl.dataset.gfield;
          const val = Number(sl.value);
          Store.update(s => {
            const g = s.study.grades.find(x => x.id === id);
            if (g) g[field] = val;
          });
          app.render(true);
        });
      });

      el.querySelector("#st-add-card").addEventListener("click", () => {
        app.openModal(`
          <h3 style="font-size:17px;font-weight:800;margin-bottom:12px;">New ${activeSub} Flashcard</h3>
          <form id="fc-form">
            <div class="field-group">
              <label class="field-label">Question</label>
              <div class="field-input-wrap"><input id="fc-q" placeholder="e.g. Integral of cos(x)?" required /></div>
            </div>
            <div class="field-group">
              <label class="field-label">Answer</label>
              <div class="field-input-wrap"><input id="fc-a" placeholder="e.g. sin(x) + C" required /></div>
            </div>
            <button type="submit" class="btn-primary">Add to Deck</button>
          </form>
        `, (mEl) => {
          mEl.querySelector("#fc-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const q = mEl.querySelector("#fc-q").value.trim();
            const a = mEl.querySelector("#fc-a").value.trim();
            if (!q || !a) return;
            Store.update(s => {
              s.study.flashcards.push({ id: "fc" + Date.now(), subject: activeSub, q, a, mastered: false });
            });
            app.closeModal();
            app.toast("Flashcard added!");
            app.navigate("study", { cardIdx: deck.length }, true);
          });
        });
      });
    }
  };
};

/* Built-in Web Motion Pedometer (Counts steps automatically using phone accelerometer while active) */
window.Notesy.StepsTracker = window.Notesy.StepsTracker || (() => {
  let active = false;
  let sensorDetected = false;
  let sensorMsg = "";
  let gx = 0, gy = 0, gz = 0;
  let hasGravity = false;
  let aboveThreshold = false;
  let lastStepMs = 0;
  let pendingSteps = 0;
  let flushTimer = null;
  let probeTimer = null;

  function updateStepsDOM() {
    const Store = window.Notesy.Store;
    if (!Store) return;
    const w = Store.get().workout || {};
    const steps = Number(w.steps || 0) + pendingSteps;
    const goal = Math.max(500, Number(w.stepsGoal || 7500));
    const pct = Math.min(100, Math.round((steps / goal) * 100));
    const sr = 36, scirc = 2 * Math.PI * sr, soff = scirc - (pct / 100) * scirc;
    const km = (steps * 0.00072).toFixed(2);
    const kcal = Math.round(steps * 0.04);

    document.querySelectorAll("[data-steps-count]").forEach(el => { el.textContent = steps.toLocaleString(); });
    document.querySelectorAll("[data-steps-pct]").forEach(el => { el.textContent = `${pct}% of goal`; });
    document.querySelectorAll("[data-steps-ring]").forEach(el => { el.setAttribute("stroke-dashoffset", soff.toFixed(1)); });
    document.querySelectorAll("[data-steps-km]").forEach(el => { el.textContent = `${km} km`; });
    document.querySelectorAll("[data-steps-kcal]").forEach(el => { el.textContent = `${kcal} kcal`; });
    document.querySelectorAll("[data-steps-status]").forEach(el => {
      if (active && sensorDetected) {
        el.innerHTML = `<span class="steps-live-dot"></span>Sensor gerak aktif • menghitung otomatis`;
      } else if (active) {
        el.innerHTML = sensorMsg || `<span class="steps-live-dot"></span>Menunggu sensor gerak HP...`;
      } else {
        el.textContent = sensorMsg || `Auto-reset tiap hari • Aktifkan sensor saat jalan`;
      }
    });
  }

  function flushToStore() {
    if (!pendingSteps) return;
    const add = pendingSteps;
    pendingSteps = 0;
    const Store = window.Notesy.Store;
    if (!Store) return;
    const todayISO = Store.getTodayISO();
    Store.update(s => {
      if (!s.workout) return;
      s.workout.stepsDate = todayISO;
      s.workout.steps = Math.min(99999, Number(s.workout.steps || 0) + add);
      if (!s.workout.stepsLog || typeof s.workout.stepsLog !== "object") s.workout.stepsLog = {};
      s.workout.stepsLog[todayISO] = s.workout.steps;
    });
  }

  function onMotion(e) {
    const accNoG = e.acceleration;
    const accG = e.accelerationIncludingGravity;
    let ax = 0, ay = 0, az = 0;
    if (accNoG && (accNoG.x !== null || accNoG.y !== null || accNoG.z !== null)) {
      ax = Number(accNoG.x || 0);
      ay = Number(accNoG.y || 0);
      az = Number(accNoG.z || 0);
    } else if (accG && (accG.x !== null || accG.y !== null || accG.z !== null)) {
      const rx = Number(accG.x || 0), ry = Number(accG.y || 0), rz = Number(accG.z || 0);
      if (!hasGravity) { gx = rx; gy = ry; gz = rz; hasGravity = true; }
      const alpha = 0.85;
      gx = alpha * gx + (1 - alpha) * rx;
      gy = alpha * gy + (1 - alpha) * ry;
      gz = alpha * gz + (1 - alpha) * rz;
      ax = rx - gx;
      ay = ry - gy;
      az = rz - gz;
    } else {
      return;
    }

    if (!sensorDetected) {
      sensorDetected = true;
      sensorMsg = "";
      updateStepsDOM();
    }

    const mag = Math.hypot(ax, ay, az);
    const now = Date.now();
    // Human walking impulse peak (~1.45 m/s^2) with 330ms debounce (~3 steps/sec max)
    if (mag > 1.45 && !aboveThreshold && now - lastStepMs >= 330) {
      aboveThreshold = true;
      lastStepMs = now;
      pendingSteps += 1;
      updateStepsDOM();
      if (!flushTimer) {
        flushTimer = setTimeout(() => {
          flushTimer = null;
          flushToStore();
        }, 2500);
      }
    } else if (mag < 0.65) {
      aboveThreshold = false;
    }
  }

  async function start(app) {
    if (active) return true;
    if (typeof window === "undefined" || !("DeviceMotionEvent" in window)) {
      sensorMsg = "Browser/perangkat ini tidak mendukung sensor gerak — gunakan Sinkron Apple Health.";
      updateStepsDOM();
      if (app) app.toast("Perangkat ini tidak punya sensor gerak. Pakai Sinkron/Edit manual ya!");
      return false;
    }
    try {
      if (typeof DeviceMotionEvent.requestPermission === "function") {
        const perm = await DeviceMotionEvent.requestPermission();
        if (perm !== "granted") {
          sensorMsg = "Izin Motion & Orientation ditolak. Aktifkan di Settings Safari/Browser.";
          updateStepsDOM();
          if (app) app.toast("Izin sensor gerak ditolak oleh iOS/browser.");
          return false;
        }
      }
    } catch (_) {
      sensorMsg = "Gagal meminta izin sensor gerak — pastikan dibuka lewat HTTPS.";
      updateStepsDOM();
      if (app) app.toast("Izin sensor gerak perlu dibuka lewat HTTPS.");
      return false;
    }

    active = true;
    sensorDetected = false;
    hasGravity = false;
    sensorMsg = "";
    window.addEventListener("devicemotion", onMotion, true);
    window.Notesy.Store?.update(s => { if (s.workout) s.workout.autoSteps = true; }, { skipCloudPush: true });
    updateStepsDOM();

    clearTimeout(probeTimer);
    probeTimer = setTimeout(() => {
      if (active && !sensorDetected) {
        sensorMsg = "Sensor tidak terdeteksi (laptop/PC) — gunakan tombol Sinkron Apple Health / Edit.";
        updateStepsDOM();
      }
    }, 2000);

    if (app) app.toast("👟 Auto Step Counter aktif! Bawa HP sambil jalan.");
    return true;
  }

  function stop(app) {
    if (!active) return;
    active = false;
    clearTimeout(probeTimer);
    if (flushTimer) { clearTimeout(flushTimer); flushTimer = null; }
    flushToStore();
    window.removeEventListener("devicemotion", onMotion, true);
    window.Notesy.Store?.update(s => { if (s.workout) s.workout.autoSteps = false; }, { skipCloudPush: true });
    sensorMsg = "";
    updateStepsDOM();
    if (app) app.toast("Auto Step Counter dijeda.");
  }

  return {
    isActive: () => active,
    hasSensor: () => sensorDetected,
    getMessage: () => sensorMsg,
    start,
    stop,
    updateDOM: updateStepsDOM
  };
})();

/* 3. HABITS & WELLNESS (Auto Pedometer Steps + Move My Body + Days Without + Habit Tracker) */
window.Notesy.Screens.habits = () => {
  const { Icons, Store, StepsTracker } = window.Notesy;
  const state = Store.get();
  const stats = Store.getHabitStats();
  const dayLetters = ["M", "T", "W", "T", "F", "S", "Today"];
  const steps = Number(state.workout.steps || 0);
  const stepsGoal = Math.max(500, Number(state.workout.stepsGoal || 7500));
  const stepsPct = Math.min(100, Math.round((steps / stepsGoal) * 100));
  const sr = 36, scirc = 2 * Math.PI * sr, soff = scirc - (stepsPct / 100) * scirc;
  const stepsKm = (steps * 0.00072).toFixed(2);
  const stepsKcal = Math.round(steps * 0.04);
  const sensorOn = Boolean(StepsTracker && StepsTracker.isActive());

  return {
    activeTab: "habits",
    html: `
      <div class="screen">
        <div class="sub-header">
          <button class="icon-btn" id="hab-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
          <div class="sub-header-titles">
            <h1>Habits & Wellness</h1>
            <p>${stats.doneToday} of ${stats.total} completed today (${stats.pct}%)</p>
          </div>
          <button class="icon-btn accent" id="hab-add" aria-label="Add Habit">${Icons.get("plus", 19, 2.3)}</button>
        </div>

        <!-- Auto Pedometer Steps Ring + Tactile Workout Slide-to-Complete -->
        <div class="wellness-row">
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <strong style="font-size:15px;">👟 Steps Hari Ini</strong>
              <span class="ws-tag" style="margin:0;" data-steps-pct>${stepsPct}% of goal</span>
            </div>
            <div style="display:flex;align-items:center;gap:16px;margin-top:12px;">
              <svg width="88" height="88" viewBox="0 0 86 86" style="flex-shrink:0;">
                <circle cx="43" cy="43" r="${sr}" stroke="var(--bg-subtle)" stroke-width="8" fill="none" />
                <circle data-steps-ring cx="43" cy="43" r="${sr}" stroke="var(--rose-500)" stroke-width="8" fill="none"
                  stroke-linecap="round" stroke-dasharray="${scirc.toFixed(1)}" stroke-dashoffset="${soff.toFixed(1)}"
                  transform="rotate(-90 43 43)" style="transition:stroke-dashoffset 0.25s ease;" />
                <text data-steps-count x="43" y="42" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700" fill="currentColor">${steps.toLocaleString()}</text>
                <text x="43" y="54" text-anchor="middle" font-size="8.5" fill="var(--text-muted)">of ${stepsGoal.toLocaleString()}</text>
              </svg>
              <div style="display:flex;flex-direction:column;gap:8px;flex:1;min-width:0;">
                <button type="button" class="pill-btn ${sensorOn ? "brand" : "brand"}" id="btn-toggle-auto-steps" style="${sensorOn ? "background:linear-gradient(135deg,#2E9E68,#1E7A4E);" : ""}">
                  ${sensorOn ? "⏸ Auto Sensor: AKTIF" : "▶ Aktifkan Auto Sensor"}
                </button>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="pill-btn" id="btn-sync-steps" style="flex:1;font-size:11.5px;">✏️ Sinkron Health</button>
                  <button type="button" class="pill-btn" id="btn-add-steps" style="font-size:11.5px;" title="Tambah cepat 500 langkah">+500</button>
                </div>
              </div>
            </div>
            <div class="steps-meta-row">
              <span>📍 <strong data-steps-km>${stepsKm} km</strong></span>
              <span>🔥 <strong data-steps-kcal>${stepsKcal} kcal</strong></span>
              <span data-steps-status>${sensorOn ? `<span class="steps-live-dot"></span>Sensor gerak aktif • menghitung otomatis` : `Auto-reset tiap hari • Aktifkan sensor saat jalan`}</span>
            </div>
            <div class="steps-hint-note">
              💡 <strong>Info iPhone / Web:</strong> Sensor gerak otomatis menghitung langkah saat Notesy terbuka. Karena browser/PWA tidak diberi akses langsung ke data Apple Health saat layar terkunci, kamu bisa samakan angka total dari aplikasi <em>Health</em> iPhone lewat tombol <strong>Sinkron Health</strong>.
            </div>
          </div>

          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:15px;">Move my body</strong>
              <span style="display:inline-flex;align-items:center;gap:6px;">
                <span style="font-size:11.5px;color:var(--text-muted);">${state.workout.minutes} mins</span>
                <button type="button" class="mini-act-btn" id="btn-edit-workout">Edit</button>
              </span>
            </div>
            <p style="font-size:13px;font-weight:700;margin-top:8px;">${state.workout.name}</p>
            <div class="slide-track ${state.workout.done ? "done" : ""}" id="workout-slide" role="button" tabindex="0">
              <div class="slide-fill"></div>
              <div class="slide-thumb">${Icons.get(state.workout.done ? "check" : "arrowRight", 18, 2.4)}</div>
              <span class="slide-label">${state.workout.done ? "Workout completed! ✨" : "Tap or slide to complete"}</span>
            </div>
          </div>
        </div>

        <!-- Days Without Counters (Contoh 1 Habit Library!) -->
        <div class="section-row" style="margin-top:4px;">
          <h2>Days without</h2>
          <button type="button" class="pill-btn" id="btn-add-dw" style="padding:5px 11px;font-size:11.5px;">+ Tambah Counter</button>
        </div>
        <div class="wellness-row">
          ${state.daysWithout.map(dw => `
            <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 16px;">
              <div style="flex:1;min-width:0;">
                <strong style="font-size:14px;display:block;">${dw.title}</strong>
                <span style="font-size:11.5px;color:var(--text-secondary);">Next medal at ${dw.nextMedal} days</span>
              </div>
              <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
                <button class="pill-btn dw-pill-btn" data-dw-inc="${dw.id}">Day ${dw.days} +</button>
                <button type="button" class="mini-act-btn" data-dw-edit="${dw.id}">Edit</button>
                <button type="button" class="mini-act-btn danger" data-dw-del="${dw.id}">×</button>
              </div>
            </div>
          `).join("")}
        </div>

        <!-- Your Medals (Video 1 Habit Tracker Achievement Badges!) -->
        <div class="section-row" style="margin-top:4px;">
          <h2>Your Medals</h2>
          <span class="section-link">Auto-unlocked from streaks</span>
        </div>
        <div class="medal-grid" style="margin-bottom:14px;">
          ${(() => {
            const maxStreak = Math.max(...state.habits.map(h => h.streak || 0), 0);
            const medals = [
              { title: "First Spark", desc: "Start a habit", icon: "✨", unlocked: state.habits.length > 0 },
              { title: "Three in a Row", desc: "3-day streak", icon: "🌷", unlocked: maxStreak >= 3 },
              { title: "One Week", desc: "7-day streak", icon: "🔥", unlocked: maxStreak >= 7 },
              { title: "Hydration Star", desc: "Water goal", icon: "💧", unlocked: state.water.glasses >= state.water.goal },
              { title: "Habit Hero", desc: "14-day streak", icon: "🏅", unlocked: maxStreak >= 14 },
              { title: "Focus Master", desc: "2+ sprints", icon: "🎯", unlocked: state.pomodoro.sessionsDone >= 2 }
            ];
            return medals.map(m => `
              <div class="medal-card ${m.unlocked ? "unlocked" : ""}">
                <span class="medal-icon">${m.icon}</span>
                <strong>${m.title}</strong>
                <span>${m.desc}</span>
              </div>
            `).join("");
          })()}
        </div>

        <!-- Daily Progress Bar -->
        <div class="card" style="margin-bottom:14px;padding:14px 16px;">
          <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:700;margin-bottom:6px;">
            <span>Daily Habit Completion</span>
            <span style="color:var(--rose-500);font-family:var(--font-mono);">${stats.pct}%</span>
          </div>
          <div class="bar-track" style="height:9px;">
            <div class="bar-fill" style="width:${stats.pct}%;background:var(--rose-500);"></div>
          </div>
        </div>

        ${state.habits.map(h => {
          const isToday = h.days[6] === 1;
          return `
            <div class="habit-card">
              <div class="habit-top" data-toggle-today="${h.id}">
                <span class="check-box ${isToday ? "checked" : ""}">${Icons.get("check", 13, 2.8)}</span>
                <div class="habit-meta">
                  <h4>${h.name}</h4>
                  <span>🔥 ${h.streak} day streak</span>
                </div>
                <span style="font-size:11.5px;font-weight:600;color:${isToday ? "var(--kpi-finance-accent)" : "var(--text-muted)"};">
                  ${isToday ? "Done" : "Tap"}
                </span>
                <span style="display:inline-flex;gap:4px;flex-shrink:0;">
                  <button type="button" class="mini-act-btn" data-hab-edit="${h.id}">Edit</button>
                  <button type="button" class="mini-act-btn danger" data-hab-del="${h.id}">×</button>
                </span>
              </div>
              <div class="habit-dots">
                ${h.days.map((val, idx) => `
                  <button class="h-day-dot ${val ? "done" : ""}" data-hid="${h.id}" data-didx="${idx}">
                    ${dayLetters[idx]}
                  </button>
                `).join("")}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `,
    bind(el, app) {
      el.querySelector("#hab-back").addEventListener("click", () => app.navigate("home"));

      el.querySelector("#btn-toggle-auto-steps")?.addEventListener("click", async () => {
        if (StepsTracker.isActive()) {
          StepsTracker.stop(app);
        } else {
          await StepsTracker.start(app);
        }
        app.render(true);
      });

      el.querySelector("#btn-add-steps")?.addEventListener("click", () => {
        const todayISO = Store.getTodayISO();
        Store.update(s => {
          s.workout.stepsDate = todayISO;
          s.workout.steps = Math.min(99999, Number(s.workout.steps || 0) + 500);
          if (!s.workout.stepsLog || typeof s.workout.stepsLog !== "object") s.workout.stepsLog = {};
          s.workout.stepsLog[todayISO] = s.workout.steps;
        });
        app.toast("👟 +500 langkah ditambahkan!");
        app.render(true);
      });

      el.querySelector("#btn-sync-steps")?.addEventListener("click", () => {
        const w = Store.get().workout || {};
        app.openModal(`
          <h3 style="font-size:17px;font-weight:800;margin-bottom:4px;">👟 Sinkron Steps / Apple Health</h3>
          <p style="font-size:12px;color:var(--text-secondary);margin-bottom:14px;">Samakan total langkah hari ini dengan angka dari aplikasi <strong>Apple Health</strong> di iPhone, atau atur target harianmu.</p>
          <form id="steps-sync-form">
            <div class="field-group">
              <label class="field-label">Total Langkah Hari Ini</label>
              <div class="field-input-wrap"><input id="st-sync-val" type="number" min="0" max="99999" step="1" value="${Number(w.steps || 0)}" required /></div>
            </div>
            <div class="field-group">
              <label class="field-label">Target Langkah Harian</label>
              <div class="field-input-wrap"><input id="st-sync-goal" type="number" min="500" max="50000" step="500" value="${Number(w.stepsGoal || 7500)}" required /></div>
            </div>
            <div style="display:flex;gap:8px;margin-top:4px;">
              <button type="submit" class="btn-primary" style="flex:1;">Simpan Langkah</button>
              <button type="button" class="pill-btn" id="st-sync-zero" style="padding:10px 14px;">Reset 0</button>
            </div>
          </form>
        `, (mEl) => {
          mEl.querySelector("#st-sync-zero")?.addEventListener("click", () => {
            const inp = mEl.querySelector("#st-sync-val");
            if (inp) inp.value = "0";
          });
          mEl.querySelector("#steps-sync-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const val = Math.max(0, Math.min(99999, Math.round(Number(mEl.querySelector("#st-sync-val").value) || 0)));
            const goal = Math.max(500, Math.min(50000, Math.round(Number(mEl.querySelector("#st-sync-goal").value) || 7500)));
            const todayISO = Store.getTodayISO();
            Store.update(s => {
              s.workout.stepsDate = todayISO;
              s.workout.steps = val;
              s.workout.stepsGoal = goal;
              if (!s.workout.stepsLog || typeof s.workout.stepsLog !== "object") s.workout.stepsLog = {};
              s.workout.stepsLog[todayISO] = val;
            });
            app.closeModal();
            app.toast(`👟 Steps hari ini diperbarui: ${val.toLocaleString()} langkah!`);
            app.render(true);
          });
        });
      });
      el.querySelector("#workout-slide").addEventListener("click", () => {
        Store.update(s => {
          s.workout.done = !s.workout.done;
          const ex = s.habits.find(h => h.id === "h2");
          if (ex) ex.days[6] = s.workout.done ? 1 : 0;
        });
        app.toast(Store.get().workout.done ? "🔥 Workout completed!" : "Workout reset");
        app.render(true);
      });

      el.querySelector("#btn-edit-workout")?.addEventListener("click", () => {
        const w = Store.get().workout;
        app.openModal(`
          <h3 style="font-size:17px;font-weight:800;margin-bottom:12px;">Edit Workout & Target Langkah</h3>
          <form id="wk-edit-form">
            <div class="field-group"><label class="field-label">Nama Olahraga</label><div class="field-input-wrap"><input id="wke-name" value="${(w.name || "").replace(/"/g, "&quot;")}" required /></div></div>
            <div class="field-group"><label class="field-label">Durasi (menit)</label><div class="field-input-wrap"><input id="wke-min" type="number" min="5" max="180" value="${w.minutes || 30}" required /></div></div>
            <div class="field-group"><label class="field-label">Target Langkah Harian</label><div class="field-input-wrap"><input id="wke-steps" type="number" min="1000" max="30000" step="500" value="${w.stepsGoal || 7500}" required /></div></div>
            <button type="submit" class="btn-primary">Simpan</button>
          </form>
        `, (mEl) => {
          mEl.querySelector("#wk-edit-form").addEventListener("submit", (e) => {
            e.preventDefault();
            Store.update(s => {
              s.workout.name = mEl.querySelector("#wke-name").value.trim() || "Daily Movement";
              s.workout.minutes = Number(mEl.querySelector("#wke-min").value) || 30;
              s.workout.stepsGoal = Number(mEl.querySelector("#wke-steps").value) || 7500;
            });
            app.closeModal();
            app.toast("Workout diperbarui!");
            app.render(true);
          });
        });
      });
      el.querySelector("#btn-add-dw")?.addEventListener("click", () => {
        app.openModal(`
          <h3 style="font-size:17px;font-weight:800;margin-bottom:12px;">Tambah Counter "Days Without"</h3>
          <form id="dw-add-form">
            <div class="field-group"><label class="field-label">Nama Tantangan</label><div class="field-input-wrap"><input id="dwa-title" placeholder="e.g. No caffeine after 3pm" required /></div></div>
            <div class="field-group"><label class="field-label">Hari Saat Ini</label><div class="field-input-wrap"><input id="dwa-days" type="number" min="0" value="0" required /></div></div>
            <button type="submit" class="btn-primary">Tambah</button>
          </form>
        `, (mEl) => {
          mEl.querySelector("#dw-add-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const title = mEl.querySelector("#dwa-title").value.trim();
            const days = Math.max(0, Number(mEl.querySelector("#dwa-days").value) || 0);
            if (!title) return;
            Store.update(s => { s.daysWithout.push({ id: "dw" + Date.now(), title, days, nextMedal: Math.max(7, days + 7) }); });
            app.closeModal();
            app.toast("Counter ditambahkan!");
            app.render(true);
          });
        });
      });
      el.querySelectorAll("[data-dw-edit]").forEach(btn => {
        btn.addEventListener("click", () => {
          const item = Store.get().daysWithout.find(d => d.id === btn.dataset.dwEdit);
          if (!item) return;
          app.openModal(`
            <h3 style="font-size:17px;font-weight:800;margin-bottom:12px;">Edit Counter</h3>
            <form id="dwe-form">
              <div class="field-group"><label class="field-label">Judul</label><div class="field-input-wrap"><input id="dwe-title" value="${(item.title || "").replace(/"/g, "&quot;")}" required /></div></div>
              <div class="field-group"><label class="field-label">Jumlah Hari</label><div class="field-input-wrap"><input id="dwe-days" type="number" min="0" value="${item.days}" required /></div></div>
              <button type="submit" class="btn-primary">Simpan</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#dwe-form").addEventListener("submit", (e) => {
              e.preventDefault();
              Store.update(s => {
                const target = s.daysWithout.find(d => d.id === item.id);
                if (target) {
                  target.title = mEl.querySelector("#dwe-title").value.trim() || target.title;
                  target.days = Math.max(0, Number(mEl.querySelector("#dwe-days").value) || 0);
                  target.nextMedal = Math.max(target.days + 1, target.nextMedal);
                }
              });
              app.closeModal();
              app.toast("Counter diperbarui!");
              app.render(true);
            });
          });
        });
      });
      el.querySelectorAll("[data-dw-del]").forEach(btn => {
        btn.addEventListener("click", () => {
          Store.update(s => { s.daysWithout = s.daysWithout.filter(d => d.id !== btn.dataset.dwDel); });
          app.toast("Counter dihapus");
          app.render(true);
        });
      });
      el.querySelectorAll("[data-hab-edit]").forEach(btn => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const h = Store.get().habits.find(x => x.id === btn.dataset.habEdit);
          if (!h) return;
          app.openModal(`
            <h3 style="font-size:17px;font-weight:800;margin-bottom:12px;">Edit Habit</h3>
            <form id="he-form">
              <div class="field-group"><label class="field-label">Nama Habit</label><div class="field-input-wrap"><input id="he-name" value="${(h.name || "").replace(/"/g, "&quot;")}" required /></div></div>
              <div class="field-group"><label class="field-label">Streak (hari)</label><div class="field-input-wrap"><input id="he-streak" type="number" min="0" value="${h.streak || 0}" required /></div></div>
              <button type="submit" class="btn-primary">Simpan Habit</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#he-form").addEventListener("submit", (ev) => {
              ev.preventDefault();
              Store.update(s => {
                const target = s.habits.find(x => x.id === h.id);
                if (target) {
                  target.name = mEl.querySelector("#he-name").value.trim() || target.name;
                  target.streak = Math.max(0, Number(mEl.querySelector("#he-streak").value) || 0);
                }
              });
              app.closeModal();
              app.toast("Habit diperbarui!");
              app.render(true);
            });
          });
        });
      });
      el.querySelectorAll("[data-hab-del]").forEach(btn => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          Store.update(s => { s.habits = s.habits.filter(x => x.id !== btn.dataset.habDel); });
          app.toast("Habit dihapus");
          app.render(true);
        });
      });

      el.querySelectorAll("[data-dw-inc]").forEach(btn => {
        btn.addEventListener("click", () => {
          Store.update(s => {
            const item = s.daysWithout.find(d => d.id === btn.dataset.dwInc);
            if (item) {
              item.days += 1;
              if (item.days >= item.nextMedal) item.nextMedal = item.days + 7;
            }
          });
          app.toast("🏅 Streak updated!");
          app.render(true);
        });
      });

      function toggleHabitDay(hid, idx) {
        Store.update(s => {
          const h = s.habits.find(x => x.id === hid);
          if (!h) return;
          const prev = h.days[idx];
          h.days[idx] = prev ? 0 : 1;
          if (idx === 6) h.streak = Math.max(0, h.streak + (prev ? -1 : 1));
        });
        app.render(true);
      }
      el.querySelectorAll("[data-toggle-today]").forEach(row => {
        row.addEventListener("click", () => toggleHabitDay(row.dataset.toggleToday, 6));
      });
      el.querySelectorAll(".h-day-dot").forEach(dot => {
        dot.addEventListener("click", (e) => {
          e.stopPropagation();
          toggleHabitDay(dot.dataset.hid, Number(dot.dataset.didx));
        });
      });

      el.querySelector("#hab-add").addEventListener("click", () => {
        app.openModal(`
          <h3 style="font-size:17px;font-weight:800;margin-bottom:12px;">Create New Habit</h3>
          <form id="habit-form">
            <div class="field-group">
              <label class="field-label">Habit Name</label>
              <div class="field-input-wrap"><input id="nh-name" placeholder="e.g. Meditate for 10 minutes" required /></div>
            </div>
            <button type="submit" class="btn-primary">Add Habit</button>
          </form>
        `, (mEl) => {
          mEl.querySelector("#habit-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const name = mEl.querySelector("#nh-name").value.trim();
            if (!name) return;
            Store.update(s => {
              s.habits.unshift({ id: "h" + Date.now(), name, streak: 1, days: [0, 0, 0, 0, 0, 0, 1] });
            });
            app.closeModal();
            app.toast("New habit added!");
            app.render(true);
          });
        });
      });
    }
  };
};

/* 4. JOURNALING */
window.Notesy.Screens.journaling = () => {
  const { Icons, Store } = window.Notesy;
  const state = Store.get();
  const j = state.journal;
  const esc = (str) => String(str ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));

  const defaultMoods = [
    { name: "Happy", emoji: "☀️", builtIn: true },
    { name: "Calm", emoji: "🌷", builtIn: true },
    { name: "Focused", emoji: "✨", builtIn: true },
    { name: "Tired", emoji: "🌙", builtIn: true }
  ];
  const customMoods = Array.isArray(j.customMoods) ? j.customMoods : [];
  const moods = [...defaultMoods, ...customMoods];

  const now = new Date();
  const viewYear = Number.isInteger(j.viewYear) ? j.viewYear : now.getFullYear();
  const viewMonth = Number.isInteger(j.viewMonth) ? j.viewMonth : now.getMonth(); // 0..11
  const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  const weekDays = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

  const pad2 = n => String(n).padStart(2, "0");
  const todayISO = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
  const selectedKey = typeof j.selectedDateKey === "string" && j.selectedDateKey
    ? j.selectedDateKey
    : todayISO;

  // Read entry using ISO key, falling back to legacy numeric day if needed
  // Read dual Morning & Night entry using ISO key (backward-compatible with legacy plain string)
  const rawEntry = (j.entries && (j.entries[selectedKey] ?? (selectedKey === todayISO ? j.entries[j.selectedDate] : undefined)));
  const entryObj = Store.normalizeJournalEntry(rawEntry);
  const hasMorning = Boolean(entryObj.morning.trim());
  const hasNight = Boolean(entryObj.night.trim());

  // Build real month calendar grid
  const firstDow = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const calCells = [];
  for (let i = 0; i < firstDow; i++) calCells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${viewYear}-${pad2(viewMonth + 1)}-${pad2(d)}`;
    calCells.push({ d, iso });
  }

  const selLabel = Store.formatISODateID(selectedKey);
  const gratefulList = Array.isArray(j.grateful) ? j.grateful : [];

  return {
    activeTab: "journaling",
    html: `
      <div class="screen">
        <div class="sub-header">
          <button class="icon-btn" id="jr-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
          <div class="sub-header-titles">
            <h1>Journaling</h1>
            <p>${esc(selLabel)} • 2 Sesi (Pagi & Malam) • <span data-live-clock>${Store.formatTimeNow()}</span></p>
          </div>
          <button class="pill-btn brand" id="jr-add-grat" aria-label="Tambah Syukur">${Icons.get("plus", 14, 2.3)} Syukur</button>
        </div>

        <div class="section-row" style="margin-top:0;">
          <h2>How do you feel today?</h2>
          <span style="font-size:11.5px;color:var(--text-muted);">Pilih atau tambah emot sendiri</span>
        </div>
        <div class="mood-grid">
          ${moods.map((m, idx) => {
            const customIdx = m.builtIn ? -1 : idx - defaultMoods.length;
            return `
              <div style="position:relative;">
                <button type="button" class="mood-btn ${j.mood === m.name ? "active" : ""}" data-mood="${esc(m.name)}" style="width:100%;">
                  <span class="mood-emoji">${esc(m.emoji)}</span>
                  <span>${esc(m.name)}</span>
                </button>
                ${customIdx >= 0 ? `<button type="button" class="mood-del-x" data-mood-del="${customIdx}" aria-label="Hapus mood ${esc(m.name)}">×</button>` : ""}
              </div>
            `;
          }).join("")}
          <button type="button" class="mood-btn mood-add-btn" id="jr-add-mood">
            <span class="mood-emoji">➕</span>
            <span>Tambah Mood</span>
          </button>
        </div>

        <div class="bento-2col">
          <div>
            <!-- Editable & Addable Grateful For -->
            <div class="card" style="margin-bottom:14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;">
                <div>
                  <strong style="font-size:15px;color:var(--rose-500);display:block;">Grateful For</strong>
                  <span style="font-size:11.5px;color:var(--text-muted);">Ketuk teks untuk langsung edit, atau tambah di bawah</span>
                </div>
                <span class="ws-tag" style="margin:0;">${gratefulList.length} hal</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
                ${gratefulList.length ? gratefulList.map((g, i) => `
                  <div style="display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:12px;background:var(--bg-surface-soft);border:1px solid var(--border-subtle);">
                    <span style="color:var(--rose-500);font-weight:800;font-size:13px;min-width:18px;">${i + 1}.</span>
                    <input type="text" class="inline-edit-input" data-grat-edit="${i}" value="${esc(g)}" style="font-size:13px;line-height:1.4;" />
                    <button type="button" class="mini-act-btn danger" data-grat-del="${i}" aria-label="Hapus syukur">×</button>
                  </div>
                `).join("") : `
                  <p style="font-size:12.5px;color:var(--text-muted);padding:4px 0;">Belum ada catatan syukur. Tulis 1 hal kecil yang bikin kamu senang hari ini!</p>
                `}
              </div>
              <form id="grat-inline-form" style="display:flex;gap:8px;">
                <input id="grat-inline-inp" class="mini-input" style="flex:1;" placeholder="+ Tambah hal yang disyukuri hari ini..." />
                <button type="submit" class="pill-btn brand" style="padding:7px 14px;font-size:11.5px;">Tambah</button>
              </form>
            </div>

            <!-- Sesi 1: Journaling Pagi -->
            <div class="card jr-session-card jr-morning-card" style="margin-bottom:14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;flex-wrap:wrap;">
                <div style="display:flex;align-items:center;gap:8px;">
                  <span class="jr-session-badge morning">☀️ Sesi Pagi</span>
                  <strong style="font-size:14.5px;">Journaling Pagi</strong>
                </div>
                <span id="jr-saved-morning" style="font-size:11.5px;font-weight:700;color:${hasMorning ? "var(--emerald-600)" : "var(--text-muted)"};">${hasMorning ? "✓ Terisi" : "Belum diisi"}</span>
              </div>
              <p style="font-size:12px;color:var(--text-secondary);margin-bottom:8px;">
                Niat pagi, emosi yang ingin dirasakan, dan 1 fokus utama hari ini (${esc(selLabel)}).
              </p>
              <textarea class="journal-textarea" id="jr-text-morning" style="min-height:115px;" placeholder="Pagi ini aku bersyukur & ingin fokus pada...">${esc(entryObj.morning)}</textarea>
            </div>

            <!-- Sesi 2: Journaling Malam -->
            <div class="card jr-session-card jr-night-card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;flex-wrap:wrap;">
                <div style="display:flex;align-items:center;gap:8px;">
                  <span class="jr-session-badge night">🌙 Sesi Malam</span>
                  <strong style="font-size:14.5px;">Journaling Malam</strong>
                </div>
                <span id="jr-saved-night" style="font-size:11.5px;font-weight:700;color:${hasNight ? "var(--emerald-600)" : "var(--text-muted)"};">${hasNight ? "✓ Terisi" : "Belum diisi"}</span>
              </div>
              <p style="font-size:12px;color:var(--text-secondary);margin-bottom:8px;">
                Cerita hari ini, hal yang berjalan baik, pelajaran, dan pesan tenang sebelum tidur.
              </p>
              <textarea class="journal-textarea" id="jr-text-night" style="min-height:115px;" placeholder="Malam ini aku bangga sudah... / Besok aku ingin...">${esc(entryObj.night)}</textarea>
            </div>
          </div>

          <!-- Real Interactive Month Calendar -->
          <div class="card" style="align-self:start;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;gap:8px;">
              <button type="button" class="icon-btn" id="jr-prev-mo" style="width:32px;height:32px;" aria-label="Bulan sebelumnya">‹</button>
              <strong style="font-size:14.5px;">${monthNames[viewMonth]} ${viewYear}</strong>
              <button type="button" class="icon-btn" id="jr-next-mo" style="width:32px;height:32px;" aria-label="Bulan berikutnya">›</button>
            </div>
            <div class="cal-grid">
              ${weekDays.map(w => `<div class="cal-head">${w}</div>`).join("")}
              ${calCells.map(cell => {
                if (!cell) return `<div class="cal-day muted" style="pointer-events:none;opacity:0;"></div>`;
                const ce = Store.normalizeJournalEntry(j.entries && j.entries[cell.iso]);
                const hasM = Boolean(ce.morning.trim());
                const hasN = Boolean(ce.night.trim());
                const hasAny = hasM || hasN;
                const isSelected = selectedKey === cell.iso;
                const isToday = todayISO === cell.iso;
                return `
                  <button type="button" class="cal-day ${hasAny ? "has-entry" : ""} ${isSelected ? "selected" : ""}" data-ciso="${cell.iso}" title="${hasM && hasN ? "Pagi & Malam terisi" : hasM ? "Pagi terisi" : hasN ? "Malam terisi" : ""}" style="${isToday && !isSelected ? "border:1.5px solid var(--rose-500);" : ""}">
                    <span>${cell.d}</span>
                    ${hasAny ? `<span class="jr-cal-dots">${hasM ? `<i class="dot-am"></i>` : ""}${hasN ? `<i class="dot-pm"></i>` : ""}</span>` : ""}
                  </button>
                `;
              }).join("")}
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;padding-top:10px;border-top:1px solid var(--border-subtle);font-size:11.5px;color:var(--text-secondary);gap:8px;flex-wrap:wrap;">
              <span>☀️ Pagi • 🌙 Malam</span>
              <button type="button" class="mini-act-btn" id="jr-go-today">Hari Ini</button>
            </div>
          </div>
        </div>
      </div>
    `,
    bind(el, app) {
      el.querySelector("#jr-back").addEventListener("click", () => app.navigate("home"));

      el.querySelectorAll("[data-mood]").forEach(btn => {
        btn.addEventListener("click", () => {
          Store.update(s => { s.journal.mood = btn.dataset.mood; });
          app.toast(`Mood hari ini: ${btn.dataset.mood}`);
          app.render(true);
        });
      });

      el.querySelectorAll("[data-mood-del]").forEach(btn => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const idx = Number(btn.dataset.moodDel);
          Store.update(s => {
            if (Array.isArray(s.journal.customMoods)) s.journal.customMoods.splice(idx, 1);
          });
          app.toast("Mood kustom dihapus");
          app.render(true);
        });
      });

      el.querySelector("#jr-add-mood")?.addEventListener("click", () => {
        const quickEmojis = ["🥰", "😌", "🥳", "🥹", "😴", "🔥", "💪", "🌧️", "🫶", "☕", "🎧", "🌸"];
        app.openModal(`
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
            <h3 style="font-size:18px;font-weight:800;">Tambah Mood & Emot Sendiri</h3>
            <button type="button" class="icon-btn" id="md-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
          </div>
          <form id="md-form">
            <div class="field-group">
              <label class="field-label">Pilih Cepat atau Ketik Emot Bebas</label>
              <div style="display:flex;flex-wrap:wrap;gap:7px;margin-bottom:8px;">
                ${quickEmojis.map(em => `<button type="button" class="pill-btn" data-pick-em="${em}" style="font-size:18px;padding:6px 10px;">${em}</button>`).join("")}
              </div>
              <div class="field-input-wrap"><input id="md-emoji" value="🥰" placeholder="Ketik/paste emoji apapun..." required /></div>
            </div>
            <div class="field-group">
              <label class="field-label">Nama Perasaan / Mood</label>
              <div class="field-input-wrap"><input id="md-name" placeholder="Contoh: Bersyukur, Semangat, Santai..." required /></div>
            </div>
            <button type="submit" class="btn-primary">Simpan Mood Baru</button>
          </form>
        `, (mEl) => {
          mEl.querySelector("#md-close")?.addEventListener("click", () => app.closeModal());
          const emInp = mEl.querySelector("#md-emoji");
          mEl.querySelectorAll("[data-pick-em]").forEach(b => {
            b.addEventListener("click", () => { emInp.value = b.dataset.pickEm; });
          });
          mEl.querySelector("#md-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const emoji = emInp.value.trim() || "✨";
            const name = mEl.querySelector("#md-name").value.trim();
            if (!name) return;
            Store.update(s => {
              s.journal.customMoods = Array.isArray(s.journal.customMoods) ? s.journal.customMoods : [];
              s.journal.customMoods.push({ name, emoji });
              s.journal.mood = name;
            });
            app.closeModal();
            app.toast(`${emoji} Mood "${name}" ditambahkan!`);
            app.render(true);
          });
        });
      });

      // Grateful For inline edit, delete & quick add
      el.querySelectorAll("[data-grat-edit]").forEach(inp => {
        inp.addEventListener("input", () => {
          const idx = Number(inp.dataset.gratEdit);
          Store.update(s => {
            if (Array.isArray(s.journal.grateful) && s.journal.grateful[idx] !== undefined) {
              s.journal.grateful[idx] = inp.value;
            }
          });
        });
      });

      el.querySelectorAll("[data-grat-del]").forEach(btn => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.gratDel);
          Store.update(s => {
            if (Array.isArray(s.journal.grateful)) s.journal.grateful.splice(idx, 1);
          });
          app.toast("Item dihapus");
          app.render(true);
        });
      });

      el.querySelector("#grat-inline-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const inp = el.querySelector("#grat-inline-inp");
        const val = inp?.value.trim();
        if (!val) return;
        Store.update(s => {
          s.journal.grateful = Array.isArray(s.journal.grateful) ? s.journal.grateful : [];
          s.journal.grateful.push(val);
        });
        app.toast("Rasa syukur tersimpan!");
        app.render(true);
      });

      el.querySelector("#jr-add-grat")?.addEventListener("click", () => {
        const inp = el.querySelector("#grat-inline-inp");
        if (inp) {
          inp.scrollIntoView({ behavior: "smooth", block: "center" });
          inp.focus();
        }
      });

      // Calendar navigation & day selection
      el.querySelector("#jr-prev-mo")?.addEventListener("click", () => {
        Store.update(s => {
          let m = Number.isInteger(s.journal.viewMonth) ? s.journal.viewMonth : now.getMonth();
          let y = Number.isInteger(s.journal.viewYear) ? s.journal.viewYear : now.getFullYear();
          m -= 1;
          if (m < 0) { m = 11; y -= 1; }
          s.journal.viewMonth = m;
          s.journal.viewYear = y;
        });
        app.render(true);
      });

      el.querySelector("#jr-next-mo")?.addEventListener("click", () => {
        Store.update(s => {
          let m = Number.isInteger(s.journal.viewMonth) ? s.journal.viewMonth : now.getMonth();
          let y = Number.isInteger(s.journal.viewYear) ? s.journal.viewYear : now.getFullYear();
          m += 1;
          if (m > 11) { m = 0; y += 1; }
          s.journal.viewMonth = m;
          s.journal.viewYear = y;
        });
        app.render(true);
      });

      el.querySelector("#jr-go-today")?.addEventListener("click", () => {
        Store.update(s => {
          s.journal.viewYear = now.getFullYear();
          s.journal.viewMonth = now.getMonth();
          s.journal.selectedDateKey = todayISO;
          s.journal.selectedDate = now.getDate();
        });
        app.render(true);
      });

      el.querySelectorAll("[data-ciso]").forEach(btn => {
        btn.addEventListener("click", () => {
          Store.update(s => {
            s.journal.selectedDateKey = btn.dataset.ciso;
            s.journal.selectedDate = Number(btn.dataset.ciso.slice(8, 10)) || now.getDate();
          });
          app.render(true);
        });
      });

      const saveSession = (part, value, badgeEl) => {
        if (badgeEl) badgeEl.textContent = "Menyimpan...";
        Store.update(s => {
          s.journal.entries = s.journal.entries || {};
          const cur = Store.normalizeJournalEntry(s.journal.entries[selectedKey]);
          cur[part] = value;
          s.journal.entries[selectedKey] = cur;
        });
        setTimeout(() => {
          if (badgeEl) {
            badgeEl.textContent = value.trim() ? "✓ Tersimpan" : "Belum diisi";
            badgeEl.style.color = value.trim() ? "var(--emerald-600)" : "var(--text-muted)";
          }
        }, 200);
      };

      const taM = el.querySelector("#jr-text-morning");
      const badgeM = el.querySelector("#jr-saved-morning");
      taM?.addEventListener("input", () => saveSession("morning", taM.value, badgeM));

      const taN = el.querySelector("#jr-text-night");
      const badgeN = el.querySelector("#jr-saved-night");
      taN?.addEventListener("input", () => saveSession("night", taN.value, badgeN));
    }
  };
};

/* 5. FINANCIAL RECORDS */
window.Notesy.Screens.finance = () => {
  const { Icons, Store } = window.Notesy;
  const state = Store.get();
  const isDark = state.theme === "dark";
  const fin = Store.getFinanceSummary();
  const tab = state.finance.tab || "overview";
  const esc = (str) => String(str ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[m]));

  // Harmonious, classy, non-garish palette tailored for Light & Dark Burgundy Velvet
  const palette = isDark
    ? {
        income: "#9AE0C1",
        expense: "#F0A8BA",
        bars: ["#F0A8BA", "#F2C79B", "#C8C2EE", "#A5D4EA", "#A7DFC4", "#E6B2CD"],
        banks: ["#C8C2EE", "#9AE0C1", "#F2C79B", "#F0A8BA"],
        heroInc: "#B8F0D6",
        heroExp: "#FAD2DE",
        donutTrack: "rgba(255, 255, 255, 0.12)"
      }
    : {
        income: "#2E7D5B",
        expense: "#B84463",
        bars: ["#B84463", "#C57A4A", "#6D5FA7", "#3D7A99", "#3B7E63", "#A45578"],
        banks: ["#5B5096", "#2E7D5B", "#B84463", "#A8683E"],
        heroInc: "#D3F7E4",
        heroExp: "#FFE0EA",
        donutTrack: "rgba(15, 23, 42, 0.08)"
      };

  const incomes = state.finance.transactions.filter(t => t.type === "income");
  const expenses = state.finance.transactions.filter(t => t.type === "expense");
  const maxExp = Math.max(...expenses.map(e => e.amount), 1);

  const r = 36;
  const circ = 2 * Math.PI * r;
  const expArc = (fin.expensePct / 100) * circ;

  return {
    activeTab: "finance",
    html: `
      <div class="screen">
        <div class="sub-header">
          <button class="icon-btn" id="fin-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
          <div class="sub-header-titles">
            <h1>Financial Records</h1>
            <p>Arus kas, pemasukan & pengeluaran bulanan • ${Store.formatFullDateID()}</p>
          </div>
          <button class="pill-btn brand" id="fin-add" aria-label="Tambah Transaksi">${Icons.get("plus", 14, 2.3)} Transaksi</button>
        </div>

        <div class="balance-hero">
          <small>Total Net Balance</small>
          <h2>${Store.formatIDR(fin.balance)}</h2>
          <div class="io-grid">
            <div class="io-box" id="fin-hero-income-box" style="cursor:pointer;" title="Klik untuk edit pemasukan">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <span style="color:${palette.heroInc};font-weight:700;">Pemasukan (${fin.incomePct}%)</span>
                <span style="font-size:10.5px;padding:2px 7px;border-radius:99px;background:rgba(255,255,255,0.16);color:#fff;font-weight:700;">✏️ Edit</span>
              </div>
              <strong>${Store.formatIDR(fin.income)}</strong>
            </div>
            <div class="io-box" id="fin-hero-expense-box" style="cursor:pointer;" title="Klik untuk tambah pengeluaran">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <span style="color:${palette.heroExp};font-weight:700;">Pengeluaran (${fin.expensePct}%)</span>
                <span style="font-size:10.5px;padding:2px 7px;border-radius:99px;background:rgba(255,255,255,0.16);color:#fff;font-weight:700;">+ Catat</span>
              </div>
              <strong>${Store.formatIDR(fin.expense)}</strong>
            </div>
          </div>
        </div>

        <div class="seg-tabs">
          <button class="seg-tab ${tab === "overview" ? "active" : ""}" data-ftab="overview">Ringkasan & Pemasukan</button>
          <button class="seg-tab ${tab === "banks" ? "active" : ""}" data-ftab="banks">Bank & Semua Transaksi</button>
        </div>

        ${tab === "overview" ? `
          <!-- Direct Editable Income Section -->
          <div class="card" style="margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
              <div>
                <strong style="font-size:15px;display:block;">💰 Pemasukan (Income)</strong>
                <span style="font-size:11.5px;color:var(--text-secondary);">Klik Edit untuk ubah nominal pemasukan atau tambah sumber baru</span>
              </div>
              <button type="button" class="pill-btn brand" id="fin-add-income" style="padding:6px 12px;font-size:11.5px;">+ Pemasukan</button>
            </div>
            ${incomes.length ? incomes.map(inc => `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--border-subtle);">
                <div style="min-width:0;flex:1;">
                  <strong style="font-size:13.5px;display:block;">${esc(inc.title)}</strong>
                  <span style="font-size:11.5px;color:var(--text-muted);">${esc(inc.category)} • ${esc(inc.date)}</span>
                </div>
                <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                  <strong style="font-family:var(--font-mono);font-size:13.5px;color:${palette.income};">+${Store.formatIDR(inc.amount)}</strong>
                  <button type="button" class="mini-act-btn" data-tx-edit="${inc.id}">Edit</button>
                  <button type="button" class="mini-act-btn danger" data-tx-del="${inc.id}" aria-label="Hapus pemasukan">×</button>
                </div>
              </div>
            `).join("") : `
              <p style="font-size:12.5px;color:var(--text-secondary);text-align:center;padding:10px 0;">Belum ada catatan pemasukan. Klik "+ Pemasukan" untuk menambahkan.</p>
            `}
          </div>

          <div class="card">
            <div class="donut-row">
              <svg width="88" height="88" viewBox="0 0 88 88" style="flex-shrink:0;">
                <circle cx="44" cy="44" r="${r}" stroke="${palette.income}" stroke-width="11" fill="none" opacity="0.88"/>
                <circle cx="44" cy="44" r="${r}" stroke="${palette.expense}" stroke-width="11" fill="none"
                  stroke-dasharray="${expArc} ${circ}" transform="rotate(-90 44 44)" stroke-linecap="round"/>
                <text x="44" y="48" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700" fill="currentColor">${fin.incomePct}%</text>
              </svg>
              <div>
                <strong style="font-size:15px;display:block;margin-bottom:4px;">Rasio Tabungan Sehat</strong>
                <p style="font-size:12.5px;color:var(--text-secondary);line-height:1.5;">
                  Pengeluaran bulan ini <strong style="color:${palette.expense};">${fin.expensePct}%</strong> dan sisa tabungan <strong style="color:${palette.income};">${fin.incomePct}%</strong> dari total arus kas.
                </p>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:14px;">
              ${expenses.length ? expenses.map((ex, idx) => {
                const pct = Math.min(100, Math.round((ex.amount / maxExp) * 100));
                const tone = palette.bars[idx % palette.bars.length];
                return `
                  <div>
                    <div style="display:flex;justify-content:space-between;align-items:center;font-size:13.5px;gap:8px;">
                      <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
                        <span style="width:9px;height:9px;border-radius:50%;background:${tone};flex-shrink:0;"></span>
                        <strong style="font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(ex.title)}</strong>
                      </div>
                      <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                        <strong style="font-family:var(--font-mono);color:${tone};">${Store.formatIDR(ex.amount)}</strong>
                        <button type="button" class="mini-act-btn" data-tx-edit="${ex.id}">Edit</button>
                      </div>
                    </div>
                    <div class="bar-track" style="height:8px;"><div class="bar-fill" style="width:${pct}%;background:${tone};"></div></div>
                  </div>
                `;
              }).join("") : `
                <p style="font-size:13px;color:var(--text-secondary);text-align:center;padding:10px 0;">Belum ada catatan pengeluaran. Klik "+ Transaksi" di atas!</p>
              `}
            </div>
          </div>
        ` : `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <strong style="font-size:14px;">Rekening & Alokasi</strong>
            <button type="button" class="pill-btn" id="btn-add-bank" style="padding:5px 11px;font-size:11.5px;">+ Rekening</button>
          </div>
          <div class="bank-grid">
            ${state.finance.banks.map((b, idx) => {
              const bTone = palette.banks[idx % palette.banks.length];
              return `
                <div class="bank-card">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <small style="color:${bTone};font-weight:800;font-size:12.5px;">${esc(b.name)}</small>
                    <span style="display:inline-flex;gap:4px;">
                      <button type="button" class="mini-act-btn" data-bank-edit="${idx}">Edit</button>
                      <button type="button" class="mini-act-btn danger" data-bank-del="${idx}">×</button>
                    </span>
                  </div>
                  <strong style="margin-top:4px;">${b.pct}%</strong>
                  <span style="color:var(--text-secondary);font-size:12.5px;font-weight:600;">${Store.formatIDR(fin.balance * (b.pct / 100))}</span>
                </div>
              `;
            }).join("")}
          </div>
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <strong style="font-size:14.5px;">Riwayat Transaksi</strong>
              <span style="font-size:11.5px;color:var(--text-muted);">${state.finance.transactions.length} catatan</span>
            </div>
            ${state.finance.transactions.length ? state.finance.transactions.map(tx => `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--border-subtle);">
                <div style="min-width:0;flex:1;">
                  <strong style="font-size:13.5px;display:block;">${esc(tx.title)}</strong>
                  <span style="font-size:11.5px;color:var(--text-muted);">${esc(tx.category)} • ${esc(tx.date)}</span>
                </div>
                <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                  <strong style="font-family:var(--font-mono);font-size:13px;color:${tx.type === "income" ? palette.income : palette.expense};">
                    ${tx.type === "income" ? "+" : "-"}${Store.formatIDR(tx.amount)}
                  </strong>
                  <button type="button" class="mini-act-btn" data-tx-edit="${tx.id}">Edit</button>
                  <button type="button" class="mini-act-btn danger" data-tx-del="${tx.id}">×</button>
                </div>
              </div>
            `).join("") : `
              <p style="font-size:13px;color:var(--text-secondary);text-align:center;padding:12px 0;">Belum ada riwayat transaksi.</p>
            `}
          </div>
        `}
      </div>
    `,
    bind(el, app) {
      el.querySelector("#fin-back").addEventListener("click", () => app.navigate("home"));
      el.querySelectorAll("[data-ftab]").forEach(btn => {
        btn.addEventListener("click", () => {
          Store.update(s => { s.finance.tab = btn.dataset.ftab; });
          app.render(true);
        });
      });

      const openTxModal = (existing = null, defaultType = "expense") => {
        const initType = existing ? existing.type : defaultType;
        const todayStr = Store.getTodayISO();
        const initDate = existing?.date && /^\d{4}-\d{2}-\d{2}$/.test(existing.date) ? existing.date : todayStr;
        app.openModal(`
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
            <h3 style="font-size:18px;font-weight:800;">${existing ? (initType === "income" ? "Edit Pemasukan" : "Edit Pengeluaran") : (initType === "income" ? "Tambah Pemasukan" : "Catat Transaksi")}</h3>
            <button type="button" class="icon-btn" id="tx-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
          </div>
          <form id="tx-form">
            <div class="field-group">
              <label class="field-label">Keterangan</label>
              <div class="field-input-wrap"><input id="tx-title" value="${esc(existing?.title || "")}" placeholder="${initType === "income" ? "Contoh: Uang Bulanan / Gaji / Freelance" : "Contoh: Kopi & Makan Siang"}" required /></div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div class="field-group">
                <label class="field-label">Nominal (IDR)</label>
                <div class="field-input-wrap"><input id="tx-amt" type="number" min="0" step="1000" value="${existing?.amount ?? ""}" placeholder="50000" required /></div>
              </div>
              <div class="field-group">
                <label class="field-label">Jenis</label>
                <select id="tx-type" class="mini-input" style="height:44px;width:100%;">
                  <option value="expense" ${initType === "expense" ? "selected" : ""}>Pengeluaran</option>
                  <option value="income" ${initType === "income" ? "selected" : ""}>Pemasukan</option>
                </select>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div class="field-group">
                <label class="field-label">Kategori</label>
                <div class="field-input-wrap"><input id="tx-cat" value="${esc(existing?.category || (initType === "income" ? "Pemasukan" : ""))}" placeholder="Makan, Transport, Gaji..." /></div>
              </div>
              <div class="field-group">
                <label class="field-label">Tanggal</label>
                <div class="field-input-wrap"><input id="tx-date" type="date" value="${esc(initDate)}" /></div>
              </div>
            </div>
            <button type="submit" class="btn-primary">${existing ? "Simpan Perubahan" : "Simpan Transaksi"}</button>
          </form>
        `, (mEl) => {
          mEl.querySelector("#tx-close")?.addEventListener("click", () => app.closeModal());
          mEl.querySelector("#tx-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const title = mEl.querySelector("#tx-title").value.trim();
            const amount = Number(mEl.querySelector("#tx-amt").value);
            const type = mEl.querySelector("#tx-type").value;
            const category = mEl.querySelector("#tx-cat").value.trim() || (type === "income" ? "Pemasukan" : "Pengeluaran");
            const date = mEl.querySelector("#tx-date").value || todayStr;
            if (!title || !Number.isFinite(amount) || amount < 0) return;
            Store.update(s => {
              if (existing) {
                const t = s.finance.transactions.find(x => x.id === existing.id);
                if (t) { t.title = title; t.amount = amount; t.type = type; t.category = category; t.date = date; }
              } else {
                s.finance.transactions.unshift({
                  id: "tx" + Date.now(),
                  title,
                  category,
                  type,
                  amount,
                  date,
                  color: type === "income" ? "#9AE0C1" : "#F0A8BA"
                });
              }
            });
            app.closeModal();
            app.toast(existing ? "Transaksi diperbarui!" : (type === "income" ? "💰 Pemasukan ditambahkan!" : "Transaksi ditambahkan!"));
            app.render(true);
          });
        });
      };

      el.querySelector("#fin-add").addEventListener("click", () => openTxModal(null, "expense"));
      el.querySelector("#fin-add-income")?.addEventListener("click", () => openTxModal(null, "income"));
      el.querySelector("#fin-hero-income-box")?.addEventListener("click", () => {
        const firstInc = Store.get().finance.transactions.find(t => t.type === "income");
        openTxModal(firstInc || null, "income");
      });
      el.querySelector("#fin-hero-expense-box")?.addEventListener("click", () => openTxModal(null, "expense"));
      el.querySelectorAll("[data-tx-edit]").forEach(btn => {
        btn.addEventListener("click", () => {
          const tx = Store.get().finance.transactions.find(x => x.id === btn.dataset.txEdit);
          if (tx) openTxModal(tx, tx.type);
        });
      });
      el.querySelectorAll("[data-tx-del]").forEach(btn => {
        btn.addEventListener("click", () => {
          Store.update(s => {
            s.finance.transactions = s.finance.transactions.filter(x => x.id !== btn.dataset.txDel);
          });
          app.toast("Transaksi dihapus");
          app.render(true);
        });
      });
      el.querySelector("#btn-add-bank")?.addEventListener("click", () => {
        app.openModal(`
          <h3 style="font-size:17px;font-weight:800;margin-bottom:12px;">Tambah Rekening / Dompet</h3>
          <form id="bk-add-form">
            <div class="field-group"><label class="field-label">Nama Rekening</label><div class="field-input-wrap"><input id="bka-name" placeholder="e.g. E-Wallet / Tabungan" required /></div></div>
            <div class="field-group"><label class="field-label">Alokasi (%)</label><div class="field-input-wrap"><input id="bka-pct" type="number" min="1" max="100" value="20" required /></div></div>
            <button type="submit" class="btn-primary">Tambah</button>
          </form>
        `, (mEl) => {
          mEl.querySelector("#bk-add-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const name = mEl.querySelector("#bka-name").value.trim().toUpperCase();
            const pct = Math.max(1, Math.min(100, Number(mEl.querySelector("#bka-pct").value) || 20));
            if (!name) return;
            Store.update(s => { s.finance.banks.push({ name, balance: 0, pct, color: "#BF2B54" }); });
            app.closeModal();
            app.toast("Rekening ditambahkan!");
            app.render(true);
          });
        });
      });
      el.querySelectorAll("[data-bank-del]").forEach(btn => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.bankDel);
          Store.update(s => { s.finance.banks.splice(idx, 1); });
          app.toast("Rekening dihapus");
          app.render(true);
        });
      });
      el.querySelectorAll("[data-bank-edit]").forEach(btn => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.bankEdit);
          const b = Store.get().finance.banks[idx];
          if (!b) return;
          app.openModal(`
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <h3 style="font-size:18px;font-weight:800;">Edit Akun Bank / Dompet</h3>
              <button type="button" class="icon-btn" id="bk-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
            </div>
            <form id="bk-form">
              <div class="field-group"><label class="field-label">Nama Bank / E-Wallet</label><div class="field-input-wrap"><input id="bk-name" value="${esc(b.name)}" required /></div></div>
              <div class="field-group"><label class="field-label">Persentase Alokasi (%)</label><div class="field-input-wrap"><input id="bk-pct" type="number" min="0" max="100" value="${b.pct}" required /></div></div>
              <button type="submit" class="btn-primary">Simpan Alokasi</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#bk-close")?.addEventListener("click", () => app.closeModal());
            mEl.querySelector("#bk-form").addEventListener("submit", (e) => {
              e.preventDefault();
              const name = mEl.querySelector("#bk-name").value.trim();
              const pct = Math.max(0, Math.min(100, Number(mEl.querySelector("#bk-pct").value || 0)));
              if (!name) return;
              Store.update(s => {
                if (s.finance.banks[idx]) { s.finance.banks[idx].name = name; s.finance.banks[idx].pct = pct; }
              });
              app.closeModal();
              app.toast("Alokasi bank diperbarui!");
              app.render(true);
            });
          });
        });
      });
    }
  };
};
