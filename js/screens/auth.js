/* Welcome, Login, Sign Up & Forgot Password (Contoh 6 Split Illustrated Style) */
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
        <div class="hero-date-pill">${Icons.get("sparkle", 13)} Notesy Day Planner & Student OS</div>
        <h2 style="font-family:var(--font-serif);font-size:40px;font-weight:400;line-height:1.05;margin-bottom:8px;">${headline}</h2>
        <p style="font-size:13.5px;opacity:0.92;line-height:1.55;">${sub}</p>

        <div class="auth-preview-card">
          <div style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;font-weight:700;opacity:0.75;">
            <span>✨ Auto-scheduled today</span>
            <span>Done. Everything has a time.</span>
          </div>
          <div class="auth-preview-pills">
            <span class="auth-preview-pill" style="background:#e11d62;">09:00 Kalkulus</span>
            <span class="auth-preview-pill" style="background:#6366f1;">11:00 Logika</span>
            <span class="auth-preview-pill" style="background:#10b981;">15:00 Statistics Lab</span>
            <span class="auth-preview-pill" style="background:#8b5cf6;">18:00 Evening Yoga</span>
            <span class="auth-preview-pill" style="background:#0ea5e9;">💧 8 Glasses Water</span>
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
                <div class="sb-logo">${Icons.logoMark(26)}</div>
                <strong style="font-size:17px;font-weight:800;">Notesy</strong>
              </div>
              <h1 style="font-family:var(--font-serif);font-size:38px;font-weight:400;line-height:1.06;margin-bottom:8px;">Hello, ${Store.get().user.name.split(" ")[0]}</h1>
              <p style="font-size:13.5px;color:var(--text-secondary);margin-bottom:18px;">Pick what matters most to you — Notesy shapes your daily dashboard around it.</p>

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
                Already have an account?
                <button id="btn-go-login" style="color:var(--rose-500);font-weight:700;margin-left:4px;">Sign In</button>
              </div>
            </div>
          </div>
          ${authRightShowcase("A planner that knows your rhythm.", "Course schedules, auto-filled timelines, water & sleep widgets, flashcards, and personal finance — unified in one calm workspace.")}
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
  const { Icons, Store } = window.Notesy;
  const user = Store.get().user;
  return {
    hideNav: true,
    html: `
      <div class="screen full-bleed">
        <div class="auth-split">
          <div class="auth-left">
            <div style="max-width:390px;width:100%;margin:0 auto;">
              <button class="icon-btn" id="btn-back-welcome" style="margin-bottom:18px;" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
              <h1 style="font-family:var(--font-serif);font-size:36px;font-weight:400;margin-bottom:4px;">Welcome back</h1>
              <p style="font-size:13px;color:var(--text-secondary);margin-bottom:22px;">Your day is where you left it.</p>

              <form id="login-form">
                <div class="field-group">
                  <label class="field-label" for="login-name">Name or Email</label>
                  <div class="field-input-wrap">
                    <span style="color:var(--rose-500)">${Icons.get("user", 17)}</span>
                    <input id="login-name" type="text" value="${user.name}" placeholder="Enter your name" required />
                  </div>
                </div>

                <div class="field-group">
                  <label class="field-label" for="login-pass">Password</label>
                  <div class="field-input-wrap">
                    <span style="color:var(--rose-500)">${Icons.get("lock", 17)}</span>
                    <input id="login-pass" type="password" value="notesy2027" placeholder="Enter your password" required />
                    <button type="button" id="toggle-pass" style="color:var(--text-muted);" aria-label="Toggle Password">
                      ${Icons.get("eye", 17)}
                    </button>
                  </div>
                </div>

                <div style="display:flex;justify-content:flex-end;margin:-4px 0 18px;">
                  <button type="button" id="btn-forgot" style="font-size:12px;font-weight:700;color:var(--rose-500);">Forgot Password?</button>
                </div>

                <button type="submit" class="btn-primary">Log in</button>
              </form>

              <div style="text-align:center;margin-top:16px;font-size:12.5px;color:var(--text-secondary);">
                New to Notesy?
                <button id="btn-go-signup" style="color:var(--rose-500);font-weight:700;margin-left:4px;">Create an account</button>
              </div>
            </div>
          </div>
          ${authRightShowcase("Today, already planned.", "Press Plan my day and your pending study tasks slip straight into the free gaps between classes.")}
        </div>
      </div>
    `,
    bind(el, app) {
      el.querySelector("#btn-back-welcome").addEventListener("click", () => app.navigate("welcome"));
      el.querySelector("#btn-go-signup").addEventListener("click", () => app.navigate("signup"));
      el.querySelector("#btn-forgot").addEventListener("click", () => app.toast("Password reset link sent to " + user.email));
      const passInput = el.querySelector("#login-pass");
      el.querySelector("#toggle-pass").addEventListener("click", () => {
        passInput.type = passInput.type === "password" ? "text" : "password";
      });
      el.querySelector("#login-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const name = el.querySelector("#login-name").value.trim() || "Nayla Saskia";
        Store.update(s => { s.loggedIn = true; s.user.name = name; });
        app.toast(`Welcome back, ${name.split(" ")[0]}!`);
        app.navigate("home");
      });
    }
  };
};

