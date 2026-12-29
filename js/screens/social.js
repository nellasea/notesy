/* Notes Hub & Editor (Contoh 1 Tabs), Friends & Chat Room, and Account & Planning Hours (Contoh 6) */
window.Notesy = window.Notesy || {};
window.Notesy.Screens = window.Notesy.Screens || {};

/* 1. NOTES INBOX & RICH EDITOR */
window.Notesy.Screens.editor = (params = {}) => {
  const { Icons, Store } = window.Notesy;
  const state = Store.get();

  let note;
  if (params.noteId === "new") {
    note = {
      id: "n" + Date.now(),
      title: "",
      tag: "Study",
      updated: "Just now",
      body: "",
      checklist: [{ text: "Tap to check off your first task", done: false }]
    };
    Store.update(s => { s.notes.unshift(note); });
    params.noteId = note.id;
  } else {
    note = state.notes.find(n => n.id === params.noteId) || state.notes[0];
  }

  const filter = state.activeNoteFilter || "All";
  const tags = ["All", "Study", "Personal", "Ideas", "Journal"];
  const noteTags = ["Study", "Personal", "Ideas", "Journal"];
  const visibleNotes = filter === "All" ? state.notes : state.notes.filter(n => n.tag === filter);

  return {
    activeTab: "editor",
    html: `
      <div class="screen">
        <div class="sub-header">
          <button class="icon-btn" id="ed-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
          <div class="sub-header-titles">
            <h1>Notes</h1>
            <p id="ed-status">Saved automatically • ${state.notes.length} pages</p>
          </div>
          <button class="pill-btn brand" id="ed-new-btn">${Icons.get("plus", 14, 2.4)} New</button>
          <button class="icon-btn" id="ed-delete" aria-label="Delete Note" style="color:var(--rose-500);">
            ${Icons.get("trash", 17)}
          </button>
        </div>

        <!-- Category Inbox Tabs (Contoh 1 Notes!) -->
        <div class="chip-scroll" style="margin-bottom:14px;">
          ${tags.map(tg => `<button class="chip ${filter === tg ? "active" : ""}" data-nfilter="${tg}">${tg}</button>`).join("")}
        </div>

        <div class="bento-2col">
          <!-- Note List -->
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${visibleNotes.map(n => `
              <button class="card" data-pick-note="${n.id}" style="padding:13px 15px;text-align:left;border-color:${n.id === note.id ? "var(--rose-500)" : "var(--border-subtle)"};">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">
                  <strong style="font-size:14px;">${n.title || "Untitled Note"}</strong>
                  <span class="ws-tag" style="margin:0;">${n.tag}</span>
                </div>
                <p style="font-size:12px;color:var(--text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${n.body || "Start typing..."}</p>
                <span style="font-size:10.5px;color:var(--text-muted);display:block;margin-top:4px;">${n.checklist.filter(i => i.done).length}/${n.checklist.length} done • ${n.updated}</span>
              </button>
            `).join("")}
          </div>

          <!-- Active Editor Surface -->
          <div class="card">
            <div class="chip-scroll" id="ed-tags" style="margin-bottom:6px;">
              ${noteTags.map(tg => `<button class="chip ${note.tag === tg ? "active" : ""}" data-tag="${tg}" style="padding:5px 11px;font-size:11px;">${tg}</button>`).join("")}
            </div>

            <input class="editor-title" id="ed-title" value="${note.title}" placeholder="Untitled page..." />

            <div class="format-toolbar">
              <button class="fmt-btn" data-fmt="**bold**">B</button>
              <button class="fmt-btn" data-fmt="_italic_"><em>I</em></button>
              <button class="fmt-btn" data-fmt="\n## Heading\n">H1</button>
              <button class="fmt-btn" data-fmt="\n• ">• List</button>
              <button class="fmt-btn active" id="ed-add-check">+ Checklist</button>
            </div>

            <textarea class="editor-body" id="ed-body" placeholder="Start writing your note here...">${note.body}</textarea>

            <div class="section-row" style="margin:12px 0 8px;">
              <h2 style="font-size:14px;">Checklist Items</h2>
              <span class="section-link">${note.checklist.filter(i => i.done).length}/${note.checklist.length} done</span>
            </div>

            <div>
              ${note.checklist.map((item, idx) => `
                <div class="task-row" data-cidx="${idx}">
                  <span class="check-box ${item.done ? "checked" : ""}">${Icons.get("check", 13, 2.8)}</span>
                  <span class="task-text ${item.done ? "done" : ""}">${item.text}</span>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      </div>
    `,
    bind(el, app) {
      el.querySelector("#ed-back").addEventListener("click", () => app.navigate("home"));
      el.querySelector("#ed-new-btn").addEventListener("click", () => app.navigate("editor", { noteId: "new" }));

      el.querySelectorAll("[data-nfilter]").forEach(btn => {
        btn.addEventListener("click", () => {
          Store.update(s => { s.activeNoteFilter = btn.dataset.nfilter; });
          app.navigate("editor", { noteId: note.id }, true);
        });
      });

      el.querySelectorAll("[data-pick-note]").forEach(btn => {
        btn.addEventListener("click", () => app.navigate("editor", { noteId: btn.dataset.pickNote }, true));
      });

      const saveNow = () => {
        const st = el.querySelector("#ed-status");
        if (st) st.textContent = "Saved just now";
      };

      el.querySelector("#ed-title").addEventListener("input", (e) => {
        Store.update(s => {
          const target = s.notes.find(n => n.id === note.id);
          if (target) { target.title = e.target.value || "Untitled Note"; target.updated = "Just now"; }
        });
        saveNow();
      });

      const bodyEl = el.querySelector("#ed-body");
      bodyEl.addEventListener("input", () => {
        Store.update(s => {
          const target = s.notes.find(n => n.id === note.id);
          if (target) { target.body = bodyEl.value; target.updated = "Just now"; }
        });
        saveNow();
      });

      el.querySelectorAll("[data-fmt]").forEach(btn => {
        btn.addEventListener("click", () => {
          bodyEl.value += (bodyEl.value && !bodyEl.value.endsWith(" ") ? " " : "") + btn.dataset.fmt;
          bodyEl.dispatchEvent(new Event("input"));
          bodyEl.focus();
        });
      });

      el.querySelectorAll("#ed-tags .chip").forEach(ch => {
        ch.addEventListener("click", () => {
          Store.update(s => {
            const target = s.notes.find(n => n.id === note.id);
            if (target) target.tag = ch.dataset.tag;
          });
          app.navigate("editor", { noteId: note.id }, true);
        });
      });

      el.querySelectorAll("[data-cidx]").forEach(row => {
        row.addEventListener("click", () => {
          const idx = Number(row.dataset.cidx);
          Store.update(s => {
            const target = s.notes.find(n => n.id === note.id);
            if (target && target.checklist[idx]) target.checklist[idx].done = !target.checklist[idx].done;
          });
          app.navigate("editor", { noteId: note.id }, true);
        });
      });

      el.querySelector("#ed-add-check").addEventListener("click", () => {
        app.openModal(`
          <h3 style="font-size:17px;font-weight:800;margin-bottom:12px;">Add Checklist Item</h3>
          <form id="ck-form">
            <div class="field-group">
              <div class="field-input-wrap"><input id="ck-inp" placeholder="e.g. Finish chapter summary" required /></div>
            </div>
            <button type="submit" class="btn-primary">Add Item</button>
          </form>
        `, (mEl) => {
          mEl.querySelector("#ck-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const text = mEl.querySelector("#ck-inp").value.trim();
            if (!text) return;
            Store.update(s => {
              const target = s.notes.find(n => n.id === note.id);
              if (target) target.checklist.push({ text, done: false });
            });
            app.closeModal();
            app.navigate("editor", { noteId: note.id }, true);
          });
        });
      });

      el.querySelector("#ed-delete").addEventListener("click", () => {
        if (Store.get().notes.length <= 1) {
          app.toast("Keep at least one note in your workspace");
          return;
        }
        Store.update(s => { s.notes = s.notes.filter(n => n.id !== note.id); });
        app.toast("Note deleted");
        app.navigate("editor");
      });
    }
  };
};

/* 2. FRIENDS & CHATS */
window.Notesy.Screens.friends = (params = {}) => {
  const { Icons, Store } = window.Notesy;
  const state = Store.get();
  const mode = params.mode || "chats";

  return {
    activeTab: "friends",
    html: `
      <div class="screen">
        <div class="sub-header">
          <button class="icon-btn" id="fr-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
          <div class="sub-header-titles">
            <h1>Friends & Chats</h1>
            <p>${state.chats.filter(c => c.online).length} study buddies online</p>
          </div>
        </div>

        <div class="seg-tabs">
          <button class="seg-tab ${mode === "chats" ? "active" : ""}" data-fmode="chats">All Chats</button>
          <button class="seg-tab ${mode === "contacts" ? "active" : ""}" data-fmode="contacts">Contacts (${state.chats.length})</button>
        </div>

        ${mode === "chats" ? state.chats.map(ch => {
          const last = ch.messages[ch.messages.length - 1];
          const init = ch.name.slice(0, 2).toUpperCase();
          return `
            <button class="chat-row" data-chat="${ch.id}">
              <div class="chat-av" style="background:${ch.color};">
                ${init}
                ${ch.online ? '<span class="online-dot"></span>' : ""}
              </div>
              <div class="chat-mid">
                <h4>${ch.name}</h4>
                <p class="${ch.id === "ch2" ? "typing" : ""}">${last ? last.text : ""}</p>
              </div>
              <div class="chat-right">
                <span class="chat-time">${last ? last.time : ""}</span>
                ${ch.unread ? `<span class="unread-pill">${ch.unread}</span>` : ""}
              </div>
            </button>
          `;
        }).join("") : state.chats.map(ch => `
          <div class="chat-row" data-chat="${ch.id}" style="cursor:pointer;">
            <div class="chat-av" style="background:${ch.color};">${ch.name.slice(0, 2).toUpperCase()}</div>
            <div class="chat-mid">
              <h4>${ch.name}</h4>
              <p>${ch.phone}</p>
            </div>
            <span class="icon-btn accent" style="width:36px;height:36px;">${Icons.get("chat", 16)}</span>
          </div>
        `).join("")}
      </div>
    `,
    bind(el, app) {
      el.querySelector("#fr-back").addEventListener("click", () => app.navigate("home"));
      el.querySelectorAll("[data-fmode]").forEach(btn => {
        btn.addEventListener("click", () => app.navigate("friends", { mode: btn.dataset.fmode }, true));
      });
      el.querySelectorAll("[data-chat]").forEach(row => {
        row.addEventListener("click", () => {
          const id = row.dataset.chat;
          Store.update(s => {
            const c = s.chats.find(x => x.id === id);
            if (c) c.unread = 0;
          });
          app.navigate("chatroom", { chatId: id });
        });
      });
    }
  };
};

/* 2B. CHAT ROOM */
window.Notesy.Screens.chatroom = (params = {}) => {
  const { Icons, Store } = window.Notesy;
  const chat = Store.get().chats.find(c => c.id === params.chatId) || Store.get().chats[0];

  return {
    activeTab: "friends",
    hideNav: true,
    html: `
      <div class="chat-room-wrap">
        <div class="sub-header" style="margin-bottom:8px;">
          <button class="icon-btn" id="cr-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
          <div class="chat-av" style="width:38px;height:38px;font-size:13px;background:${chat.color};">
            ${chat.name.slice(0, 2).toUpperCase()}
          </div>
          <div class="sub-header-titles">
            <h1 style="font-size:17px;">${chat.name}</h1>
            <p id="cr-status">${chat.online ? "Online now" : "Last seen recently"}</p>
          </div>
        </div>

        <div class="chat-messages" id="cr-msgs">
          ${chat.messages.map(m => `
            <div class="bubble ${m.from}">
              ${m.text}
              <small>${m.time}</small>
            </div>
          `).join("")}
        </div>

        <form class="chat-composer" id="cr-form">
          <input id="cr-input" placeholder="Message ${chat.name}..." autocomplete="off" />
          <button type="submit" class="send-btn" aria-label="Send">${Icons.get("send", 16)}</button>
        </form>
      </div>
    `,
    bind(el, app) {
      el.querySelector("#cr-back").addEventListener("click", () => app.navigate("friends"));
      const msgsEl = el.querySelector("#cr-msgs");
      msgsEl.scrollTop = msgsEl.scrollHeight;

      const replies = [
        "Sounds great! Let's meet right after Kalkulus class.",
        "Awesome, I just hit Plan My Day in Notesy too!",
        "Haha totally agree! See you at the campus library.",
        "Nice! Let's review our Logika flashcards together tonight."
      ];

      el.querySelector("#cr-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const inp = el.querySelector("#cr-input");
        const text = inp.value.trim();
        if (!text) return;
        const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

        Store.update(s => {
          const c = s.chats.find(x => x.id === chat.id);
          if (c) c.messages.push({ from: "me", text, time: now });
        });
        inp.value = "";

        const meBubble = document.createElement("div");
        meBubble.className = "bubble me";
        meBubble.innerHTML = `${text}<small>${now}</small>`;
        msgsEl.appendChild(meBubble);
        msgsEl.scrollTop = msgsEl.scrollHeight;

        const st = el.querySelector("#cr-status");
        st.textContent = "Typing...";
        st.style.color = "var(--rose-500)";

        setTimeout(() => {
          const reply = replies[Math.floor(Math.random() * replies.length)];
          Store.update(s => {
            const c = s.chats.find(x => x.id === chat.id);
            if (c) c.messages.push({ from: "them", text: reply, time: now });
          });
          if (document.body.contains(msgsEl)) {
            st.textContent = "Online now";
            st.style.color = "";
            const thBubble = document.createElement("div");
            thBubble.className = "bubble them";
            thBubble.innerHTML = `${reply}<small>${now}</small>`;
            msgsEl.appendChild(thBubble);
            msgsEl.scrollTop = msgsEl.scrollHeight;
          }
        }, 850);
      });
    }
  };
};

/* 3. ACCOUNT & PROFILE (Contoh 6 Account Banner + Planning Hours + Dual Theme Picker!) */
window.Notesy.Screens.profile = () => {
  const { Icons, Store } = window.Notesy;
  const state = Store.get();
  const isDark = state.theme === "dark";
  const initials = state.user.name.split(" ").map(p => p[0]).join("").slice(0, 2).toUpperCase();
  const spanHours = Math.max(1, (state.preferences.planEnd || 21) - (state.preferences.planStart || 8));

  return {
    activeTab: "profile",
    html: `
      <div class="screen">
        <!-- Illustrated Account Banner (Contoh 6!) -->
        <div class="day-hero" style="min-height:146px;padding:20px 24px;margin-bottom:18px;">
          ${Icons.heroLandscape(isDark)}
          <div class="hero-overlay"></div>
          <div class="hero-top">
            <div style="display:flex;align-items:center;gap:14px;">
              <div style="width:60px;height:60px;border-radius:50%;background:rgba(255,255,255,0.22);border:2px solid #fff;display:grid;place-items:center;font-size:20px;font-weight:800;">
                ${initials}
              </div>
              <div>
                <h1 style="font-family:var(--font-serif);font-size:32px;font-weight:400;line-height:1.05;">${state.user.name}</h1>
                <p style="font-size:12.5px;opacity:0.9;">${state.user.email}</p>
                <span style="font-size:11px;opacity:0.8;">${state.user.bio}</span>
              </div>
            </div>
            <button class="pill-btn" id="btn-logout" style="background:rgba(255,255,255,0.22);border-color:rgba(255,255,255,0.36);color:#fff;">
              ${Icons.get("logout", 14)} Log out
            </button>
          </div>
        </div>

        <div class="bento-2col">
          <!-- Left: Appearance & Planning Hours (Contoh 6!) -->
          <div style="display:flex;flex-direction:column;gap:14px;">
            <div class="card">
              <strong style="font-size:15px;display:block;margin-bottom:4px;">Look & Atmosphere</strong>
              <p style="font-size:12px;color:var(--text-secondary);margin-bottom:12px;">Switch between Daylight Pro (air-light editorial) and Berry Glass (luminous dark rose).</p>
              <div class="theme-cards">
                <button class="theme-pick ${!isDark ? "active" : ""}" data-pick-theme="light">
                  <div class="theme-swatch" style="background:linear-gradient(135deg,#F7C5CD 0%,#FCE4DF 48%,#F5B5C0 80%,#B51F35 100%);"></div>
                  <strong style="font-size:13px;display:block;">Cherry Cream</strong>
                  <span style="font-size:11px;color:var(--text-muted);">Afternoon • Soft Pink</span>
                </button>
                <button class="theme-pick ${isDark ? "active" : ""}" data-pick-theme="dark">
                  <div class="theme-swatch" style="background:linear-gradient(135deg,#250409 0%,#5B000A 52%,#BF2B54 84%,#DAA8B1 100%);"></div>
                  <strong style="font-size:13px;display:block;">Burgundy Velvet</strong>
                  <span style="font-size:11px;color:var(--text-muted);">Dark • Burgundy & Rose</span>
                </button>
              </div>
            </div>

            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <strong style="font-size:15px;">Planning Hours</strong>
                <span class="ws-tag" style="margin:0;font-family:var(--font-mono);">${spanHours} hours/day</span>
              </div>
              <p style="font-size:12px;color:var(--text-secondary);margin-bottom:12px;">"Plan my day" places tasks inside this window.</p>
              <div class="grade-slider-row" style="margin-bottom:10px;">
                <div><span>Start planning at</span><span style="font-family:var(--font-mono);">${Store.formatHour(state.preferences.planStart)}</span></div>
                <input type="range" id="plan-start-sl" min="6" max="12" value="${state.preferences.planStart}" />
              </div>
              <div class="grade-slider-row">
                <div><span>Stop planning at</span><span style="font-family:var(--font-mono);">${Store.formatHour(state.preferences.planEnd)}</span></div>
                <input type="range" id="plan-end-sl" min="16" max="23" value="${state.preferences.planEnd}" />
              </div>
            </div>
          </div>

          <!-- Right: Preferences & Actions -->
          <div style="display:flex;flex-direction:column;gap:14px;">
            <div class="card">
              <strong style="font-size:15px;display:block;margin-bottom:12px;">Preferences</strong>

              <div style="display:flex;align-items:center;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--border-subtle);">
                <div>
                  <strong style="font-size:13px;display:block;">Daily Reminders</strong>
                  <span style="font-size:11.5px;color:var(--text-secondary);">Class & habit streak alerts</span>
                </div>
                <button class="toggle-switch ${state.preferences.reminders ? "on" : ""}" data-pref="reminders"><span class="knob"></span></button>
              </div>

              <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border-subtle);">
                <div>
                  <strong style="font-size:13px;display:block;">Cloud Auto-Sync</strong>
                  <span style="font-size:11.5px;color:var(--text-secondary);">Save changes automatically</span>
                </div>
                <button class="toggle-switch ${state.preferences.autoSync ? "on" : ""}" data-pref="autoSync"><span class="knob"></span></button>
              </div>

              <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0 2px;">
                <div>
                  <strong style="font-size:13px;display:block;">Focus Mode</strong>
                  <span style="font-size:11.5px;color:var(--text-secondary);">Mute study chats during classes</span>
                </div>
                <button class="toggle-switch ${state.preferences.focusMode ? "on" : ""}" data-pref="focusMode"><span class="knob"></span></button>
              </div>
            </div>

            <div class="card" style="display:flex;flex-direction:column;gap:10px;">
              <button class="btn-soft" id="btn-export-json">${Icons.get("download", 16)} Export Backup Data (JSON)</button>
              <label class="btn-soft" style="cursor:pointer;justify-content:center;">
                ${Icons.get("upload", 16)} Import Backup Data (JSON)
                <input id="inp-import-json" type="file" accept="application/json,.json" style="display:none;" />
              </label>
              <button class="btn-soft" id="btn-contacts">${Icons.get("phone", 16)} Open Contacts Directory</button>
              <button class="btn-soft" id="btn-onboarding">${Icons.get("sparkle", 15)} Revisit Onboarding</button>
              <button class="btn-soft" id="btn-reset" style="background:var(--bg-subtle);color:var(--text-secondary);">
                ${Icons.get("refresh", 15)} Reset Demo Data
              </button>
            </div>
          </div>
        </div>
      </div>
    `,
    bind(el, app) {
      el.querySelectorAll("[data-pick-theme]").forEach(btn => {
        btn.addEventListener("click", () => {
          const target = btn.dataset.pickTheme;
          if (Store.get().theme !== target) app.toggleTheme();
          app.render(true);
        });
      });

      el.querySelector("#plan-start-sl").addEventListener("change", (e) => {
        Store.update(s => { s.preferences.planStart = Number(e.target.value); });
        app.toast("Planning start updated");
        app.render(true);
      });
      el.querySelector("#plan-end-sl").addEventListener("change", (e) => {
        Store.update(s => { s.preferences.planEnd = Number(e.target.value); });
        app.toast("Planning end updated");
        app.render(true);
      });

      el.querySelectorAll("[data-pref]").forEach(sw => {
        sw.addEventListener("click", () => {
          const key = sw.dataset.pref;
          Store.update(s => { s.preferences[key] = !s.preferences[key]; });
          app.toast("Preference updated");
          app.render(true);
        });
      });

      el.querySelector("#btn-export-json")?.addEventListener("click", () => {
        const blob = new Blob([JSON.stringify(Store.get(), null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `notesy-2027-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        app.toast("💾 Backup JSON berhasil diunduh!");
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
      el.querySelector("#btn-contacts").addEventListener("click", () => app.navigate("friends", { mode: "contacts" }));
      el.querySelector("#btn-onboarding").addEventListener("click", () => app.navigate("welcome"));
      el.querySelector("#btn-reset").addEventListener("click", () => {
        Store.reset();
        document.documentElement.dataset.theme = "light";
        app.toast("Demo data restored!");
        app.render(true);
      });
      el.querySelector("#btn-logout").addEventListener("click", () => {
        Store.update(s => { s.loggedIn = false; });
        app.toast("Signed out of Notesy");
        app.navigate("login");
      });
    }
  };
};
