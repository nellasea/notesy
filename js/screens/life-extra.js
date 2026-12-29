/* 2027 Life OS Extra Spaces (Notion + Video 1 + Video 2)
   1. Wishlist, Monthly Budget Rp1.5jt, Savings Jars, No-Spend Days & Bills
   2. Weekly/Monthly/Quarterly/Yearly Review + Scorecard & Letters to Future Self
   3. Lifestyle Spaces: Self-Care & Yoga, Body/Athlete, Travel Planner, Books, Home/Meal/Grocery & Focus Garden */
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
     1. WISHLIST, BUDGET Rp1.5JT, SAVINGS JARS, NO-SPEND DAYS & BILLS
     ========================================================================= */
  window.Notesy.Screens.wishlist = () => {
    const { Icons, Store } = window.Notesy;
    const state = Store.get();
    const wb = state.wishlistBudget;
    const tab = wb.tab || "wishlist";

    const activeWishes = wb.wishlist.filter(w => !w.bought);
    const totalWishPrice = activeWishes.reduce((a, w) => a + (w.price || 0), 0);
    const totalWishSaved = activeWishes.reduce((a, w) => a + (w.saved || 0), 0);
    const closest = activeWishes
      .slice()
      .sort((a, b) => (b.saved / Math.max(1, b.price)) - (a.saved / Math.max(1, a.price)))[0];

    const totalPlanned = wb.budgetAllocations.reduce((a, b) => a + (b.planned || 0), 0);
    const totalActual = wb.budgetAllocations.reduce((a, b) => a + (b.actual || 0), 0);
    const billsTotal = wb.bills.reduce((a, b) => a + (b.amount || 0), 0);
    const billsPaid = wb.bills.filter(b => b.paid).reduce((a, b) => a + (b.amount || 0), 0);

    return {
      activeTab: "wishlist",
      html: `
        <div class="screen">
          <div class="sub-header">
            <button class="icon-btn" id="wl-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
            <div class="sub-header-titles">
              <h1>Wishlist & Budget 2027</h1>
              <p>Wishlist barang & pengalaman, pos Rp1,5jt, Savings Jar & No-Spend Days</p>
            </div>
            <button class="pill-btn brand" id="wl-add-btn">
              ${Icons.get("plus", 14, 2.4)} ${tab === "bills" ? "Tagihan" : "Wishlist"}
            </button>
          </div>

          <div class="seg-tabs cols-3">
            <button class="seg-tab ${tab === "wishlist" ? "active" : ""}" data-wtab="wishlist">Wishlist (${activeWishes.length})</button>
            <button class="seg-tab ${tab === "budget" ? "active" : ""}" data-wtab="budget">Budget Rp1,5jt & Jars</button>
            <button class="seg-tab ${tab === "bills" ? "active" : ""}" data-wtab="bills">No-Spend & Tagihan</button>
          </div>

          ${tab === "wishlist" ? `
            <!-- Summary + Closer to coming true highlight (Video 1 Wishlist!) -->
            <div class="bento-2col" style="margin-bottom:16px;">
              <div class="card">
                <span class="ws-tag" style="margin-bottom:6px;">✨ Closer to coming true</span>
                ${closest ? `
                  <strong style="font-size:18px;display:block;">${esc(closest.name)}</strong>
                  <p style="font-size:12.5px;color:var(--text-secondary);margin:4px 0 10px;">
                    Terkumpul <strong>${Store.formatIDR(closest.saved)}</strong> dari ${Store.formatIDR(closest.price)}
                    (${Math.min(100, Math.round((closest.saved / Math.max(1, closest.price)) * 100))}%)
                  </p>
                  <div class="bar-track" style="height:10px;margin-bottom:10px;">
                    <div class="bar-fill" style="width:${Math.min(100, Math.round((closest.saved / Math.max(1, closest.price)) * 100))}%;background:var(--grad-brand);"></div>
                  </div>
                  <button class="pill-btn brand" data-wl-save="${closest.id}" data-amt="50000">+ Rp 50.000 ke sini</button>
                ` : `<p style="font-size:13px;color:var(--text-secondary);">Semua wishlist sudah tercapai! Tambah impian baru.</p>`}
              </div>

              <div class="card" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;align-content:center;">
                <div class="stat-mini-box">
                  <span>Total Estimasi</span>
                  <strong>${Store.formatShortIDR(totalWishPrice)}</strong>
                </div>
                <div class="stat-mini-box">
                  <span>Sudah Disisihkan</span>
                  <strong style="color:var(--emerald-600);">${Store.formatShortIDR(totalWishSaved)}</strong>
                </div>
                <div class="stat-mini-box">
                  <span>Sudah Dibeli</span>
                  <strong>${wb.wishlist.filter(w => w.bought).length} item</strong>
                </div>
                <div class="stat-mini-box">
                  <span>Target Bulan Ini</span>
                  <strong>${wb.wishlist.filter(w => w.thisMonth && !w.bought).length} item</strong>
                </div>
              </div>
            </div>

            <div class="wellness-row">
              ${wb.wishlist.map(w => {
                const pct = Math.min(100, Math.round((w.saved / Math.max(1, w.price)) * 100));
                return `
                  <div class="card ${w.bought ? "is-done" : ""}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
                      <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        <span class="ws-tag" style="margin:0;">${esc(w.category)}</span>
                        <span class="ws-tag" style="margin:0;background:var(--bg-subtle);color:var(--text-secondary);">${esc(w.priority)}</span>
                        ${w.thisMonth ? `<span class="ws-tag" style="margin:0;">Bulan ini</span>` : ""}
                      </div>
                      <button class="pill-btn ${w.bought ? "brand" : ""}" data-wl-bought="${w.id}" style="padding:3px 10px;font-size:11px;">
                        ${w.bought ? "✓ Terbeli" : "Tandai Beli"}
                      </button>
                    </div>
                    <strong style="font-size:15px;display:block;${w.bought ? "text-decoration:line-through;opacity:0.7;" : ""}">${esc(w.name)}</strong>
                    <p style="font-size:12px;color:var(--text-secondary);margin:2px 0 8px;">${esc(w.note || "Wishlist 2027")}</p>
                    <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:4px;">
                      <span>${Store.formatIDR(w.saved)} / ${Store.formatIDR(w.price)}</span>
                      <span>${pct}%</span>
                    </div>
                    <div class="bar-track" style="height:8px;margin-bottom:10px;">
                      <div class="bar-fill" style="width:${pct}%;background:var(--rose-600);"></div>
                    </div>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;">
                      <button class="pill-btn brand" data-wl-save="${w.id}" data-amt="25000" style="padding:5px 10px;font-size:11px;">+25rb</button>
                      <button class="pill-btn" data-wl-save="${w.id}" data-amt="50000" style="padding:5px 10px;font-size:11px;">+50rb</button>
                      <button class="pill-btn" data-wl-save="${w.id}" data-amt="100000" style="padding:5px 10px;font-size:11px;">+100rb</button>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          ` : tab === "budget" ? `
            <!-- Notion Finance System 2027 Rp1.500.000 + Savings Jars (Video 1) -->
            <div class="card" style="margin-bottom:16px;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
                <div>
                  <strong style="font-size:15px;">Pos Anggaran Uang Saku Bulanan (Rp 1.500.000)</strong>
                  <p style="font-size:12px;color:var(--text-secondary);">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيْمِ let's save money • Rencana vs Aktual</p>
                </div>
                <span class="ws-tag" style="margin:0;font-size:11.5px;">Terpakai ${Store.formatIDR(totalActual)} / ${Store.formatIDR(totalPlanned)}</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:10px;">
                ${wb.budgetAllocations.map(b => {
                  const pct = Math.min(100, Math.round((b.actual / Math.max(1, b.planned)) * 100));
                  const over = b.actual > b.planned;
                  return `
                    <div class="budget-row">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                        <div>
                          <strong style="font-size:13.5px;">${esc(b.name)}</strong>
                          <span style="font-size:11.5px;color:var(--text-secondary);margin-left:6px;">${esc(b.note)}</span>
                        </div>
                        <div style="display:flex;align-items:center;gap:6px;">
                          <span style="font-size:12px;font-weight:700;color:${over ? "#dc2626" : "var(--text-primary)"};">${Store.formatIDR(b.actual)} / ${Store.formatIDR(b.planned)}</span>
                          <button class="pill-btn" data-ba-add="${b.id}" data-amt="25000" style="padding:3px 8px;font-size:10.5px;">+25rb</button>
                          <button class="pill-btn" data-ba-add="${b.id}" data-amt="-25000" style="padding:3px 8px;font-size:10.5px;">−25rb</button>
                        </div>
                      </div>
                      <div class="bar-track" style="height:7px;margin-top:6px;">
                        <div class="bar-fill" style="width:${pct}%;background:${over ? "#dc2626" : "var(--grad-brand)"};"></div>
                      </div>
                    </div>
                  `;
                }).join("")}
              </div>
            </div>

            <div class="section-row"><h2>Savings Jars (Tabungan 2027)</h2></div>
            <div class="jar-grid">
              ${wb.savingsJars.map(j => {
                const pct = Math.min(100, Math.round((j.saved / Math.max(1, j.goal)) * 100));
                return `
                  <div class="card jar-card">
                    <div class="jar-vessel">
                      <div class="jar-fill" style="height:${pct}%;"></div>
                      <span class="jar-emoji">${esc(j.emoji)}</span>
                    </div>
                    <strong style="font-size:14px;display:block;margin-top:10px;">${esc(j.name)}</strong>
                    <span style="font-size:12px;color:var(--text-secondary);">${Store.formatIDR(j.saved)} / ${Store.formatIDR(j.goal)} (${pct}%)</span>
                    <div style="display:flex;gap:6px;margin-top:10px;justify-content:center;">
                      <button class="pill-btn brand" data-jar-add="${j.id}" data-amt="50000" style="padding:4px 10px;font-size:11px;">+50rb</button>
                      <button class="pill-btn" data-jar-add="${j.id}" data-amt="100000" style="padding:4px 10px;font-size:11px;">+100rb</button>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          ` : `
            <!-- No-Spend Days Calendar + Bills & Subscriptions (Video 1 Budget!) -->
            <div class="bento-2col">
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <div>
                    <strong style="font-size:15px;">No-Spend Days Calendar</strong>
                    <p style="font-size:12px;color:var(--text-secondary);">Tap tanggal saat kamu berhasil belanja Rp 0</p>
                  </div>
                  <span class="ws-tag" style="margin:0;">${wb.noSpendDays.length} hari hemat ✨</span>
                </div>
                <div class="nospend-grid">
                  ${Array.from({ length: 31 }, (_, i) => i + 1).map(day => {
                    const active = wb.noSpendDays.includes(day);
                    return `<button type="button" class="nospend-dot ${active ? "active" : ""}" data-ns-day="${day}">${day}</button>`;
                  }).join("")}
                </div>
              </div>

              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                  <div>
                    <strong style="font-size:15px;">Bills & Subscriptions</strong>
                    <p style="font-size:12px;color:var(--text-secondary);">Dibayar ${Store.formatIDR(billsPaid)} dari ${Store.formatIDR(billsTotal)}</p>
                  </div>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px;">
                  ${wb.bills.map(bl => `
                    <div class="ci-row ${bl.paid ? "is-done" : ""}" data-bill-id="${bl.id}">
                      <span class="check-box ${bl.paid ? "checked" : ""}">${Icons.get("check", 12, 2.8)}</span>
                      <div style="flex:1;min-width:0;">
                        <strong style="font-size:13px;display:block;">${esc(bl.name)}</strong>
                        <span style="font-size:11px;color:var(--text-secondary);">Jatuh tempo tgl ${bl.dueDay}</span>
                      </div>
                      <strong style="font-size:12.5px;">${Store.formatIDR(bl.amount)}</strong>
                    </div>
                  `).join("")}
                </div>
              </div>
            </div>
          `}
        </div>
      `,
      bind(el, app) {
        el.querySelector("#wl-back").addEventListener("click", () => app.navigate("home"));
        el.querySelectorAll("[data-wtab]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.wishlistBudget.tab = btn.dataset.wtab; });
            app.render(true);
          });
        });

        el.querySelectorAll("[data-wl-save]").forEach(btn => {
          btn.addEventListener("click", () => {
            const amt = Number(btn.dataset.amt);
            Store.update(s => {
              const w = s.wishlistBudget.wishlist.find(x => x.id === btn.dataset.wlSave);
              if (w) w.saved = Math.min(w.price, (w.saved || 0) + amt);
            });
            app.toast(`✨ +${Store.formatIDR(amt)} disisihkan!`);
            app.render(true);
          });
        });

        el.querySelectorAll("[data-wl-bought]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const w = s.wishlistBudget.wishlist.find(x => x.id === btn.dataset.wlBought);
              if (w) w.bought = !w.bought;
            });
            app.render(true);
          });
        });

        el.querySelectorAll("[data-ba-add]").forEach(btn => {
          btn.addEventListener("click", () => {
            const amt = Number(btn.dataset.amt);
            Store.update(s => {
              const b = s.wishlistBudget.budgetAllocations.find(x => x.id === btn.dataset.baAdd);
              if (b) b.actual = Math.max(0, (b.actual || 0) + amt);
            });
            app.render(true);
          });
        });

        el.querySelectorAll("[data-jar-add]").forEach(btn => {
          btn.addEventListener("click", () => {
            const amt = Number(btn.dataset.amt);
            Store.update(s => {
              const j = s.wishlistBudget.savingsJars.find(x => x.id === btn.dataset.jarAdd);
              if (j) j.saved = Math.min(j.goal * 2, (j.saved || 0) + amt);
            });
            app.toast(`🌷 +${Store.formatIDR(amt)} masuk ke Savings Jar!`);
            app.render(true);
          });
        });

        el.querySelectorAll("[data-ns-day]").forEach(btn => {
          btn.addEventListener("click", () => {
            const day = Number(btn.dataset.nsDay);
            Store.update(s => {
              const list = s.wishlistBudget.noSpendDays;
              s.wishlistBudget.noSpendDays = list.includes(day) ? list.filter(d => d !== day) : [...list, day].sort((a, b) => a - b);
            });
            app.render(true);
          });
        });

        el.querySelectorAll("[data-bill-id]").forEach(row => {
          row.addEventListener("click", () => {
            Store.update(s => {
              const b = s.wishlistBudget.bills.find(x => x.id === row.dataset.billId);
              if (b) b.paid = !b.paid;
            });
            app.render(true);
          });
        });

        el.querySelector("#wl-add-btn").addEventListener("click", () => {
          if (tab === "bills") {
            app.openModal(`
              <h3 style="font-size:18px;font-weight:700;margin-bottom:12px;">Tambah Tagihan / Langganan</h3>
              <form id="bl-form">
                <div class="field-group"><label class="field-label">Nama Tagihan</label><div class="field-input-wrap"><input id="bl-name" placeholder="e.g. Kos / Listrik" required /></div></div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                  <div class="field-group"><label class="field-label">Nominal (Rp)</label><div class="field-input-wrap"><input id="bl-amt" type="number" min="1000" step="1000" placeholder="100000" required /></div></div>
                  <div class="field-group"><label class="field-label">Tanggal Jatuh Tempo</label><div class="field-input-wrap"><input id="bl-day" type="number" min="1" max="31" value="10" required /></div></div>
                </div>
                <button type="submit" class="btn-primary">Simpan Tagihan</button>
              </form>
            `, (mEl) => {
              mEl.querySelector("#bl-form").addEventListener("submit", e => {
                e.preventDefault();
                Store.update(s => {
                  s.wishlistBudget.bills.push({
                    id: "bl" + Date.now(),
                    name: mEl.querySelector("#bl-name").value.trim(),
                    amount: Number(mEl.querySelector("#bl-amt").value),
                    dueDay: Number(mEl.querySelector("#bl-day").value) || 10,
                    paid: false
                  });
                });
                app.closeModal();
                app.toast("Tagihan ditambahkan!");
                app.render(true);
              });
            });
          } else {
            app.openModal(`
              <h3 style="font-size:18px;font-weight:700;margin-bottom:12px;">Tambah Wishlist 2027</h3>
              <form id="wl-form">
                <div class="field-group"><label class="field-label">Nama Barang / Pengalaman</label><div class="field-input-wrap"><input id="wl-name" placeholder="e.g. Mechanical Keyboard" required /></div></div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                  <div class="field-group"><label class="field-label">Kategori</label><div class="field-input-wrap"><select id="wl-cat" style="width:100%;border:none;background:transparent;font-weight:600;color:var(--text-primary);"><option>Barang</option><option>Pengalaman</option><option>Skill</option></select></div></div>
                  <div class="field-group"><label class="field-label">Prioritas</label><div class="field-input-wrap"><select id="wl-prio" style="width:100%;border:none;background:transparent;font-weight:600;color:var(--text-primary);"><option>High</option><option>Med</option><option>Low</option></select></div></div>
                </div>
                <div class="field-group"><label class="field-label">Estimasi Harga (Rp)</label><div class="field-input-wrap"><input id="wl-price" type="number" min="5000" step="5000" placeholder="250000" required /></div></div>
                <div class="field-group"><label class="field-label">Catatan</label><div class="field-input-wrap"><input id="wl-note" placeholder="Kenapa pengen ini?" /></div></div>
                <button type="submit" class="btn-primary">Simpan Wishlist</button>
              </form>
            `, (mEl) => {
              mEl.querySelector("#wl-form").addEventListener("submit", e => {
                e.preventDefault();
                Store.update(s => {
                  s.wishlistBudget.tab = "wishlist";
                  s.wishlistBudget.wishlist.unshift({
                    id: "wl" + Date.now(),
                    name: mEl.querySelector("#wl-name").value.trim(),
                    category: mEl.querySelector("#wl-cat").value,
                    priority: mEl.querySelector("#wl-prio").value,
                    price: Number(mEl.querySelector("#wl-price").value),
                    saved: 0,
                    thisMonth: true,
                    bought: false,
                    note: mEl.querySelector("#wl-note").value.trim()
                  });
                });
                app.closeModal();
                app.toast("🎁 Wishlist ditambahkan!");
                app.render(true);
              });
            });
          }
        });
      }
    };
  };

  /* =========================================================================
     2. REVIEW (WEEKLY/MONTHLY/QUARTERLY/YEARLY + SCORECARD) & LETTERS
     ========================================================================= */
  window.Notesy.Screens.review = () => {
    const { Icons, Store } = window.Notesy;
    const state = Store.get();
    const rv = state.reviews;
    const tab = rv.tab || "review";
    const hStats = Store.getHabitStats();
    const fin = Store.getFinanceSummary();
    const avgScore = (rv.scorecard.reduce((a, b) => a + b.score, 0) / Math.max(1, rv.scorecard.length)).toFixed(1);

    return {
      activeTab: "review",
      html: `
        <div class="screen">
          <div class="sub-header">
            <button class="icon-btn" id="rv-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
            <div class="sub-header-titles">
              <h1>Review & Letters</h1>
              <p>Scorecard mingguan, Monthly Wrap & Sealed Letters to Future Self</p>
            </div>
            ${tab === "letters" ? `<button class="pill-btn brand" id="lt-new-btn">${Icons.get("feather", 14)} Tulis Surat</button>` : ""}
          </div>

          <div class="seg-tabs">
            <button class="seg-tab ${tab === "review" ? "active" : ""}" data-rvtab="review">Life Review & Scorecard</button>
            <button class="seg-tab ${tab === "letters" ? "active" : ""}" data-rvtab="letters">My Letters (${rv.letters.length})</button>
          </div>

          ${tab === "review" ? `
            <!-- Monthly Wrap KPI Strip (Video 1 Review!) -->
            <div class="kpi-grid" style="margin-bottom:16px;">
              <div class="kpi-card habit" style="cursor:default;">
                <div class="kpi-head"><span>Habits</span></div>
                <div class="kpi-val">${hStats.pct}%</div>
                <div class="kpi-sub">Konsistensi harian</div>
              </div>
              <div class="kpi-card water" style="cursor:default;">
                <div class="kpi-head"><span>Water</span></div>
                <div class="kpi-val">${state.water.glasses}</div>
                <div class="kpi-sub">Gelas hari ini</div>
              </div>
              <div class="kpi-card study" style="cursor:default;">
                <div class="kpi-head"><span>Focus</span></div>
                <div class="kpi-val">${state.pomodoro.totalFocusMin}m</div>
                <div class="kpi-sub">${state.pomodoro.sessionsDone} sesi sprint</div>
              </div>
              <div class="kpi-card finance" style="cursor:default;">
                <div class="kpi-head"><span>Avg Score</span></div>
                <div class="kpi-val">${avgScore}/5</div>
                <div class="kpi-sub">${Store.formatShortIDR(fin.balance)} saldo</div>
              </div>
            </div>

            <div class="bento-2col">
              <!-- Weekly Scorecard 6 Areas (Notion Weekly & Monthly Review 2027) -->
              <div class="card">
                <strong style="font-size:15px;display:block;margin-bottom:4px;">Weekly Scorecard (1–5)</strong>
                <p style="font-size:12px;color:var(--text-secondary);margin-bottom:12px;">Klik angka 1–5 untuk menilai 6 area hidupmu minggu ini</p>
                <div style="display:flex;flex-direction:column;gap:10px;">
                  ${rv.scorecard.map(sc => `
                    <div class="score-row">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                        <strong style="font-size:13px;">${esc(sc.area)}</strong>
                        <div style="display:flex;gap:4px;">
                          ${[1, 2, 3, 4, 5].map(n => `
                            <button type="button" class="score-dot ${sc.score >= n ? "active" : ""}" data-sc-id="${sc.id}" data-sc-val="${n}">${n}</button>
                          `).join("")}
                        </div>
                      </div>
                      <input class="mini-input" data-sc-note="${sc.id}" value="${esc(sc.note)}" placeholder="Catatan singkat..." style="margin-top:6px;" />
                    </div>
                  `).join("")}
                </div>
              </div>

              <!-- Monthly / Quarterly / Yearly Reflection Prompts (Video 1 + Notion) -->
              <div class="card">
                <strong style="font-size:15px;display:block;margin-bottom:10px;">Monthly & Yearly Reflection</strong>
                <div class="field-group" style="margin-bottom:8px;">
                  <label class="field-label">The Best Moment</label>
                  <textarea class="mini-textarea" id="rv-best" rows="2">${esc(rv.monthly.bestMoment)}</textarea>
                </div>
                <div class="field-group" style="margin-bottom:8px;">
                  <label class="field-label">What I'm Proud Of</label>
                  <textarea class="mini-textarea" id="rv-proud" rows="2">${esc(rv.monthly.proudOf)}</textarea>
                </div>
                <div class="field-group" style="margin-bottom:8px;">
                  <label class="field-label">What I Learned</label>
                  <textarea class="mini-textarea" id="rv-learned" rows="2">${esc(rv.monthly.learned)}</textarea>
                </div>
                <div class="field-group" style="margin-bottom:8px;">
                  <label class="field-label">What I'll Do Differently</label>
                  <textarea class="mini-textarea" id="rv-diff" rows="2">${esc(rv.monthly.differently)}</textarea>
                </div>
                <div class="field-group" style="margin-bottom:0;">
                  <label class="field-label">One Word for Next Month</label>
                  <div class="field-input-wrap" style="height:40px;">
                    <input id="rv-word" value="${esc(rv.monthly.oneWord)}" placeholder="Focus, rest, courage..." />
                  </div>
                </div>
              </div>
            </div>
          ` : `
            <!-- Sealed Letters to Future Self (Video 1 Letters!) -->
            <div class="card" style="margin-bottom:14px;">
              <strong style="font-size:15px;display:block;margin-bottom:3px;">💌 Sealed With Love — My Letters</strong>
              <p style="font-size:12px;color:var(--text-secondary);">Tulis surat untuk dirimu di masa depan, pilih tanggal buka, dan simpan dalam amplop tersegel.</p>
            </div>
            <div class="envelope-grid">
              ${rv.letters.map(lt => `
                <button type="button" class="envelope-card" data-open-letter="${lt.id}" style="background:linear-gradient(135deg, ${lt.color} 0%, #5B000A 100%);">
                  <div class="envelope-flap"></div>
                  <div class="envelope-seal">${lt.opened ? "🔓" : "💌"}</div>
                  <span class="envelope-to">${esc(lt.recipient)}</span>
                  <strong>${esc(lt.title)}</strong>
                  <span class="envelope-date">Buka: ${esc(lt.unlockDate)}</span>
                </button>
              `).join("")}
            </div>
          `}
        </div>
      `,
      bind(el, app) {
        el.querySelector("#rv-back").addEventListener("click", () => app.navigate("home"));
        el.querySelectorAll("[data-rvtab]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.reviews.tab = btn.dataset.rvtab; });
            app.render(true);
          });
        });

        el.querySelectorAll("[data-sc-id]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const sc = s.reviews.scorecard.find(x => x.id === btn.dataset.scId);
              if (sc) sc.score = Number(btn.dataset.scVal);
            });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-sc-note]").forEach(inp => {
          inp.addEventListener("input", () => {
            Store.update(s => {
              const sc = s.reviews.scorecard.find(x => x.id === inp.dataset.scNote);
              if (sc) sc.note = inp.value;
            });
          });
        });

        el.querySelector("#rv-best")?.addEventListener("input", e => Store.update(s => { s.reviews.monthly.bestMoment = e.target.value; }));
        el.querySelector("#rv-proud")?.addEventListener("input", e => Store.update(s => { s.reviews.monthly.proudOf = e.target.value; }));
        el.querySelector("#rv-learned")?.addEventListener("input", e => Store.update(s => { s.reviews.monthly.learned = e.target.value; }));
        el.querySelector("#rv-diff")?.addEventListener("input", e => Store.update(s => { s.reviews.monthly.differently = e.target.value; }));
        el.querySelector("#rv-word")?.addEventListener("input", e => Store.update(s => { s.reviews.monthly.oneWord = e.target.value; }));

        el.querySelectorAll("[data-open-letter]").forEach(btn => {
          btn.addEventListener("click", () => {
            const lt = Store.get().reviews.letters.find(x => x.id === btn.dataset.openLetter);
            if (!lt) return;
            Store.update(s => {
              const target = s.reviews.letters.find(x => x.id === lt.id);
              if (target) target.opened = true;
            });
            app.openModal(`
              <span class="ws-tag" style="margin-bottom:8px;">💌 ${esc(lt.recipient)} • Buka ${esc(lt.unlockDate)}</span>
              <h3 style="font-size:20px;font-weight:700;margin-bottom:10px;">${esc(lt.title)}</h3>
              <div class="card" style="box-shadow:none;background:var(--bg-subtle);line-height:1.7;font-size:13.5px;white-space:pre-wrap;margin-bottom:14px;">${esc(lt.body)}</div>
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span style="font-size:11.5px;color:var(--text-muted);">Ditulis pada ${esc(lt.createdAt)}</span>
                <button class="pill-btn brand" id="lt-close">Tutup Amplop</button>
              </div>
            `, (mEl) => {
              mEl.querySelector("#lt-close").addEventListener("click", () => { app.closeModal(); app.render(true); });
            });
          });
        });

        el.querySelector("#lt-new-btn")?.addEventListener("click", () => {
          app.openModal(`
            <h3 style="font-size:18px;font-weight:700;margin-bottom:12px;">Tulis Surat untuk Masa Depan</h3>
            <form id="lt-form">
              <div class="field-group"><label class="field-label">Kepada</label><div class="field-input-wrap"><select id="lt-rec" style="width:100%;border:none;background:transparent;font-weight:600;color:var(--text-primary);"><option>Dear future me</option><option>The person I'm becoming</option><option>My younger self</option><option>Someone I love</option></select></div></div>
              <div class="field-group"><label class="field-label">Judul Surat</label><div class="field-input-wrap"><input id="lt-title" placeholder="e.g. Setelah Lulus Semester VI" required /></div></div>
              <div class="field-group"><label class="field-label">Tanggal Buka</label><div class="field-input-wrap"><input id="lt-date" type="date" value="2027-06-30" required /></div></div>
              <div class="field-group"><label class="field-label">Isi Surat</label><textarea class="mini-textarea" id="lt-body" rows="4" placeholder="Tulis pesan hangatmu di sini..." required></textarea></div>
              <button type="submit" class="btn-primary">Segel & Simpan Amplop 💌</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#lt-form").addEventListener("submit", e => {
              e.preventDefault();
              const colors = ["#8B1529", "#B52248", "#7D3B51", "#9C3A45"];
              Store.update(s => {
                s.reviews.letters.unshift({
                  id: "lt" + Date.now(),
                  recipient: mEl.querySelector("#lt-rec").value,
                  title: mEl.querySelector("#lt-title").value.trim(),
                  unlockDate: mEl.querySelector("#lt-date").value,
                  body: mEl.querySelector("#lt-body").value.trim(),
                  createdAt: new Date().toISOString().slice(0, 10),
                  color: colors[s.reviews.letters.length % colors.length],
                  opened: false
                });
              });
              app.closeModal();
              app.toast("💌 Surat tersegel dengan rapi!");
              app.render(true);
            });
          });
        });
      }
    };
  };

  /* =========================================================================
     3. LIFESTYLE SPACES: SELF-CARE & YOGA, TRAVEL, BOOKS, HOME & FOCUS GARDEN
     ========================================================================= */
  window.Notesy.Screens.lifestyle = () => {
    const { Icons, Store } = window.Notesy;
    const state = Store.get();
    const lf = state.lifestyle;
    const tab = lf.tab || "selfcare";

    // Compute Daily Battery (0–100) from Sleep + Water + Mood + Movement (Video 1 Self-care!)
    const sleepScore = Math.min(30, Math.round((state.sleep.hours / 8) * 30));
    const waterScore = Math.min(25, Math.round((state.water.glasses / Math.max(1, state.water.goal)) * 25));
    const moodScore = Math.min(25, Math.round(((state.checkin?.energy || 4) / 5) * 25));
    const moveScore = state.workout.done ? 20 : Math.min(20, Math.round((state.workout.steps / Math.max(1, state.workout.stepsGoal)) * 20));
    const battery = Math.min(100, sleepScore + waterScore + moodScore + moveScore);

    const yogaPoses = [
      { name: "Easy Seat (Sukhasana)", dur: "2:00", cue: "Duduk tegak, rilekskan bahu, tarik napas 4 detik & hembuskan 6 detik.", emoji: "🧘‍♀️" },
      { name: "Cat-Cow Stretch", dur: "1:30", cue: "Lengkungkan punggung pelan mengikuti ritme napas untuk melepas pegal bahu.", emoji: "🐈" },
      { name: "Child's Pose (Balasana)", dur: "2:00", cue: "Rentangkan tangan ke depan, istirahatkan dahi, biarkan pikiran tenang.", emoji: "🌿" },
      { name: "Seated Forward Fold", dur: "1:30", cue: "Regangkan punggung bawah dan hamstring setelah duduk lama belajar.", emoji: "🌸" },
      { name: "Savasana Rest", dur: "3:00", cue: "Pejamkan mata, lemaskan seluruh tubuh, dan tutup sesi dengan rasa syukur.", emoji: "🌙" }
    ];
    const pose = yogaPoses[lf.yogaPoseIdx % yogaPoses.length];
    const trip = lf.trips[0];

    const gardenPlants = [
      { name: "Sunflower", icon: "🌻", minW: 2 },
      { name: "Tomato", icon: "🍅", minW: 4 },
      { name: "Lettuce", icon: "🥬", minW: 3 },
      { name: "Tulip", icon: "🌷", minW: 5 },
      { name: "Carrot", icon: "🥕", minW: 7 },
      { name: "Strawberry", icon: "🍓", minW: 9 },
      { name: "Basil", icon: "🌿", minW: 11 }
    ];

    return {
      activeTab: "lifestyle",
      html: `
        <div class="screen">
          <div class="sub-header">
            <button class="icon-btn" id="lf-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
            <div class="sub-header-titles">
              <h1>Self-Care & Life Spaces</h1>
              <p>Battery, Yoga, Body/Athlete, Travel Planner, Books, Home & Focus Garden</p>
            </div>
            ${tab === "books" ? `<button class="pill-btn brand" id="lf-add-book">${Icons.get("plus", 14, 2.4)} Buku</button>` : ""}
            ${tab === "travel" ? `<button class="pill-btn brand" id="lf-add-pack">${Icons.get("plus", 14, 2.4)} Packing</button>` : ""}
          </div>

          <div class="seg-tabs cols-5">
            <button class="seg-tab ${tab === "selfcare" ? "active" : ""}" data-lftab="selfcare">Self-Care & Yoga</button>
            <button class="seg-tab ${tab === "travel" ? "active" : ""}" data-lftab="travel">Travel Planner</button>
            <button class="seg-tab ${tab === "books" ? "active" : ""}" data-lftab="books">Books (${lf.books.length})</button>
            <button class="seg-tab ${tab === "home" ? "active" : ""}" data-lftab="home">Home & Meal</button>
            <button class="seg-tab ${tab === "garden" ? "active" : ""}" data-lftab="garden">Focus Garden</button>
          </div>

          ${tab === "selfcare" ? `
            <div class="bento-2col" style="margin-bottom:16px;">
              <!-- Daily Battery + Self-Care Jar (Video 1) -->
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                  <strong style="font-size:15px;">Daily Battery</strong>
                  <span class="ws-tag" style="margin:0;">${battery >= 75 ? "Doing well ✨" : battery >= 50 ? "Steady 🌷" : "Need gentle rest 🌙"}</span>
                </div>
                <div style="display:flex;align-items:baseline;gap:8px;margin-bottom:8px;">
                  <strong style="font-size:34px;line-height:1;">${battery}</strong>
                  <span style="font-size:13px;color:var(--text-muted);">/ 100 energy</span>
                </div>
                <div class="bar-track" style="height:10px;margin-bottom:12px;">
                  <div class="bar-fill" style="width:${battery}%;background:var(--grad-brand);"></div>
                </div>
                <div class="jar-pull-box">
                  <span style="font-size:11px;font-weight:700;color:var(--rose-600);text-transform:uppercase;">🫙 Self-Care Jar</span>
                  <p style="font-size:13px;margin:5px 0 10px;line-height:1.5;">${esc(lf.selfCarePulled)}</p>
                  <button class="pill-btn brand" id="btn-pull-jar">Pull from the jar ✨</button>
                </div>
              </div>

              <!-- Guided Yoga Flow (Video 2 Yoga!) -->
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                  <strong style="font-size:15px;">Guided Yoga & Stretch Flow</strong>
                  <span class="ws-tag" style="margin:0;">Pose ${(lf.yogaPoseIdx % yogaPoses.length) + 1} / ${yogaPoses.length}</span>
                </div>
                <div class="yoga-stage">
                  <div class="yoga-emoji">${pose.emoji}</div>
                  <div>
                    <strong style="font-size:16px;display:block;">${esc(pose.name)}</strong>
                    <span class="time-badge" style="margin:4px 0 6px;display:inline-block;">⏱ ${pose.dur}</span>
                    <p style="font-size:12px;color:var(--text-secondary);line-height:1.45;">${esc(pose.cue)}</p>
                  </div>
                </div>
                <div style="display:flex;gap:8px;margin-top:12px;">
                  <button class="pill-btn" id="yoga-prev">← Prev</button>
                  <button class="pill-btn brand" id="yoga-next" style="flex:1;">Next Pose →</button>
                </div>
              </div>
            </div>

            <!-- Body Meal Plate (Video 1) + Athlete Training (Video 2) + Care Checklist -->
            <div class="wellness-row">
              <div class="card">
                <strong style="font-size:15px;display:block;margin-bottom:4px;">Body & Meal Balance</strong>
                <p style="font-size:12px;color:var(--text-secondary);margin-bottom:10px;">Tap untuk mencatat porsi harianmu (target 3 porsi/grup)</p>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                  ${[
                    ["veggies", "🥦 Veggies"],
                    ["protein", "🍳 Protein"],
                    ["carbs", "🍚 Carbs"],
                    ["fruit", "🍓 Fruit"]
                  ].map(([k, label]) => `
                    <button class="meal-pill-btn" data-meal-k="${k}">
                      <span>${label}</span>
                      <strong>${lf.mealBalance[k] || 0}/3</strong>
                    </button>
                  `).join("")}
                </div>
                <div style="margin-top:14px;padding-top:12px;border-top:1px dashed var(--border-subtle);">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <strong style="font-size:13.5px;">🏃‍♀️ Athlete — ${esc(lf.athlete.raceName)}</strong>
                    <span class="ws-tag" style="margin:0;">${lf.athlete.weeklyKm} / ${lf.athlete.weeklyGoalKm} km</span>
                  </div>
                  <div style="display:flex;gap:8px;margin-top:8px;">
                    <button class="pill-btn brand" id="ath-add-km" style="font-size:11.5px;">+ 1.5 km run/walk</button>
                    <button class="pill-btn" id="ath-reset-km" style="font-size:11.5px;">Reset</button>
                  </div>
                </div>
              </div>

              <div class="card">
                <strong style="font-size:15px;display:block;margin-bottom:10px;">My Care Today</strong>
                <div style="display:flex;flex-direction:column;gap:7px;">
                  ${lf.selfCareChecks.map(c => `
                    <div class="ci-row ${c.done ? "is-done" : ""}" data-scc-id="${c.id}">
                      <span class="check-box ${c.done ? "checked" : ""}">${Icons.get("check", 12, 2.8)}</span>
                      <span class="ci-text">${esc(c.text)}</span>
                    </div>
                  `).join("")}
                </div>
              </div>
            </div>
          ` : tab === "travel" ? `
            <!-- Boarding Pass Trip Card + Itinerary + Bookings + Packing List (Video 1 + Video 2) -->
            ${trip ? `
              <div class="boarding-pass" style="margin-bottom:16px;">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                  <div>
                    <span class="ws-tag" style="margin:0;">BOARDING PASS • ${trip.daysLeft} HARI LAGI</span>
                    <h2 style="font-size:24px;font-weight:700;margin-top:6px;">${esc(trip.from)} ✈️ ${esc(trip.to)} — ${esc(trip.city)}</h2>
                    <p style="font-size:12.5px;opacity:0.9;">${esc(trip.dates)} • Budget: ${Store.formatIDR(trip.budget)}</p>
                  </div>
                </div>
              </div>

              <div class="bento-2col">
                <div style="display:flex;flex-direction:column;gap:14px;">
                  <div class="card">
                    <strong style="font-size:15px;display:block;margin-bottom:10px;">Day-by-Day Itinerary</strong>
                    ${trip.days.map(d => `
                      <div style="margin-bottom:12px;">
                        <span class="ws-tag" style="margin-bottom:6px;">${esc(d.label)}</span>
                        ${d.items.map(it => `<div style="font-size:12.5px;padding:4px 0;color:var(--text-primary);">• ${esc(it)}</div>`).join("")}
                      </div>
                    `).join("")}
                  </div>
                  <div class="card">
                    <strong style="font-size:15px;display:block;margin-bottom:10px;">Bookings & Codes</strong>
                    ${trip.bookings.map(b => `
                      <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border-subtle);">
                        <div><strong style="font-size:13px;display:block;">${esc(b.title)}</strong><span style="font-size:11.5px;color:var(--text-secondary);">${esc(b.date)}</span></div>
                        <span class="time-badge">${esc(b.code)}</span>
                      </div>
                    `).join("")}
                  </div>
                </div>

                <div class="card" style="align-self:start;">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                    <strong style="font-size:15px;">Packing List</strong>
                    <span class="ws-tag" style="margin:0;">${trip.packing.filter(p => p.done).length}/${trip.packing.length} siap</span>
                  </div>
                  <div style="display:flex;flex-direction:column;gap:7px;">
                    ${trip.packing.map((p, idx) => `
                      <div class="ci-row ${p.done ? "is-done" : ""}" data-pack-idx="${idx}">
                        <span class="check-box ${p.done ? "checked" : ""}">${Icons.get("check", 12, 2.8)}</span>
                        <span class="ci-text">${esc(p.text)}</span>
                      </div>
                    `).join("")}
                  </div>
                </div>
              </div>
            ` : ""}
          ` : tab === "books" ? `
            <!-- Books Tracker (Video 1 Books!) -->
            <div class="wellness-row">
              ${lf.books.map(bk => {
                const pct = Math.min(100, Math.round((bk.page / Math.max(1, bk.totalPages)) * 100));
                return `
                  <div class="card">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                      <span class="ws-tag" style="margin:0;">${bk.status === "reading" ? "📖 Reading" : bk.status === "done" ? "✅ Finished" : "🔖 Want to Read"}</span>
                      <span style="font-size:12px;color:var(--amber-500);">${bk.rating ? "★".repeat(bk.rating) : "—"}</span>
                    </div>
                    <strong style="font-size:15px;display:block;">${esc(bk.title)}</strong>
                    <span style="font-size:12px;color:var(--text-secondary);">${esc(bk.author)}</span>
                    ${bk.quote ? `<p style="font-size:11.5px;font-style:italic;color:var(--text-secondary);margin:8px 0;padding-left:8px;border-left:2px solid var(--rose-400);">"${esc(bk.quote)}"</p>` : ""}
                    <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700;margin:8px 0 4px;">
                      <span>Hal ${bk.page} / ${bk.totalPages}</span><span>${pct}%</span>
                    </div>
                    <div class="bar-track" style="height:7px;margin-bottom:10px;">
                      <div class="bar-fill" style="width:${pct}%;background:var(--grad-brand);"></div>
                    </div>
                    <button class="pill-btn brand" data-bk-inc="${bk.id}" style="font-size:11px;padding:5px 11px;">+15 halaman</button>
                  </div>
                `;
              }).join("")}
            </div>
          ` : tab === "home" ? `
            <!-- Home Care + Meal Plan + Grocery (Video 1 Home!) -->
            <div class="room-grid" style="margin-bottom:16px;">
              ${lf.homeRooms.map(r => `
                <div class="card" style="text-align:center;padding:14px;">
                  <div style="font-size:26px;margin-bottom:4px;">${r.emoji}</div>
                  <strong style="font-size:13.5px;display:block;">${esc(r.name)}</strong>
                  <span style="font-size:11px;color:var(--text-secondary);display:block;margin:2px 0 10px;">${r.clean ? "✨ Bersih" : "Perlu dirapikan"} · ${esc(r.lastCleaned)}</span>
                  <button class="pill-btn ${r.clean ? "" : "brand"}" data-room-clean="${r.id}" style="font-size:11px;width:100%;justify-content:center;">
                    ${r.clean ? "✓ Just cleaned" : "Rapikan sekarang"}
                  </button>
                </div>
              `).join("")}
            </div>

            <div class="bento-2col">
              <div class="card">
                <strong style="font-size:15px;display:block;margin-bottom:10px;">Meal Plan Ringkas</strong>
                ${lf.mealPlan.map(m => `
                  <div style="padding:8px 0;border-bottom:1px solid var(--border-subtle);">
                    <strong style="font-size:13px;color:var(--rose-600);">${esc(m.day)}</strong>
                    <p style="font-size:12.5px;color:var(--text-secondary);margin-top:2px;">${esc(m.meal)}</p>
                  </div>
                `).join("")}
              </div>

              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                  <strong style="font-size:15px;">Grocery List</strong>
                  <button class="section-link" id="grc-add-btn">+ Item</button>
                </div>
                <div style="display:flex;flex-direction:column;gap:7px;">
                  ${lf.grocery.map(g => `
                    <div class="ci-row ${g.done ? "is-done" : ""}" data-grc-id="${g.id}">
                      <span class="check-box ${g.done ? "checked" : ""}">${Icons.get("check", 12, 2.8)}</span>
                      <span class="ci-text">${esc(g.text)}</span>
                    </div>
                  `).join("")}
                </div>
              </div>
            </div>
          ` : `
            <!-- Focus Garden (Video 2 Garden!) -->
            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
                <div>
                  <strong style="font-size:16px;">🌱 Notesy Focus Garden — Minggu ke-${lf.gardenWeeks}</strong>
                  <p style="font-size:12px;color:var(--text-secondary);">Geser slider untuk melihat kebun fokusmu bertumbuh sepanjang semester</p>
                </div>
                <span class="ws-tag" style="margin:0;">${gardenPlants.filter(p => lf.gardenWeeks >= p.minW).length}/${gardenPlants.length} mekar</span>
              </div>

              <div class="garden-bed">
                ${gardenPlants.map(p => {
                  const grown = lf.gardenWeeks >= p.minW;
                  const sprout = lf.gardenWeeks >= Math.max(1, p.minW - 2);
                  return `
                    <div class="garden-slot ${grown ? "grown" : ""}">
                      <span class="garden-icon">${grown ? p.icon : (sprout ? "🌱" : "🫘")}</span>
                      <strong>${p.name}</strong>
                      <span>${grown ? "Mekar!" : `Mgg ${p.minW}`}</span>
                    </div>
                  `;
                }).join("")}
              </div>

              <div class="grade-slider-row" style="margin-top:14px;">
                <div><span>Slide to see it grow</span><strong>In ${lf.gardenWeeks} weeks</strong></div>
                <input type="range" id="garden-sl" min="1" max="16" value="${lf.gardenWeeks}" />
              </div>
            </div>
          `}
        </div>
      `,
      bind(el, app) {
        el.querySelector("#lf-back").addEventListener("click", () => app.navigate("home"));
        el.querySelectorAll("[data-lftab]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.lifestyle.tab = btn.dataset.lftab; });
            app.render(true);
          });
        });

        const jarPrompts = [
          "Tarik napas 4-4-6 selama 2 menit, minum segelas air hangat, lalu jauhkan HP 15 menit.",
          "Dengarkan 2 lagu favorit sambil merapikan meja belajar.",
          "Tulis 3 hal kecil yang berjalan baik hari ini di Journaling.",
          "Stretching leher & bahu 3 menit + jalan kaki santai 10 menit.",
          "Buat teh hangat / matcha dan istirahat tanpa merasa bersalah."
        ];
        el.querySelector("#btn-pull-jar")?.addEventListener("click", () => {
          const pick = jarPrompts[Math.floor(Math.random() * jarPrompts.length)];
          Store.update(s => { s.lifestyle.selfCarePulled = pick; });
          app.toast("🫙 Ide self-care baru ditarik!");
          app.render(true);
        });

        el.querySelector("#yoga-next")?.addEventListener("click", () => {
          Store.update(s => { s.lifestyle.yogaPoseIdx = (s.lifestyle.yogaPoseIdx + 1) % yogaPoses.length; });
          app.render(true);
        });
        el.querySelector("#yoga-prev")?.addEventListener("click", () => {
          Store.update(s => { s.lifestyle.yogaPoseIdx = (s.lifestyle.yogaPoseIdx - 1 + yogaPoses.length) % yogaPoses.length; });
          app.render(true);
        });

        el.querySelectorAll("[data-meal-k]").forEach(btn => {
          btn.addEventListener("click", () => {
            const k = btn.dataset.mealK;
            Store.update(s => {
              s.lifestyle.mealBalance[k] = ((s.lifestyle.mealBalance[k] || 0) + 1) % 4;
            });
            app.render(true);
          });
        });

        el.querySelector("#ath-add-km")?.addEventListener("click", () => {
          Store.update(s => { s.lifestyle.athlete.weeklyKm = Number((s.lifestyle.athlete.weeklyKm + 1.5).toFixed(1)); });
          app.toast("🏃‍♀️ +1.5 km tercatat!");
          app.render(true);
        });
        el.querySelector("#ath-reset-km")?.addEventListener("click", () => {
          Store.update(s => { s.lifestyle.athlete.weeklyKm = 0; });
          app.render(true);
        });

        el.querySelectorAll("[data-scc-id]").forEach(row => {
          row.addEventListener("click", () => {
            Store.update(s => {
              const it = s.lifestyle.selfCareChecks.find(x => x.id === row.dataset.sccId);
              if (it) it.done = !it.done;
            });
            app.render(true);
          });
        });

        el.querySelectorAll("[data-pack-idx]").forEach(row => {
          row.addEventListener("click", () => {
            const idx = Number(row.dataset.packIdx);
            Store.update(s => {
              if (s.lifestyle.trips[0]?.packing[idx]) {
                s.lifestyle.trips[0].packing[idx].done = !s.lifestyle.trips[0].packing[idx].done;
              }
            });
            app.render(true);
          });
        });

        el.querySelector("#lf-add-pack")?.addEventListener("click", () => {
          app.openModal(`
            <h3 style="font-size:17px;font-weight:700;margin-bottom:12px;">Tambah Item Packing</h3>
            <form id="pk-form">
              <div class="field-group"><div class="field-input-wrap"><input id="pk-inp" placeholder="e.g. Payung lipat / Kamera" required /></div></div>
              <button type="submit" class="btn-primary">Tambahkan</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#pk-form").addEventListener("submit", e => {
              e.preventDefault();
              const val = mEl.querySelector("#pk-inp").value.trim();
              if (!val) return;
              Store.update(s => { s.lifestyle.trips[0].packing.push({ text: val, done: false }); });
              app.closeModal();
              app.render(true);
            });
          });
        });

        el.querySelectorAll("[data-bk-inc]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const b = s.lifestyle.books.find(x => x.id === btn.dataset.bkInc);
              if (b) {
                b.page = Math.min(b.totalPages, b.page + 15);
                b.status = b.page >= b.totalPages ? "done" : "reading";
              }
            });
            app.toast("📖 Progres baca diperbarui!");
            app.render(true);
          });
        });

        el.querySelector("#lf-add-book")?.addEventListener("click", () => {
          app.openModal(`
            <h3 style="font-size:17px;font-weight:700;margin-bottom:12px;">Tambah Buku</h3>
            <form id="bk-form">
              <div class="field-group"><label class="field-label">Judul Buku</label><div class="field-input-wrap"><input id="bk-title" required /></div></div>
              <div class="field-group"><label class="field-label">Penulis</label><div class="field-input-wrap"><input id="bk-auth" required /></div></div>
              <div class="field-group"><label class="field-label">Total Halaman</label><div class="field-input-wrap"><input id="bk-pages" type="number" value="250" required /></div></div>
              <button type="submit" class="btn-primary">Simpan Buku</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#bk-form").addEventListener("submit", e => {
              e.preventDefault();
              Store.update(s => {
                s.lifestyle.books.unshift({
                  id: "bk" + Date.now(),
                  title: mEl.querySelector("#bk-title").value.trim(),
                  author: mEl.querySelector("#bk-auth").value.trim(),
                  totalPages: Number(mEl.querySelector("#bk-pages").value) || 200,
                  page: 0,
                  status: "want",
                  rating: 0,
                  quote: ""
                });
              });
              app.closeModal();
              app.toast("📚 Buku ditambahkan!");
              app.render(true);
            });
          });
        });

        el.querySelectorAll("[data-room-clean]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const r = s.lifestyle.homeRooms.find(x => x.id === btn.dataset.roomClean);
              if (r) { r.clean = true; r.lastCleaned = "Baru saja"; }
            });
            app.toast("✨ Ruangan tercatat bersih!");
            app.render(true);
          });
        });

        el.querySelectorAll("[data-grc-id]").forEach(row => {
          row.addEventListener("click", () => {
            Store.update(s => {
              const g = s.lifestyle.grocery.find(x => x.id === row.dataset.grcId);
              if (g) g.done = !g.done;
            });
            app.render(true);
          });
        });

        el.querySelector("#grc-add-btn")?.addEventListener("click", () => {
          app.openModal(`
            <h3 style="font-size:17px;font-weight:700;margin-bottom:12px;">Tambah Grocery</h3>
            <form id="grc-form">
              <div class="field-group"><div class="field-input-wrap"><input id="grc-inp" placeholder="e.g. Susu oat & roti gandum" required /></div></div>
              <button type="submit" class="btn-primary">Tambahkan</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#grc-form").addEventListener("submit", e => {
              e.preventDefault();
              const val = mEl.querySelector("#grc-inp").value.trim();
              if (!val) return;
              Store.update(s => { s.lifestyle.grocery.push({ id: "grc" + Date.now(), text: val, done: false }); });
              app.closeModal();
              app.render(true);
            });
          });
        });

        el.querySelector("#garden-sl")?.addEventListener("input", e => {
          Store.update(s => { s.lifestyle.gardenWeeks = Number(e.target.value); });
          app.render(true);
        });
      }
    };
  };
})();