window.Notesy.Screens.signup = () => {
  const { Icons, Store } = window.Notesy;
  return {
    hideNav: true,
    html: `
      <div class="screen full-bleed">
        <div class="auth-split">
          <div class="auth-left">
            <div style="max-width:390px;width:100%;margin:0 auto;">
              <button class="icon-btn" id="btn-back-login" style="margin-bottom:18px;" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
              <h1 style="font-family:var(--font-serif);font-size:36px;font-weight:400;margin-bottom:4px;">Create your account</h1>
              <p style="font-size:13px;color:var(--text-secondary);margin-bottom:20px;">You bring the list. Notesy finds the time.</p>

              <form id="signup-form">
                <div class="field-group">
                  <label class="field-label" for="su-name">Full Name</label>
                  <div class="field-input-wrap">
                    <span style="color:var(--rose-500)">${Icons.get("user", 17)}</span>
                    <input id="su-name" type="text" value="Nayla Saskia" required />
                  </div>
                </div>
                <div class="field-group">
                  <label class="field-label" for="su-email">Email Address</label>
                  <div class="field-input-wrap">
                    <span style="color:var(--rose-500)">${Icons.get("mail", 17)}</span>
                    <input id="su-email" type="email" value="naylasaskiazalianti@gmail.com" required />
                  </div>
                </div>
                <div class="field-group">
                  <label class="field-label" for="su-pass">Password</label>
                  <div class="field-input-wrap">
                    <span style="color:var(--rose-500)">${Icons.get("lock", 17)}</span>
                    <input id="su-pass" type="password" value="notesy2027" required />
                  </div>
                </div>
                <button type="submit" class="btn-primary" style="margin-top:6px;">Create Account</button>
              </form>

              <div style="text-align:center;margin-top:16px;font-size:12.5px;color:var(--text-secondary);">
                Already have an account?
                <button id="btn-to-login" style="color:var(--rose-500);font-weight:700;margin-left:4px;">Sign In</button>
              </div>
            </div>
          </div>
          ${authRightShowcase("You bring the list. It finds the time.", "Switch effortlessly between Daylight Pro and Berry Glass dark mode whenever your mood shifts.")}
        </div>
      </div>
    `,
    bind(el, app) {
      el.querySelector("#btn-back-login").addEventListener("click", () => app.navigate("login"));
      el.querySelector("#btn-to-login").addEventListener("click", () => app.navigate("login"));
      el.querySelector("#signup-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const name = el.querySelector("#su-name").value.trim() || "Nayla Saskia";
        const email = el.querySelector("#su-email").value.trim() || "naylasaskiazalianti@gmail.com";
        Store.update(s => { s.loggedIn = true; s.user.name = name; s.user.email = email; });
        app.toast("Account ready! Welcome to Notesy");
        app.navigate("welcome");
      });
    }
  };
};
