/* Notesy Supabase Auth & Realtime Cloud Sync
   Uses public Project URL + Publishable Key (protected by Postgres RLS per authenticated user) */
window.Notesy = window.Notesy || {};

window.Notesy.Cloud = (() => {
  const SUPABASE_URL = "https://eerypjzbxgxhpmgroqjq.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_x494V9SM4eHk5mbav4m38Q_BVU44qeG";

  let client = null;
  let currentUser = null;
  let syncStatus = "local"; // "local" | "syncing" | "synced" | "error"
  let syncError = "";
  let pushTimer = null;
  let realtimeChannel = null;
  let lastLocalPushAt = 0;
  let listeners = [];

  function initClient() {
    if (client) return client;
    if (window.supabase && typeof window.supabase.createClient === "function") {
      client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      });
    }
    return client;
  }

  function notify() {
    const info = getStatus();
    listeners.forEach(fn => { try { fn(info); } catch (_) {} });
  }

  function onStatusChange(fn) {
    listeners.push(fn);
    return () => { listeners = listeners.filter(x => x !== fn); };
  }

  function getStatus() {
    return {
      ready: Boolean(initClient()),
      user: currentUser,
      signedIn: Boolean(currentUser),
      status: syncStatus,
      error: syncError
    };
  }

  /* Strip transient fields before saving to cloud */
  function buildCloudPayload(state) {
    const clone = JSON.parse(JSON.stringify(state));
    if (clone.pomodoro) clone.pomodoro.running = false;
    delete clone.mobilePreview;
    return clone;
  }

  async function pullOrSeedWorkspace(user) {
    const sb = initClient();
    if (!sb || !user) return;
    syncStatus = "syncing";
    syncError = "";
    notify();

    try {
      const { data, error } = await sb
        .from("notesy_workspaces")
        .select("state, updated_at")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;

      const { Store } = window.Notesy;
      if (data && data.state && Object.keys(data.state).length > 0) {
        Store.replaceFromCloud(data.state, user);
      } else {
        // First time this account connects:
        // If local workspace already belongs to this same email (or has no prior owner), migrate it;
        // otherwise start this new user with a clean generic default workspace (never leak another user's data).
        const curLocal = Store.get();
        const localEmail = (curLocal.user?.email || "").trim().toLowerCase();
        const authEmail = (user.email || "").trim().toLowerCase();
        const isDifferentUser = Boolean(localEmail && authEmail && localEmail !== authEmail);
        const displayName = user.user_metadata?.full_name || (!isDifferentUser && curLocal.user?.name) || "Notesy User";

        if (isDifferentUser) {
          Store.createFreshWorkspace({ name: displayName, email: user.email || "", loggedIn: true });
        } else {
          Store.update(s => {
            s.loggedIn = true;
            if (user.email) s.user.email = user.email;
            if (user.user_metadata?.full_name) s.user.name = user.user_metadata.full_name;
          }, { skipCloudPush: true });
        }
        await pushNow();
      }

      // Ensure profile row exists
      const cur = Store.get();
      await sb.from("profiles").upsert({
        id: user.id,
        full_name: cur.user.name || "Notesy User",
        email: user.email || cur.user.email,
        phone: cur.user.phone || "",
        bio: cur.user.bio || "",
        theme: cur.theme === "light" ? "light" : "dark"
      }, { onConflict: "id" });

      syncStatus = "synced";
      notify();
      subscribeRealtime(user);
    } catch (err) {
      syncStatus = "error";
      syncError = err?.message || "Gagal sinkron ke Supabase";
      notify();
    }
  }

  async function pushNow(force = false) {
    const sb = initClient();
    const { Store } = window.Notesy;
    if (!sb || !currentUser) return false;
    if (!force && Store.get().preferences?.autoSync === false) return false;

    syncStatus = "syncing";
    syncError = "";
    notify();

    try {
      const state = Store.get();
      const payload = buildCloudPayload(state);
      lastLocalPushAt = Date.now();

      const { error } = await sb
        .from("notesy_workspaces")
        .upsert({
          user_id: currentUser.id,
          state: payload
        }, { onConflict: "user_id" });

      if (error) throw error;

      await sb.from("profiles").upsert({
        id: currentUser.id,
        full_name: state.user.name || "Notesy User",
        email: currentUser.email || state.user.email,
        phone: state.user.phone || "",
        bio: state.user.bio || "",
        theme: state.theme === "light" ? "light" : "dark"
      }, { onConflict: "id" });

      syncStatus = "synced";
      notify();
      return true;
    } catch (err) {
      syncStatus = "error";
      syncError = err?.message || "Gagal menyimpan ke cloud";
      notify();
      return false;
    }
  }

  function schedulePush() {
    if (!currentUser) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => { pushNow(); }, 750);
  }

  function subscribeRealtime(user) {
    const sb = initClient();
    if (!sb || !user) return;
    if (realtimeChannel) {
      try { sb.removeChannel(realtimeChannel); } catch (_) {}
      realtimeChannel = null;
    }
    realtimeChannel = sb
      .channel(`notesy-ws-${user.id}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "notesy_workspaces", filter: `user_id=eq.${user.id}` },
        (payload) => {
          // Ignore echo from our own recent push
          if (Date.now() - lastLocalPushAt < 1800) return;
          if (payload?.new?.state) {
            window.Notesy.Store.replaceFromCloud(payload.new.state, user);
            syncStatus = "synced";
            notify();
          }
        }
      )
      .subscribe();
  }

  async function init() {
    const sb = initClient();
    if (!sb) {
      syncStatus = "local";
      notify();
      return;
    }

    const { data } = await sb.auth.getSession();
    if (data?.session?.user) {
      currentUser = data.session.user;
      await pullOrSeedWorkspace(currentUser);
    } else {
      window.Notesy.Store.update(s => { s.loggedIn = false; }, { skipCloudPush: true });
      syncStatus = "local";
      notify();
    }

    sb.auth.onAuthStateChange(async (event, session) => {
      const nextUser = session?.user || null;
      const changed = nextUser?.id !== currentUser?.id;
      currentUser = nextUser;
      if (currentUser && (changed || event === "SIGNED_IN")) {
        await pullOrSeedWorkspace(currentUser);
      } else if (!currentUser) {
        if (realtimeChannel) {
          try { sb.removeChannel(realtimeChannel); } catch (_) {}
          realtimeChannel = null;
        }
        syncStatus = "local";
        syncError = "";
        notify();
      }
    });
  }

  async function signUp({ email, password, fullName }) {
    const sb = initClient();
    if (!sb) throw new Error("Supabase SDK belum termuat (cek koneksi internet).");
    const redirectUrl = window.location.origin + window.location.pathname;
    const { data, error } = await sb.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: { full_name: fullName }
      }
    });
    if (error) throw error;
    if (data.session?.user) {
      currentUser = data.session.user;
      window.Notesy.Store.createFreshWorkspace({ name: fullName || "Notesy User", email, loggedIn: true });
      await pushNow();
      subscribeRealtime(currentUser);
    }
    return {
      user: data.user,
      needsEmailConfirm: Boolean(data.user && !data.session)
    };
  }

  async function resendConfirmation(email) {
    const sb = initClient();
    if (!sb) throw new Error("Supabase SDK belum termuat (cek koneksi internet).");
    const redirectUrl = window.location.origin + window.location.pathname;
    const { error } = await sb.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: redirectUrl }
    });
    if (error) throw error;
  }

  async function signIn({ email, password }) {
    const sb = initClient();
    if (!sb) throw new Error("Supabase SDK belum termuat (cek koneksi internet).");
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
    currentUser = data.user;
    await pullOrSeedWorkspace(currentUser);
    return data.user;
  }

  async function resetPassword(email) {
    const sb = initClient();
    if (!sb) throw new Error("Supabase SDK belum termuat.");
    const { error } = await sb.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + window.location.pathname
    });
    if (error) throw error;
  }

  async function signOut() {
    const sb = initClient();
    clearTimeout(pushTimer);
    if (realtimeChannel && sb) {
      try { sb.removeChannel(realtimeChannel); } catch (_) {}
      realtimeChannel = null;
    }
    if (sb) await sb.auth.signOut();
    currentUser = null;
    syncStatus = "local";
    syncError = "";
    window.Notesy.Store.reset({ loggedIn: false, skipCloudPush: true });
    notify();
  }

  async function savePushSubscription(subJson, timezone, tzOffsetMin, enabled = true) {
    const sb = initClient();
    if (!sb || !currentUser || !subJson || !subJson.endpoint || !subJson.keys) return false;
    try {
      const { error } = await sb
        .from("push_subscriptions")
        .upsert({
          user_id: currentUser.id,
          endpoint: subJson.endpoint,
          p256dh: subJson.keys.p256dh,
          auth: subJson.keys.auth,
          timezone: timezone || "Asia/Jakarta",
          tz_offset_min: Number.isFinite(tzOffsetMin) ? tzOffsetMin : 420,
          enabled: Boolean(enabled),
          updated_at: new Date().toISOString()
        }, { onConflict: "endpoint" });
      return !error;
    } catch (_) {
      return false;
    }
  }

  async function triggerBackgroundPushTest(payload = {}) {
    const sb = initClient();
    if (!sb || !currentUser) return { ok: false, message: "Login akun dulu di menu Account." };
    try {
      const { data } = await sb.auth.getSession();
      const token = data?.session?.access_token;
      if (!token) return { ok: false, message: "Sesi login tidak ditemukan." };
      const res = await fetch(`${SUPABASE_URL}/functions/v1/send-scheduled-push`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      return await res.json();
    } catch (err) {
      return { ok: false, message: err?.message || "Gagal menghubungi server push." };
    }
  }

  return {
    init,
    getStatus,
    onStatusChange,
    schedulePush,
    pushNow,
    pullNow: () => currentUser ? pullOrSeedWorkspace(currentUser) : Promise.resolve(),
    savePushSubscription,
    triggerBackgroundPushTest,
    signUp,
    resendConfirmation,
    signIn,
    resetPassword,
    signOut
  };
})();
