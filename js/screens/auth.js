/* Welcome, Login & Sign Up Screens — Powered by Supabase Auth + Local Demo Fallback */
window.Notesy = window.Notesy || {};
window.Notesy.Screens = window.Notesy.Screens || {};

function authRightShowcase(headline, sub) {
  const { Icons, Store } = window.Notesy;
  const isDark = Store.get().theme === "dark";
  return `
    <div class="auth-right">
      ${Icons.heroLandscape(isDark)}
      <div class="hero-overlay"></div>
      <div style="position:relative;z-index:2;max-width:440px;margin:0 auto;">
        <div class="hero-date-pill">${Icons.get("sparkle", 13)} Notesy Cloud • Supabase Sync</div>
        <h2 style="font-family:var(--font-serif);font-size:38px;font-weight:700;line-height:1.1;margin-bottom:8px;">${headline}</h2>
        <p style="font-size:13.5px;opacity:0.92;line-height:1.55;">${sub}</p>

        <div class="auth-preview-card">
          <div style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;font-weight:700;opacity:0.8;">
            <span>☁️ Synced across Laptop & Phone</span>
            <span>Real-time Cloud</span>
          </div>
          <div class="auth-preview-pills">
            <span class="auth-preview-pill" style="background:#BF2B54;">09:00 Focus Block</span>
            <span class="auth-preview-pill" style="background:#5B000A;">13:30 Study Group</span>
            <span class="auth-preview-pill" style="background:#DA6C81;">✨ Flashcards</span>
            <span class="auth-preview-pill" style="background:#DAA8B1;color:#5B000A;">💧 Daily Habits</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

window.Notesy.Screens.welcome = () => {
  const { Icons, Store } = window.Notesy;
  const interests = [
    { id: "Study & Exams", label: "I study & prep for exams", icon: "gradCap" },
    { id: "Daily Habits", label: "I track water, sleep & habits", icon: "droplet" },
    { id: "Personal Finance", label: "I track monthly budget", icon: "wallet" },
    { id: "Journaling", label: "I write daily gratitude & notes", icon: "book" }
  ];
  const selected = Store.get().user.focusInterests || ["Study & Exams", "Daily Habits"];

  return {
    hideNav: true,
    html: `
      <div class="screen full-bleed">
        <div class="auth-split">
          <div class="auth-left">
            <div style="max-width:410px;width:100%;margin:0 auto;">
              <div style="display:flex;align-items:center;gap:10px;margin-bottom:18px;">
                <div class="sb-logo">${Icons.logoMark(36)}</div>
                <strong style="font-size:17px;font-weight:700;">Notesy</strong>
              </div>
              <h1 style="font-size:32px;font-weight:700;line-height:1.15;margin-bottom:8px;">${Store.get().user.name && Store.get().user.name !== "Notesy User" ? `Hello, ${Store.get().user.name.split(" ")[0]}` : "Welcome to Notesy"}</h1>
              <p style="font-size:13.5px;color:var(--text-secondary);margin-bottom:18px;">Pick what matters most to you — Notesy syncs your workspace across laptop & phone via Supabase.</p>

              <div style="display:flex;flex-direction:column;gap:9px;margin-bottom:22px;">
                ${interests.map(it => {
                  const isOn = selected.includes(it.id);
                  return `
                    <button type="button" class="card" data-interest="${it.id}" style="padding:12px 14px;display:flex;align-items:center;gap:12px;border-color:${isOn ? "var(--rose-500)" : "var(--border-subtle)"};background:${isOn ? "var(--rose-50)" : "var(--bg-card)"};">
                      <span style="width:34px;height:34px;border-radius:11px;background:var(--rose-100);color:var(--rose-600);display:grid;place-items:center;">${Icons.get(it.icon, 17)}</span>
                      <strong style="font-size:13.5px;flex:1;text-align:left;">${it.label}</strong>
                      <span class="check-box ${isOn ? "checked" : ""}">${Icons.get("check", 13, 2.8)}</span>
                    </button>
                  `;
                }).join("")}
              </div>

              <button class="btn-primary" id="btn-get-started">
                Enter My Workspace ${Icons.get("arrowRight", 17, 2.3)}
              </button>
              <div style="text-align:center;margin-top:14px;font-size:12.5px;color:var(--text-secondary);">
                Want cloud sync across devices?
                <button id="btn-go-login" style="color:var(--rose-500);font-weight:700;margin-left:4px;">Sign In / Create Account</button>
              </div>
            </div>
          </div>
          ${authRightShowcase("A planner that knows your rhythm.", "Course schedules, auto-filled timelines, water & sleep widgets, flashcards, and personal finance — backed by Supabase Cloud.")}
        </div>
      </div>
    `,
    bind(el, app) {
      el.querySelectorAll("[data-interest]").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.interest;
          Store.update(s => {
            const list = s.user.focusInterests || [];
            s.user.focusInterests = list.includes(id) ? list.filter(x => x !== id) : [...list, id];
          });
          app.render(true);
        });
      });
      el.querySelector("#btn-get-started").addEventListener("click", () => {
        Store.update(s => { s.loggedIn = true; });
        app.toast("Welcome to your Notesy workspace!");
        app.navigate("home");
      });
      el.querySelector("#btn-go-login").addEventListener("click", () => app.navigate("login"));
    }
  };
};

window.Notesy.Screens.login = () => {
  const { Icons, Store, Cloud } = window.Notesy;
  const user = Store.get().user;
  return {
    hideNav: true,
    html: `
      <div class="screen full-bleed">
        <div class="auth-split">
          <div class="auth-left">
            <div style="max-width:390px;width:100%;margin:0 auto;">
              <button class="icon-btn" id="btn-back-welcome" style="margin-bottom:18px;" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
              <h1 style="font-size:30px;font-weight:700;margin-bottom:4px;">Welcome back</h1>
              <p style="font-size:13px;color:var(--text-secondary);margin-bottom:20px;">Sign in to sync your Notesy workspace via Supabase Cloud.</p>

              <div id="login-msg" style="display:none;margin-bottom:14px;padding:10px 12px;border-radius:12px;background:var(--rose-100);color:var(--rose-600);font-size:12px;font-weight:600;"></div>
              <button type="button" class="btn-soft" id="btn-resend-confirm" style="display:none;margin-bottom:14px;font-size:12px;">
                Kirim Ulang Email Verifikasi
              </button>

              <form id="login-form">
                <div class="field-group">
                  <label class="field-label" for="login-email">Email Address</label>
                  <div class="field-input-wrap">
                    <span style="color:var(--rose-500)">${Icons.get("mail", 17)}</span>
                    <input id="login-email" type="email" value="${user.email || ""}" placeholder="you@email.com" required />
                  </div>
                </div>

                <div class="field-group">
                  <label class="field-label" for="login-pass">Password</label>
                  <div class="field-input-wrap">
                    <span style="color:var(--rose-500)">${Icons.get("lock", 17)}</span>
                    <input id="login-pass" type="password" placeholder="Min. 6 characters" required minlength="6" />
                    <button type="button" id="toggle-pass" style="color:var(--text-muted);" aria-label="Toggle Password">
                      ${Icons.get("eye", 17)}
                    </button>
                  </div>
                </div>

                <div style="display:flex;justify-content:flex-end;margin:-4px 0 18px;">
                  <button type="button" id="btn-forgot" style="font-size:12px;font-weight:700;color:var(--rose-500);">Forgot Password?</button>
                </div>

                <button type="submit" class="btn-primary" id="btn-login-submit">Sign In with Supabase</button>
              </form>

              <button type="button" class="btn-soft" id="btn-local-demo" style="margin-top:10px;background:var(--bg-subtle);color:var(--text-secondary);">
                Continue Offline (Local Only)
              </button>

              <div style="text-align:center;margin-top:16px;font-size:12.5px;color:var(--text-secondary);">
                New to Notesy?
                <button id="btn-go-signup" style="color:var(--rose-500);font-weight:700;margin-left:4px;">Create Cloud Account</button>
              </div>
            </div>
          </div>
          ${authRightShowcase("Today, synced everywhere.", "Sign in once on laptop and phone — your courses, tasks, flashcards, and habits stay synced in real time.")}
        </div>
      </div>
    `,
    bind(el, app) {
      const msgBox = el.querySelector("#login-msg");
      const resendBtn = el.querySelector("#btn-resend-confirm");
      const showMsg = (txt, isOk = false) => {
        msgBox.style.display = "block";
        msgBox.style.background = isOk ? "var(--emerald-100)" : "var(--rose-100)";
        msgBox.style.color = isOk ? "var(--emerald-600)" : "var(--rose-600)";
        msgBox.textContent = txt;
      };

      resendBtn?.addEventListener("click", async () => {
        const email = el.querySelector("#login-email").value.trim();
        if (!email) return showMsg("Masukkan alamat email terlebih dahulu.");
        resendBtn.disabled = true;
        resendBtn.textContent = "Mengirim ulang...";
        try {
          await Cloud.resendConfirmation(email);
          showMsg("Email verifikasi baru sudah dikirim ke " + email + ". Cek Inbox atau Spam, klik link-nya, lalu Sign In lagi.", true);
          resendBtn.style.display = "none";
        } catch (err) {
          showMsg(err?.message || "Gagal mengirim ulang email verifikasi.");
        } finally {
          resendBtn.disabled = false;
          resendBtn.textContent = "Kirim Ulang Email Verifikasi";
        }
      });

      el.querySelector("#btn-back-welcome").addEventListener("click", () => app.navigate("home"));
      el.querySelector("#btn-go-signup").addEventListener("click", () => app.navigate("signup"));
      el.querySelector("#btn-local-demo").addEventListener("click", () => {
        Store.update(s => { s.loggedIn = true; });
        app.toast("Continuing in Local Mode");
        app.navigate("home");
      });

      el.querySelector("#btn-forgot").addEventListener("click", async () => {
        const email = el.querySelector("#login-email").value.trim();
        if (!email) return showMsg("Masukkan alamat email terlebih dahulu.");
        try {
          await Cloud.resetPassword(email);
          showMsg("Link reset password sudah dikirim ke " + email, true);
        } catch (err) {
          showMsg(err?.message || "Gagal mengirim email reset password.");
        }
      });

      const passInput = el.querySelector("#login-pass");
      el.querySelector("#toggle-pass").addEventListener("click", () => {
        passInput.type = passInput.type === "password" ? "text" : "password";
      });

      el.querySelector("#login-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const btn = el.querySelector("#btn-login-submit");
        const email = el.querySelector("#login-email").value.trim();
        const password = passInput.value;
        btn.disabled = true;
        btn.textContent = "Signing in...";
        msgBox.style.display = "none";
        if (resendBtn) resendBtn.style.display = "none";
        try {
          await Cloud.signIn({ email, password });
          Store.update(s => { s.loggedIn = true; s.user.email = email; }, { skipCloudPush: true });
          app.toast("☁️ Signed in & synced with Supabase!");
          app.navigate("home");
        } catch (err) {
          const msg = err?.message || "Email atau password salah.";
          if (/not confirmed/i.test(msg)) {
            showMsg("Email kamu belum dikonfirmasi. Cek Inbox/Spam Gmail untuk klik link verifikasi, atau kirim ulang di bawah.");
            if (resendBtn) resendBtn.style.display = "flex";
          } else {
            showMsg(msg);
          }
          btn.disabled = false;
          btn.textContent = "Sign In with Supabase";
        }
      });
    }
  };
};

window.Notesy.Screens.signup = () => {
  const { Icons, Store, Cloud } = window.Notesy;
  return {
    hideNav: true,
    html: `
      <div class="screen full-bleed">
        <div class="auth-split">
          <div class="auth-left">
            <div style="max-width:390px;width:100%;margin:0 auto;">
              <button class="icon-btn" id="btn-back-login" style="margin-bottom:18px;" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
              <h1 style="font-size:30px;font-weight:700;margin-bottom:4px;">Create cloud account</h1>
              <p style="font-size:13px;color:var(--text-secondary);margin-bottom:18px;">Your Notesy data will be backed up safely in Supabase.</p>

              <div id="su-msg" style="display:none;margin-bottom:14px;padding:10px 12px;border-radius:12px;background:var(--rose-100);color:var(--rose-600);font-size:12px;font-weight:600;"></div>

              <form id="signup-form">
                <div class="field-group">
                  <label class="field-label" for="su-name">Full Name</label>
                  <div class="field-input-wrap">
                    <span style="color:var(--rose-500)">${Icons.get("user", 17)}</span>
                    <input id="su-name" type="text" placeholder="Your full name" required />
                  </div>
                </div>
                <div class="field-group">
                  <label class="field-label" for="su-email">Email Address</label>
                  <div class="field-input-wrap">
                    <span style="color:var(--rose-500)">${Icons.get("mail", 17)}</span>
                    <input id="su-email" type="email" placeholder="you@email.com" required />
                  </div>
                </div>
                <div class="field-group">
                  <label class="field-label" for="su-pass">Password (min. 6 characters)</label>
                  <div class="field-input-wrap">
                    <span style="color:var(--rose-500)">${Icons.get("lock", 17)}</span>
                    <input id="su-pass" type="password" placeholder="Create a strong password" minlength="6" required />
                  </div>
                </div>
                <button type="submit" class="btn-primary" id="btn-su-submit" style="margin-top:6px;">Create Account</button>
              </form>

              <div style="text-align:center;margin-top:16px;font-size:12.5px;color:var(--text-secondary);">
                Already have an account?
                <button id="btn-to-login" style="color:var(--rose-500);font-weight:700;margin-left:4px;">Sign In</button>
              </div>
            </div>
          </div>
          ${authRightShowcase("You bring the list. Cloud keeps it safe.", "Every flashcard, schedule, habit streak, and note stays securely synced to your personal Supabase account.")}
        </div>
      </div>
    `,
    bind(el, app) {
      const msgBox = el.querySelector("#su-msg");
      const showMsg = (txt, isOk = false) => {
        msgBox.style.display = "block";
        msgBox.style.background = isOk ? "var(--emerald-100)" : "var(--rose-100)";
        msgBox.style.color = isOk ? "var(--emerald-600)" : "var(--rose-600)";
        msgBox.textContent = txt;
      };

      el.querySelector("#btn-back-login").addEventListener("click", () => app.navigate("login"));
      el.querySelector("#btn-to-login").addEventListener("click", () => app.navigate("login"));
      el.querySelector("#signup-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const btn = el.querySelector("#btn-su-submit");
        const fullName = el.querySelector("#su-name").value.trim() || "Notesy User";
        const email = el.querySelector("#su-email").value.trim();
        const password = el.querySelector("#su-pass").value;

        btn.disabled = true;
        btn.textContent = "Creating account...";
        msgBox.style.display = "none";

        try {
          const res = await Cloud.signUp({ email, password, fullName });
          if (res.needsEmailConfirm) {
            showMsg("Akun dibuat! Cek inbox / spam emailmu untuk klik link verifikasi, lalu Sign In.", true);
            btn.disabled = false;
            btn.textContent = "Create Account";
          } else {
            app.toast("☁️ Cloud account created & synced!");
            app.navigate("home");
          }
        } catch (err) {
          showMsg(err?.message || "Gagal membuat akun.");
          btn.disabled = false;
          btn.textContent = "Create Account";
        }
      });
    }
  };
};
