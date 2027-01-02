/* Notesy Real Notification Engine — Browser/PWA Native Notifications + Live Scheduler + In-App Banner + Chime */
window.Notesy = window.Notesy || {};

window.Notesy.Notifications = (() => {
  const VAPID_PUBLIC_KEY = "BE68YrDJ96ojvVmVLANRVKCue8ca0l7SZT9i82yyWFnJl1cyI4gf2r1GwUN5hpjahbjT9rhaIWh0_aDxHYuqDPY";

  let appApi = null;
  let pollTimer = null;
  let activeTimeouts = new Map();
  let bannerTimeout = null;
  let chimeCtx = null;
  let pushSubscribed = false;

  function urlBase64ToUint8Array(base64String) {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
    const rawData = atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
    return outputArray;
  }

  function isPushSupported() {
    return typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && isSupported();
  }

  async function syncPushSubscription(forcePrompt = false) {
    if (!isPushSupported()) return false;
    if (getPermission() !== "granted") {
      if (!forcePrompt) return false;
      const perm = await Notification.requestPermission();
      if (perm !== "granted") return false;
    }
    try {
      const reg = await navigator.serviceWorker.ready;
      if (!reg || !reg.pushManager) return false;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
        });
      }
      const subJson = sub.toJSON ? sub.toJSON() : JSON.parse(JSON.stringify(sub));
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Jakarta";
      const tzOffsetMin = -new Date().getTimezoneOffset();
      const cloud = window.Notesy.Cloud;
      if (cloud && cloud.getStatus().signedIn && typeof cloud.savePushSubscription === "function") {
        const enabled = window.Notesy.Store?.get()?.preferences?.reminders !== false && window.Notesy.Store?.get()?.notifications?.enabled !== false;
        const ok = await cloud.savePushSubscription(subJson, tz, tzOffsetMin, enabled);
        pushSubscribed = Boolean(ok);
        return pushSubscribed;
      }
      pushSubscribed = Boolean(sub);
      return pushSubscribed;
    } catch (_) {
      return false;
    }
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getTodayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function getDaysUntil(dateStr) {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
    const [y, m, d] = dateStr.split("-").map(Number);
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const targetStart = new Date(y, m - 1, d);
    return Math.round((targetStart - todayStart) / 86400000);
  }

  function formatCountdown(dateStr) {
    const diff = getDaysUntil(dateStr);
    if (diff === null) return { label: dateStr || "-", tone: "neutral", days: null };
    if (diff < 0) return { label: `Terlewat ${Math.abs(diff)}h`, tone: "overdue", days: diff };
    if (diff === 0) return { label: "Hari ini!", tone: "urgent", days: 0 };
    if (diff === 1) return { label: "Besok", tone: "soon", days: 1 };
    if (diff <= 3) return { label: `H-${diff}`, tone: "soon", days: diff };
    if (diff <= 7) return { label: `H-${diff}`, tone: "upcoming", days: diff };
    return { label: `H-${diff}`, tone: "calm", days: diff };
  }

  function isSupported() {
    return typeof window !== "undefined" && "Notification" in window;
  }

  function getPermission() {
    if (!isSupported()) return "unsupported";
    return Notification.permission; // "default" | "granted" | "denied"
  }

  function isIOSBrowserTab() {
    const ua = navigator.userAgent || "";
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isStandalone = window.matchMedia?.("(display-mode: standalone)")?.matches || window.navigator.standalone;
    return isIOS && !isStandalone;
  }

  function playChime() {
    const st = window.Notesy.Store?.get();
    if (st?.notifications && st.notifications.sound === false) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!chimeCtx) chimeCtx = new AC();
      if (chimeCtx.state === "suspended") chimeCtx.resume();
      const now = chimeCtx.currentTime;
      const notes = [659.25, 880]; // E5 -> A5 gentle chime
      notes.forEach((freq, i) => {
        const osc = chimeCtx.createOscillator();
        const gain = chimeCtx.createGain();
        osc.type = "sine";
        const t0 = now + i * 0.13;
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(0.11, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.34);
        osc.connect(gain);
        gain.connect(chimeCtx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.36);
      });
    } catch (_) {}
  }

  async function requestPermission() {
    if (!isSupported()) {
      appApi?.toast("Browser ini pakai notifikasi in-app + suara chime 🔔");
      return "unsupported";
    }
    try {
      const perm = await Notification.requestPermission();
      if (perm === "granted") {
        await syncPushSubscription(false);
        fire({
          title: "Notifikasi Notesy Aktif!",
          body: "Pengingat deadline, jadwal harian & background push siap berjalan.",
          tag: "notesy-perm-ok",
          route: "home",
          skipLog: false
        });
      } else if (perm === "denied") {
        appApi?.toast("Izin browser ditolak — notifikasi in-app tetap aktif.");
      }
      updateBellBadges();
      return perm;
    } catch (_) {
      return getPermission();
    }
  }

  async function deliverNative(title, body, opts = {}) {
    if (getPermission() !== "granted") return false;
    const payload = {
      body: body || "",
      icon: "./icons/notesy-logo.png?v=12",
      badge: "./icons/notesy-logo.png?v=12",
      tag: opts.tag || "notesy-" + Date.now(),
      renotify: true,
      data: { route: opts.route || "home" },
      vibrate: [140, 60, 140]
    };

    try {
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && typeof reg.showNotification === "function") {
          await reg.showNotification(title, payload);
          return true;
        }
      }
    } catch (_) {}

    try {
      const n = new Notification(title, payload);
      n.onclick = () => {
        window.focus();
        if (opts.route && appApi) appApi.navigate(opts.route);
        n.close();
      };
      return true;
    } catch (_) {
      return false;
    }
  }

  function showInAppBanner(item) {
    let host = document.getElementById("notif-banner-host");
    if (!host) {
      host = document.createElement("div");
      host.id = "notif-banner-host";
      host.className = "notif-banner-host";
      document.body.appendChild(host);
    }

    const card = document.createElement("div");
    card.className = "notif-banner";
    card.innerHTML = `
      <div class="notif-banner-icon">🔔</div>
      <div class="notif-banner-copy">
        <strong>${esc(item.title)}</strong>
        <p>${esc(item.body)}</p>
      </div>
      <div class="notif-banner-actions">
        ${item.route ? `<button type="button" class="pill-btn brand" data-nb-open style="padding:5px 10px;font-size:11px;">Buka</button>` : ""}
        <button type="button" class="pill-btn" data-nb-snooze style="padding:5px 9px;font-size:11px;">+10m</button>
        <button type="button" class="notif-banner-close" data-nb-close aria-label="Tutup">×</button>
      </div>
    `;

    const dismiss = () => {
      card.classList.add("leaving");
      setTimeout(() => card.remove(), 220);
    };

    card.querySelector("[data-nb-open]")?.addEventListener("click", () => {
      dismiss();
      if (item.route && appApi) appApi.navigate(item.route);
    });
    card.querySelector("[data-nb-snooze]")?.addEventListener("click", () => {
      dismiss();
      scheduleCustomReminder({
        title: item.title,
        body: item.body,
        delaySeconds: 600,
        route: item.route || "home"
      });
      appApi?.toast("⏰ Ditunda 10 menit");
    });
    card.querySelector("[data-nb-close]")?.addEventListener("click", dismiss);

    host.innerHTML = "";
    host.appendChild(card);
    clearTimeout(bannerTimeout);
    bannerTimeout = setTimeout(dismiss, 7500);
  }

  function fire({ title, body, route = "home", tag, skipLog = false, force = false }) {
    const Store = window.Notesy.Store;
    const st = Store?.get();
    const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });

    if (!skipLog && Store) {
      Store.update(s => {
        if (!s.notifications) s.notifications = { enabled: true, deadlines: true, schedule: true, mealsWater: true, sound: true, customReminders: [], log: [], notifiedKeys: {} };
        s.notifications.log.unshift({
          id: "nl" + Date.now() + Math.floor(Math.random() * 100),
          title,
          body,
          route,
          timeLabel: nowTime,
          createdAt: new Date().toISOString(),
          read: false
        });
        if (s.notifications.log.length > 40) s.notifications.log = s.notifications.log.slice(0, 40);
      });
    }

    // Focus Mode silences popups & chime while still recording alerts in the inbox
    const focusSilence = Boolean(st?.preferences?.focusMode) && !force;
    if (!focusSilence) {
      playChime();
      showInAppBanner({ title, body, route });
      deliverNative(title, body, { route, tag });
    }
    updateBellBadges();
  }

  function scheduleCustomReminder({ title, body = "Pengingat dari Notesy", delaySeconds, fireAtISO, route = "home" }) {
    const Store = window.Notesy.Store;
    const fireAt = fireAtISO ? new Date(fireAtISO) : new Date(Date.now() + Math.max(1, Number(delaySeconds || 5)) * 1000);
    const rem = {
      id: "rem" + Date.now() + Math.floor(Math.random() * 1000),
      title: String(title || "Pengingat Notesy").trim(),
      body: String(body || "").trim(),
      fireAtISO: fireAt.toISOString(),
      route,
      fired: false
    };
    Store.update(s => {
      if (!s.notifications.customReminders) s.notifications.customReminders = [];
      s.notifications.customReminders.unshift(rem);
    });
    armTimeoutForReminder(rem);
    return rem;
  }

  function armTimeoutForReminder(rem) {
    if (!rem || rem.fired) return;
    if (activeTimeouts.has(rem.id)) {
      clearTimeout(activeTimeouts.get(rem.id));
      activeTimeouts.delete(rem.id);
    }
    const ms = new Date(rem.fireAtISO).getTime() - Date.now();
    if (ms <= 0) {
      triggerCustomReminder(rem.id);
      return;
    }
    if (ms <= 3600000) { // arm precise timer within 1 hour
      const tid = setTimeout(() => {
        activeTimeouts.delete(rem.id);
        triggerCustomReminder(rem.id);
      }, ms);
      activeTimeouts.set(rem.id, tid);
    }
  }

  function triggerCustomReminder(id) {
    const Store = window.Notesy.Store;
    const st = Store.get();
    const rem = (st.notifications?.customReminders || []).find(r => r.id === id);
    if (!rem || rem.fired) return;
    Store.update(s => {
      const target = (s.notifications.customReminders || []).find(r => r.id === id);
      if (target) target.fired = true;
    });
    fire({
      title: rem.title,
      body: rem.body || "Waktunya cek pengingatmu di Notesy!",
      route: rem.route || "home",
      tag: "notesy-rem-" + rem.id
    });
  }

  function markNotified(key) {
    const Store = window.Notesy.Store;
    Store.update(s => {
      if (!s.notifications.notifiedKeys) s.notifications.notifiedKeys = {};
      s.notifications.notifiedKeys[key] = Date.now();
      // Prune keys older than 7 days
      const cutoff = Date.now() - 7 * 86400000;
      Object.keys(s.notifications.notifiedKeys).forEach(k => {
        if (s.notifications.notifiedKeys[k] < cutoff) delete s.notifications.notifiedKeys[k];
      });
    }, { skipCloudPush: true });
  }

  function hasNotified(key) {
    const keys = window.Notesy.Store?.get()?.notifications?.notifiedKeys || {};
    return Boolean(keys[key]);
  }

  function checkScheduledAlerts() {
    const Store = window.Notesy.Store;
    if (!Store) return;
    const st = Store.get();
    const cfg = st.notifications || {};
    if (cfg.enabled === false) return;

    const now = new Date();
    const todayISO = getTodayISO();
    const nowMins = now.getHours() * 60 + now.getMinutes();

    // 1. Custom Reminders
    (cfg.customReminders || []).forEach(rem => {
      if (!rem.fired) {
        if (Date.now() >= new Date(rem.fireAtISO).getTime()) {
          triggerCustomReminder(rem.id);
        } else {
          armTimeoutForReminder(rem);
        }
      }
    });

    // 2. Deadlines Reminders
    if (cfg.deadlines !== false) {
      (st.deadlines || []).filter(d => !d.done && d.remind !== false).forEach(d => {
        const diff = getDaysUntil(d.deadline);
        if (diff === null) return;
        if (diff < 0) {
          const key = `dl-over-${d.id}-${todayISO}`;
          if (!hasNotified(key)) {
            markNotified(key);
            fire({
              title: `⚠️ Deadline Terlewat: ${d.title}`,
              body: `Jatuh tempo ${d.deadline} (${d.area}). Segera selesaikan atau perbarui tanggalnya.`,
              route: "checkin",
              tag: key
            });
          }
        } else if (diff === 0) {
          const [rh, rm] = (d.remindTime || "08:00").split(":").map(Number);
          const targetMins = (Number.isFinite(rh) ? rh : 8) * 60 + (Number.isFinite(rm) ? rm : 0);
          const key = `dl-today-${d.id}-${todayISO}`;
          if (nowMins >= targetMins && !hasNotified(key)) {
            markNotified(key);
            fire({
              title: `⏰ Deadline Hari Ini: ${d.title}`,
              body: `${d.priority} • ${d.area}${d.nextAction ? " — " + d.nextAction : ""}`,
              route: "checkin",
              tag: key
            });
          }
        } else if (diff === 1) {
          const key = `dl-h1-${d.id}-${todayISO}`;
          if (nowMins >= 8 * 60 && !hasNotified(key)) {
            markNotified(key);
            fire({
              title: `📌 Besok Deadline: ${d.title}`,
              body: `Jatuh tempo besok (${d.deadline}) • ${d.area}. Yuk cicil hari ini!`,
              route: "checkin",
              tag: key
            });
          }
        }
      });
    }

    // 3. Today's Timeline Blocks (10 mins before & at start time)
    if (cfg.schedule !== false) {
      const items = Store.getTimelineItems().filter(i => !i.done);
      items.forEach(item => {
        const startMins = Math.round(item.startHour * 60);
        const delta = startMins - nowMins;
        if (delta > 0 && delta <= 10) {
          const key = `tl-pre-${item.id}-${todayISO}-${startMins}`;
          if (!hasNotified(key)) {
            markNotified(key);
            fire({
              title: `⏳ ${delta} menit lagi: ${item.title}`,
              body: `Mulai pukul ${item.timeLabel}${item.subtitle ? " • " + item.subtitle : ""}`,
              route: "schedule",
              tag: key
            });
          }
        } else if (delta <= 0 && delta >= -2) {
          const key = `tl-now-${item.id}-${todayISO}-${startMins}`;
          if (!hasNotified(key)) {
            markNotified(key);
            fire({
              title: `🚀 Waktunya: ${item.title}`,
              body: `Blok jadwal pukul ${item.timeLabel} sudah dimulai.`,
              route: "home",
              tag: key
            });
          }
        }
      });
      // 3b. Daily Check-in timed activities (e.g., 06.30, 19.30)
      if (st.checkin && typeof Store.getCheckinDayView === "function") {
        const dayView = Store.getCheckinDayView(todayISO);
        const activeMode = dayView.mode || st.checkin.mode || "good";
        const planList = (dayView.plans && dayView.plans[activeMode]) || [];
        planList.filter(item => item && !item.done).forEach(item => {
          const m = String(item.time || "").match(/\b(\d{1,2})[.:](\d{2})\b/);
          if (!m) return;
          const hh = Number(m[1]);
          const mm = Number(m[2]);
          if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return;
          const startMins = hh * 60 + mm;
          const delta = startMins - nowMins;
          if (delta <= 0 && delta >= -2) {
            const key = `ci-${item.id}-${todayISO}-${startMins}`;
            if (!hasNotified(key)) {
              markNotified(key);
              fire({
                title: `✨ Check-in (${item.time})`,
                body: item.text || "Waktunya aktivitas terjadwalmu!",
                route: "checkin",
                tag: key
              });
            }
          }
        });
      }
    }

    // 4. Healthy Meal Schedule & Water Reminder
    if (cfg.mealsWater !== false) {
      (st.nutrition?.meals || []).filter(m => !m.done).forEach(m => {
        const [mh, mm] = (m.time || "").split(":").map(Number);
        if (!Number.isFinite(mh)) return;
        const mealMins = mh * 60 + (mm || 0);
        const passed = nowMins - mealMins;
        if (passed >= 0 && passed <= 15) {
          const key = `meal-${m.id}-${todayISO}`;
          if (!hasNotified(key)) {
            markNotified(key);
            fire({
              title: `🥗 Jadwal ${m.slot} (${m.time})`,
              body: `Rekomendasi sehat: ${m.title}`,
              route: "home",
              tag: key
            });
          }
        }
      });

      if (now.getHours() >= 14 && (st.water?.glasses || 0) < Math.ceil((st.water?.goal || 8) / 2)) {
        const key = `water-afternoon-${todayISO}`;
        if (!hasNotified(key)) {
          markNotified(key);
          fire({
            title: "💧 Pengingat Minum Air",
            body: `Kamu baru minum ${st.water.glasses}/${st.water.goal} gelas hari ini. Yuk tambah 1 gelas!`,
            route: "home",
            tag: key
          });
        }
      }
    }
  }

  function getUnreadCount() {
    const log = window.Notesy.Store?.get()?.notifications?.log || [];
    return log.filter(x => !x.read).length;
  }

  function updateBellBadges() {
    const unread = getUnreadCount();
    const urgentDeadlines = (window.Notesy.Store?.get()?.deadlines || []).filter(d => {
      if (d.done) return false;
      const days = getDaysUntil(d.deadline);
      return days !== null && days <= 3;
    }).length;
    const totalBadge = unread || urgentDeadlines;
    document.querySelectorAll("[data-notif-badge]").forEach(dot => {
      if (totalBadge > 0) {
        dot.style.display = "grid";
        dot.textContent = totalBadge > 9 ? "9+" : String(totalBadge);
      } else {
        dot.style.display = "none";
      }
    });
  }

  function buildLiveSummary(state) {
    const items = [];
    const activeDl = (state.deadlines || [])
      .filter(d => !d.done)
      .slice()
      .sort((a, b) => (a.deadline || "9999").localeCompare(b.deadline || "9999"));

    activeDl.slice(0, 3).forEach(d => {
      const cd = formatCountdown(d.deadline);
      items.push({
        badge: cd.label,
        tone: cd.tone,
        title: `Deadline: ${d.title}`,
        body: `${d.priority} • ${d.area} • ${d.deadline}${d.remind === false ? " (muted)" : " • 🔔 Aktif"}`,
        route: "checkin"
      });
    });

    const nextBlock = window.Notesy.Store.getTimelineItems().find(i => !i.done);
    if (nextBlock) {
      items.push({
        badge: nextBlock.timeLabel,
        tone: "upcoming",
        title: `Jadwal Berikutnya: ${nextBlock.title}`,
        body: `${nextBlock.subtitle || "Timeline hari ini"} — pengingat otomatis 10 menit sebelum mulai.`,
        route: "schedule"
      });
    }

    const nextMeal = (state.nutrition?.meals || []).find(m => !m.done);
    if (nextMeal) {
      items.push({
        badge: nextMeal.time,
        tone: "calm",
        title: `Jadwal ${nextMeal.slot}`,
        body: `${nextMeal.title} (~${nextMeal.kcal} kkal • ${nextMeal.protein}g protein)`,
        route: "home"
      });
    }
    return items;
  }

  function openCenter(app) {
    const Store = window.Notesy.Store;
    const state = Store.get();
    const cfg = state.notifications;
    const perm = getPermission();
    const iosTab = isIOSBrowserTab();
    const signedIn = Boolean(window.Notesy.Cloud?.getStatus()?.signedIn);
    const liveSummary = buildLiveSummary(state);
    const pendingCustom = (cfg.customReminders || []).filter(r => !r.fired);

    // Mark log items read when opening center
    Store.update(s => {
      (s.notifications.log || []).forEach(x => { x.read = true; });
    }, { skipCloudPush: true });
    updateBellBadges();

    if (perm === "granted" && signedIn && !pushSubscribed) {
      syncPushSubscription(false);
    }

    const permBanner = perm === "granted"
      ? (signedIn
        ? `<div class="notif-perm-card ok">
             <div>
               <strong>📡 Background Push Aktif (On-Time!)</strong>
               <span>Notifikasi jadwal, check-in, makan & deadline tetap masuk walau web/tab ditutup.</span>
             </div>
             <button type="button" class="pill-btn brand" id="notif-test-bg" style="font-size:11px;flex-shrink:0;">Tes Push</button>
           </div>`
        : `<div class="notif-perm-card ok">
             <div>
               <strong>✅ Notifikasi Browser Aktif</strong>
               <span>Login di menu Account agar pengingat tetap terkirim walau web ditutup (Background Push).</span>
             </div>
             <button type="button" class="pill-btn" id="notif-go-account" style="font-size:11px;flex-shrink:0;">Account</button>
           </div>`)
      : perm === "denied"
      ? `<div class="notif-perm-card warn">
           <div><strong>⚠️ Izin Browser Diblokir</strong><span>Aktifkan lewat ikon gembok/Site Settings browser. Notifikasi in-app + chime tetap aktif!</span></div>
         </div>`
      : iosTab
      ? `<div class="notif-perm-card info">
           <div><strong>📱 Mode Browser iOS/iPadOS</strong><span>Untuk Background Push saat aplikasi ditutup di iPhone/iPad, tap Share → Add to Home Screen, lalu aktifkan notifikasi.</span></div>
           ${isSupported() ? `<button type="button" class="pill-btn brand" id="notif-req-perm" style="font-size:11px;">Aktifkan</button>` : ""}
         </div>`
      : `<div class="notif-perm-card info">
           <div><strong>🔔 Aktifkan Notifikasi & Background Push</strong><span>Terima pengingat deadline, jadwal & check-in on-time bahkan saat web ditutup.</span></div>
           <button type="button" class="pill-btn brand" id="notif-req-perm" style="font-size:11.5px;">Aktifkan</button>
         </div>`;

    const nextClockDate = new Date(Date.now() + 15 * 60000);
    const defaultClockVal = `${String(nextClockDate.getHours()).padStart(2, "0")}:${String(nextClockDate.getMinutes()).padStart(2, "0")}`;

    app.openModal(`
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
        <div>
          <h3 style="font-size:18px;font-weight:800;line-height:1.15;">Pusat Notifikasi & Pengingat</h3>
          <span style="font-size:11.5px;color:var(--text-secondary);">On-Time • ${Store.formatFullDateID()} • ${Store.formatTimeNow()}</span>
        </div>
        <button type="button" class="icon-btn" id="notif-close" style="width:34px;height:34px;">${window.Notesy.Icons.get("close", 16)}</button>
      </div>

      ${permBanner}

      <div style="display:flex;gap:7px;flex-wrap:wrap;margin:10px 0 12px;">
        <button type="button" class="pill-btn brand" id="notif-test-now" style="font-size:11.5px;">🔔 Tes Notifikasi Sekarang</button>
        <button type="button" class="pill-btn" id="notif-test-5s" style="font-size:11.5px;">⏱️ Tes Delay 5 Detik</button>
      </div>

      <div class="notif-toggles-grid">
        <button type="button" class="pill-btn ${cfg.deadlines !== false ? "active-chip" : ""}" data-ntog="deadlines" style="font-size:11px;justify-content:flex-start;">
          ${cfg.deadlines !== false ? "✓" : "○"} Deadline
        </button>
        <button type="button" class="pill-btn ${cfg.schedule !== false ? "active-chip" : ""}" data-ntog="schedule" style="font-size:11px;justify-content:flex-start;">
          ${cfg.schedule !== false ? "✓" : "○"} Jadwal & Check-in
        </button>
        <button type="button" class="pill-btn ${cfg.mealsWater !== false ? "active-chip" : ""}" data-ntog="mealsWater" style="font-size:11px;justify-content:flex-start;">
          ${cfg.mealsWater !== false ? "✓" : "○"} Makan & Air
        </button>
        <button type="button" class="pill-btn ${cfg.sound !== false ? "active-chip" : ""}" data-ntog="sound" style="font-size:11px;justify-content:flex-start;">
          ${cfg.sound !== false ? "✓" : "○"} Suara Chime
        </button>
      </div>

      <!-- Quick Custom Reminder Creator (Exact Clock Time OR Countdown) -->
      <form id="notif-custom-form" class="notif-quick-form">
        <strong style="font-size:12.5px;display:block;margin-bottom:7px;">⏰ Buat Pengingat Cepat (Jalan walau web ditutup)</strong>
        <div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:7px;">
          <input id="notif-rem-title" class="mini-input" style="flex:1;min-width:150px;" placeholder="Contoh: Belajar Inggris / Minum vitamin..." required />
        </div>
        <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">
          <select id="notif-rem-mode" class="mini-input" style="width:128px;">
            <option value="time" selected>Jam spesifik</option>
            <option value="delay">Hitung mundur</option>
          </select>
          <input id="notif-rem-clock" type="time" class="mini-input" value="${defaultClockVal}" style="width:120px;" />
          <select id="notif-rem-delay" class="mini-input" style="width:128px;display:none;">
            <option value="10">10 detik lagi</option>
            <option value="60" selected>1 menit lagi</option>
            <option value="300">5 menit lagi</option>
            <option value="900">15 menit lagi</option>
            <option value="1800">30 menit lagi</option>
            <option value="3600">1 jam lagi</option>
          </select>
          <button type="submit" class="pill-btn brand" style="padding:7px 14px;margin-left:auto;">Setel</button>
        </div>
      </form>

      ${pendingCustom.length ? `
        <div style="margin-top:12px;">
          <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);margin-bottom:6px;">Pengingat Terjadwal (${pendingCustom.length})</div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${pendingCustom.map(r => {
              const tLabel = new Date(r.fireAtISO).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
              return `
                <div class="notif-item-row">
                  <div style="flex:1;min-width:0;">
                    <strong style="font-size:12.5px;display:block;">⏰ ${esc(r.title)}</strong>
                    <span style="font-size:11px;color:var(--text-secondary);">Aktif pukul ${tLabel}</span>
                  </div>
                  <button type="button" class="section-link" data-rem-del="${r.id}" style="font-size:11px;">Batal</button>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      ` : ""}

      <div style="margin-top:14px;">
        <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);margin-bottom:6px;">Pengingat Aktif Berikutnya</div>
        <div style="display:flex;flex-direction:column;gap:7px;">
          ${liveSummary.length ? liveSummary.map(it => `
            <button type="button" class="notif-item-row" data-notif-jump="${it.route}" style="text-align:left;width:100%;">
              <div style="flex:1;min-width:0;">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <strong style="font-size:12.5px;">${esc(it.title)}</strong>
                  <span class="dl-cd-pill tone-${it.tone}">${esc(it.badge)}</span>
                </div>
                <span style="font-size:11.5px;color:var(--text-secondary);display:block;margin-top:2px;">${esc(it.body)}</span>
              </div>
            </button>
          `).join("") : `<p style="font-size:12px;color:var(--text-secondary);">Semua jadwal & deadline aman hari ini ✨</p>`}
        </div>
      </div>

      ${(cfg.log || []).length ? `
        <div style="margin-top:14px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
            <span style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);">Riwayat Terkirim (${cfg.log.length})</span>
            <button type="button" class="section-link" id="notif-clear-log" style="font-size:11px;">Bersihkan</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;max-height:170px;overflow-y:auto;">
            ${cfg.log.slice(0, 12).map(l => `
              <button type="button" class="notif-item-row" data-notif-jump="${l.route || "home"}" style="text-align:left;width:100%;">
                <div style="flex:1;min-width:0;">
                  <div style="display:flex;justify-content:space-between;gap:8px;">
                    <strong style="font-size:12px;">${esc(l.title)}</strong>
                    <span style="font-size:10.5px;color:var(--text-muted);flex-shrink:0;">${esc(l.timeLabel)}</span>
                  </div>
                  <span style="font-size:11px;color:var(--text-secondary);">${esc(l.body)}</span>
                </div>
              </button>
            `).join("")}
          </div>
        </div>
      ` : ""}
    `, (mEl) => {
      mEl.querySelector("#notif-close")?.addEventListener("click", () => app.closeModal());

      mEl.querySelector("#notif-go-account")?.addEventListener("click", () => {
        app.closeModal();
        app.navigate("profile");
      });

      mEl.querySelector("#notif-req-perm")?.addEventListener("click", async () => {
        await requestPermission();
        openCenter(app);
      });

      mEl.querySelector("#notif-test-bg")?.addEventListener("click", async () => {
        app.toast("📡 Mengirim Background Push dari server...");
        await syncPushSubscription(false);
        const res = await window.Notesy.Cloud?.triggerBackgroundPushTest?.();
        if (res && res.ok) {
          app.toast("✅ Background Push terkirim ke perangkatmu!");
        } else {
          app.toast(res?.message || "Pastikan izin notifikasi aktif & coba lagi.");
        }
      });

      mEl.querySelector("#notif-test-now")?.addEventListener("click", async () => {
        if (getPermission() === "default") {
          try { await Notification.requestPermission(); await syncPushSubscription(false); } catch (_) {}
        }
        const activeDl = (Store.get().deadlines || []).find(d => !d.done);
        fire({
          title: activeDl ? `🔔 Pengingat: ${activeDl.title}` : "🔔 Tes Notifikasi Notesy Berhasil!",
          body: activeDl
            ? `Deadline ${activeDl.deadline} (${formatCountdown(activeDl.deadline).label}) • Notifikasi aktif & berfungsi!`
            : "Notifikasi perangkat, banner in-app, dan suara chime berfungsi normal.",
          route: activeDl ? "checkin" : "home",
          tag: "notesy-test-" + Date.now()
        });
        openCenter(app);
      });

      mEl.querySelector("#notif-test-5s")?.addEventListener("click", async () => {
        if (getPermission() === "default") {
          try { await Notification.requestPermission(); await syncPushSubscription(false); } catch (_) {}
        }
        scheduleCustomReminder({
          title: "⏱️ Pengingat 5 Detik Notesy!",
          body: "Notifikasi terjadwal benar-benar berjalan otomatis 🎉",
          delaySeconds: 5,
          route: "home"
        });
        app.toast("⏱️ Pengingat disetel! Akan muncul dalam 5 detik...");
        openCenter(app);
      });

      mEl.querySelectorAll("[data-ntog]").forEach(btn => {
        btn.addEventListener("click", () => {
          const key = btn.dataset.ntog;
          Store.update(s => {
            s.notifications[key] = s.notifications[key] === false;
          });
          openCenter(app);
        });
      });

      const modeSel = mEl.querySelector("#notif-rem-mode");
      const clockInp = mEl.querySelector("#notif-rem-clock");
      const delaySel = mEl.querySelector("#notif-rem-delay");
      modeSel?.addEventListener("change", () => {
        const isTime = modeSel.value === "time";
        if (clockInp) clockInp.style.display = isTime ? "" : "none";
        if (delaySel) delaySel.style.display = isTime ? "none" : "";
      });

      mEl.querySelector("#notif-custom-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = mEl.querySelector("#notif-rem-title").value.trim();
        if (!title) return;
        if (getPermission() === "default") {
          try { await Notification.requestPermission(); await syncPushSubscription(false); } catch (_) {}
        }
        if (modeSel && modeSel.value === "time" && clockInp && clockInp.value) {
          const [hh, mm] = clockInp.value.split(":").map(Number);
          const target = new Date();
          target.setHours(hh, mm, 0, 0);
          if (target.getTime() <= Date.now()) {
            target.setDate(target.getDate() + 1); // tomorrow if time already passed today
          }
          scheduleCustomReminder({
            title,
            body: `Pengingat terjadwal pukul ${clockInp.value} dari Notesy.`,
            fireAtISO: target.toISOString(),
            route: "home"
          });
          app.toast(`⏰ Pengingat "${title}" disetel pukul ${clockInp.value}!`);
        } else {
          const delaySec = Number(delaySel?.value || 60);
          scheduleCustomReminder({
            title,
            body: "Pengingat terjadwal yang kamu buat di Notesy.",
            delaySeconds: delaySec,
            route: "home"
          });
          app.toast(`⏰ Pengingat "${title}" aktif!`);
        }
        window.Notesy.Cloud?.pushNow?.();
        openCenter(app);
      });

      mEl.querySelectorAll("[data-rem-del]").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.remDel;
          if (activeTimeouts.has(id)) {
            clearTimeout(activeTimeouts.get(id));
            activeTimeouts.delete(id);
          }
          Store.update(s => {
            s.notifications.customReminders = (s.notifications.customReminders || []).filter(r => r.id !== id);
          });
          window.Notesy.Cloud?.pushNow?.();
          app.toast("Pengingat dibatalkan");
          openCenter(app);
        });
      });

      mEl.querySelector("#notif-clear-log")?.addEventListener("click", () => {
        Store.update(s => { s.notifications.log = []; });
        openCenter(app);
      });

      mEl.querySelectorAll("[data-notif-jump]").forEach(btn => {
        btn.addEventListener("click", () => {
          const dest = btn.dataset.notifJump;
          app.closeModal();
          if (dest) app.navigate(dest);
        });
      });
    });
  }

  function init(api) {
    appApi = api;
    // Listen for SW notificationclick navigation messages
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("message", (event) => {
        if (event.data?.type === "NOTESY_NAVIGATE" && event.data.route && appApi) {
          appApi.navigate(event.data.route);
        }
      });
    }

    // Arm existing pending custom reminders
    const pending = window.Notesy.Store?.get()?.notifications?.customReminders || [];
    pending.forEach(r => { if (!r.fired) armTimeoutForReminder(r); });

    // Auto-sync Background Push subscription if already granted
    if (getPermission() === "granted") {
      syncPushSubscription(false);
    }

    // Initial check shortly after startup + regular 15s polling
    setTimeout(() => {
      checkScheduledAlerts();
      updateBellBadges();
    }, 2000);

    if (pollTimer) clearInterval(pollTimer);
    pollTimer = setInterval(() => {
      checkScheduledAlerts();
      updateBellBadges();
    }, 15000);

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        checkScheduledAlerts();
        updateBellBadges();
        if (getPermission() === "granted") syncPushSubscription(false);
      }
    });
  }

  return {
    init,
    fire,
    requestPermission,
    getPermission,
    syncPushSubscription,
    scheduleCustomReminder,
    checkScheduledAlerts,
    openCenter,
    updateBellBadges,
    getUnreadCount,
    getDaysUntil,
    formatCountdown,
    playChime
  };
})();
