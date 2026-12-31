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
     1. WISHLIST, MONTHLY BUDGET, SAVINGS JARS, NO-SPEND DAYS & BILLS
     ========================================================================= */
  window.Notesy.Screens.wishlist = () => {
    const { Icons, Store } = window.Notesy;
    const state = Store.get();
    const isDark = state.theme === "dark";
    const wb = state.wishlistBudget;
    const tab = wb.tab || "wishlist";

    const overColor = isDark ? "#F5A3B5" : "#B91C1C";
    const barFill = isDark ? "linear-gradient(90deg, #E28BA2, #F3B8C8)" : "var(--grad-brand)";
    const okColor = "var(--emerald-600)";

    const activeWishes = wb.wishlist.filter(w => !w.bought);
    const totalWishPrice = activeWishes.reduce((a, w) => a + (w.price || 0), 0);
    const totalWishSaved = activeWishes.reduce((a, w) => a + (w.saved || 0), 0);
    const closest = activeWishes
      .slice()
      .sort((a, b) => (b.saved / Math.max(1, b.price)) - (a.saved / Math.max(1, a.price)))[0];

    const totalPlanned = wb.budgetAllocations.reduce((a, b) => a + (b.planned || 0), 0);
    const totalActual = wb.budgetAllocations.reduce((a, b) => a + (b.actual || 0), 0);
    const remainingBudget = totalPlanned - totalActual;
    const billsTotal = wb.bills.reduce((a, b) => a + (b.amount || 0), 0);
    const billsPaid = wb.bills.filter(b => b.paid).reduce((a, b) => a + (b.amount || 0), 0);
    const headerBtnText = tab === "bills" ? "Tagihan" : tab === "budget" ? "Pos Budget" : "Wishlist";

    return {
      activeTab: "wishlist",
      html: `
        <div class="screen">
          <div class="sub-header">
            <button class="icon-btn" id="wl-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
            <div class="sub-header-titles">
              <h1>Wishlist & Budget</h1>
              <p>Kelola daftar impian, anggaran bulanan, celengan & tagihan rutin</p>
            </div>
            <button class="pill-btn brand" id="wl-add-btn">
              ${Icons.get("plus", 14, 2.4)} ${headerBtnText}
            </button>
          </div>

          <div class="seg-tabs cols-3">
            <button class="seg-tab ${tab === "wishlist" ? "active" : ""}" data-wtab="wishlist">Wishlist (${activeWishes.length})</button>
            <button class="seg-tab ${tab === "budget" ? "active" : ""}" data-wtab="budget">Budget & Celengan</button>
            <button class="seg-tab ${tab === "bills" ? "active" : ""}" data-wtab="bills">Hemat & Tagihan</button>
          </div>

          ${tab === "wishlist" ? `
            <!-- Summary + Highlight -->
            <div class="bento-2col" style="margin-bottom:16px;">
              <div class="card">
                <span class="ws-tag" style="margin-bottom:8px;">✨ Paling Dekat Tercapai</span>
                ${closest ? (() => {
                  const cpct = Math.min(100, Math.round((closest.saved / Math.max(1, closest.price)) * 100));
                  return `
                    <strong style="font-size:18px;display:block;">${esc(closest.name)}</strong>
                    <p style="font-size:13px;color:var(--text-secondary);margin:4px 0 10px;">
                      Terkumpul <strong style="color:${okColor};">${Store.formatIDR(closest.saved)}</strong> dari ${Store.formatIDR(closest.price)} (${cpct}%)
                    </p>
                    <div class="bar-track" style="height:10px;margin-bottom:12px;">
                      <div class="bar-fill" style="width:${cpct}%;background:${barFill};"></div>
                    </div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                      <button type="button" class="pill-btn brand" data-wl-save="${closest.id}" data-amt="50000">+ Rp 50.000 ke sini</button>
                      <button type="button" class="pill-btn" data-wl-custom="${closest.id}">Isi Nominal Lain</button>
                    </div>
                  `;
                })() : `<p style="font-size:13.5px;color:var(--text-secondary);">Semua wishlist sudah tercapai! Klik "+ Wishlist" untuk menambah impian baru.</p>`}
              </div>

              <div class="card" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;align-content:center;">
                <div class="stat-mini-box">
                  <span>Total Estimasi</span>
                  <strong>${Store.formatShortIDR(totalWishPrice)}</strong>
                </div>
                <div class="stat-mini-box">
                  <span>Sudah Disisihkan</span>
                  <strong style="color:${okColor};">${Store.formatShortIDR(totalWishSaved)}</strong>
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
              ${wb.wishlist.length ? wb.wishlist.map(w => {
                const pct = Math.min(100, Math.round((w.saved / Math.max(1, w.price)) * 100));
                const sisa = Math.max(0, (w.price || 0) - (w.saved || 0));
                return `
                  <div class="card ${w.bought ? "is-done" : ""}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
                      <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        <span class="ws-tag" style="margin:0;">${esc(w.category)}</span>
                        <span class="ws-tag" style="margin:0;background:var(--bg-subtle);color:var(--text-secondary);">${esc(w.priority)}</span>
                        ${w.thisMonth ? `<span class="ws-tag" style="margin:0;">Bulan ini</span>` : ""}
                      </div>
                      <div style="display:flex;align-items:center;gap:5px;">
                        <button type="button" class="pill-btn ${w.bought ? "brand" : ""}" data-wl-bought="${w.id}" style="padding:4px 10px;font-size:11px;">
                          ${w.bought ? "✓ Terbeli" : "Tandai Beli"}
                        </button>
                        <button type="button" class="mini-act-btn" data-wl-edit="${w.id}">Edit</button>
                        <button type="button" class="mini-act-btn danger" data-wl-del="${w.id}">×</button>
                      </div>
                    </div>
                    <strong style="font-size:15.5px;display:block;${w.bought ? "text-decoration:line-through;opacity:0.7;" : ""}">${esc(w.name)}</strong>
                    <p style="font-size:12.5px;color:var(--text-secondary);margin:3px 0 9px;">${esc(w.note || "Wishlist pilihanmu")}</p>
                    <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:700;margin-bottom:5px;">
                      <span style="color:${okColor};">${Store.formatIDR(w.saved)}</span>
                      <span style="color:var(--text-secondary);">Target ${Store.formatIDR(w.price)} (${pct}%)</span>
                    </div>
                    <div class="bar-track" style="height:8px;margin-bottom:6px;">
                      <div class="bar-fill" style="width:${pct}%;background:${barFill};"></div>
                    </div>
                    <span style="font-size:11.5px;color:var(--text-muted);display:block;margin-bottom:10px;">
                      ${sisa > 0 ? `Kurang ${Store.formatIDR(sisa)} lagi` : "🎉 Dana sudah cukup!"}
                    </span>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;">
                      <button type="button" class="pill-btn brand" data-wl-save="${w.id}" data-amt="25000" style="padding:5px 11px;font-size:11.5px;">+25rb</button>
                      <button type="button" class="pill-btn" data-wl-save="${w.id}" data-amt="50000" style="padding:5px 11px;font-size:11.5px;">+50rb</button>
                      <button type="button" class="pill-btn" data-wl-save="${w.id}" data-amt="100000" style="padding:5px 11px;font-size:11.5px;">+100rb</button>
                      <button type="button" class="pill-btn" data-wl-custom="${w.id}" style="padding:5px 11px;font-size:11.5px;">Custom</button>
                    </div>
                  </div>
                `;
              }).join("") : `
                <div class="card" style="grid-column:1/-1;text-align:center;padding:24px;">
                  <p style="font-size:13.5px;color:var(--text-secondary);">Belum ada wishlist. Klik "+ Wishlist" di atas untuk menambahkan!</p>
                </div>
              `}
            </div>
          ` : tab === "budget" ? `
            <!-- Dynamic Monthly Budget + Full CRUD Savings Jars -->
            <div class="card" style="margin-bottom:16px;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
                <div>
                  <strong style="font-size:16px;display:block;">Anggaran Bulanan (${Store.formatIDR(totalPlanned)})</strong>
                  <p style="font-size:12.5px;color:var(--text-secondary);margin-top:2px;">
                    Terpakai <strong>${Store.formatIDR(totalActual)}</strong> •
                    <span style="color:${remainingBudget >= 0 ? okColor : overColor};font-weight:700;">
                      ${remainingBudget >= 0 ? `Sisa ${Store.formatIDR(remainingBudget)}` : `Melebihi ${Store.formatIDR(Math.abs(remainingBudget))}`}
                    </span>
                  </p>
                </div>
                <button type="button" class="pill-btn brand" id="btn-add-budget" style="padding:6px 12px;font-size:11.5px;">
                  ${Icons.get("plus", 12, 2.5)} Pos Anggaran
                </button>
              </div>
              <div style="display:flex;flex-direction:column;gap:10px;">
                ${wb.budgetAllocations.length ? wb.budgetAllocations.map(b => {
                  const pct = Math.min(100, Math.round((b.actual / Math.max(1, b.planned)) * 100));
                  const over = b.actual > b.planned;
                  return `
                    <div class="budget-row">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                        <div>
                          <strong style="font-size:14px;">${esc(b.name)}</strong>
                          ${b.note ? `<span style="font-size:12px;color:var(--text-secondary);margin-left:6px;">• ${esc(b.note)}</span>` : ""}
                        </div>
                        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                          <span style="font-size:12.5px;font-weight:700;font-family:var(--font-mono);color:${over ? overColor : "var(--text-primary)"};">
                            ${Store.formatIDR(b.actual)} / ${Store.formatIDR(b.planned)}
                          </span>
                          <button type="button" class="pill-btn" data-ba-add="${b.id}" data-amt="25000" style="padding:3px 9px;font-size:11px;">+25rb</button>
                          <button type="button" class="pill-btn" data-ba-add="${b.id}" data-amt="-25000" style="padding:3px 9px;font-size:11px;">−25rb</button>
                          <button type="button" class="mini-act-btn" data-ba-edit="${b.id}">Edit</button>
                          <button type="button" class="mini-act-btn danger" data-ba-del="${b.id}">×</button>
                        </div>
                      </div>
                      <div class="bar-track" style="height:8px;margin-top:8px;">
                        <div class="bar-fill" style="width:${pct}%;background:${over ? overColor : barFill};"></div>
                      </div>
                    </div>
                  `;
                }).join("") : `
                  <p style="font-size:13px;color:var(--text-secondary);text-align:center;padding:10px 0;">Belum ada pos anggaran. Klik "+ Pos Anggaran" di atas!</p>
                `}
              </div>
            </div>

            <div class="section-row">
              <h2>Celengan Tabungan (Savings Jars)</h2>
              <button type="button" class="pill-btn brand" id="btn-add-jar" style="padding:5px 12px;font-size:11.5px;">+ Celengan</button>
            </div>
            <div class="jar-grid">
              ${wb.savingsJars.map(j => {
                const pct = Math.min(100, Math.round((j.saved / Math.max(1, j.goal)) * 100));
                return `
                  <div class="card jar-card">
                    <div style="display:flex;justify-content:flex-end;gap:4px;margin-bottom:6px;">
                      <button type="button" class="mini-act-btn" data-jar-edit="${j.id}">Edit</button>
                      <button type="button" class="mini-act-btn danger" data-jar-del="${j.id}">×</button>
                    </div>
                    <div class="jar-vessel">
                      <div class="jar-fill" style="height:${pct}%;"></div>
                      <span class="jar-emoji">${esc(j.emoji)}</span>
                    </div>
                    <strong style="font-size:14.5px;display:block;margin-top:10px;">${esc(j.name)}</strong>
                    <span style="font-size:12.5px;color:${okColor};font-weight:700;display:block;margin-top:2px;">${Store.formatIDR(j.saved)} (${pct}%)</span>
                    <span style="font-size:11.5px;color:var(--text-secondary);">Target ${Store.formatIDR(j.goal)}</span>
                    <div style="display:flex;gap:6px;margin-top:10px;justify-content:center;flex-wrap:wrap;">
                      <button type="button" class="pill-btn brand" data-jar-add="${j.id}" data-amt="50000" style="padding:4px 10px;font-size:11px;">+50rb</button>
                      <button type="button" class="pill-btn" data-jar-add="${j.id}" data-amt="100000" style="padding:4px 10px;font-size:11px;">+100rb</button>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          ` : `
            <!-- No-Spend Days Calendar + Bills & Subscriptions -->
            <div class="bento-2col">
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;flex-wrap:wrap;">
                  <div>
                    <strong style="font-size:15.5px;">Kalender Hari Hemat (No-Spend)</strong>
                    <p style="font-size:12.5px;color:var(--text-secondary);">Tap tanggal saat kamu berhasil tidak jajan di luar rencana</p>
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
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;">
                  <div>
                    <strong style="font-size:15.5px;">Tagihan & Langganan</strong>
                    <p style="font-size:12.5px;color:var(--text-secondary);">Lunas <strong style="color:${okColor};">${Store.formatIDR(billsPaid)}</strong> dari ${Store.formatIDR(billsTotal)}</p>
                  </div>
                  <button type="button" class="pill-btn brand" id="btn-add-bill-in" style="padding:5px 11px;font-size:11px;">+ Tagihan</button>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px;">
                  ${wb.bills.length ? wb.bills.map(bl => `
                    <div class="ci-row ${bl.paid ? "is-done" : ""}" style="cursor:default;">
                      <button type="button" class="check-box ${bl.paid ? "checked" : ""}" data-bill-toggle="${bl.id}" aria-label="Tandai lunas">${Icons.get("check", 12, 2.8)}</button>
                      <div style="flex:1;min-width:0;">
                        <strong style="font-size:13.5px;display:block;">${esc(bl.name)}</strong>
                        <span style="font-size:11.5px;color:var(--text-secondary);">Jatuh tempo tgl ${bl.dueDay}</span>
                      </div>
                      <strong style="font-size:13px;font-family:var(--font-mono);">${Store.formatIDR(bl.amount)}</strong>
                      <button type="button" class="mini-act-btn" data-bill-edit="${bl.id}">Edit</button>
                      <button type="button" class="mini-act-btn danger" data-bill-del="${bl.id}">×</button>
                    </div>
                  `).join("") : `
                    <p style="font-size:13px;color:var(--text-secondary);text-align:center;padding:10px 0;">Belum ada tagihan rutin.</p>
                  `}
                </div>
              </div>
            </div>
          `}
        </div>
      `,
      bind(el, app) {
        const openWishlistModal = (existing = null) => {
          app.openModal(`
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <h3 style="font-size:18px;font-weight:800;">${existing ? "Edit Wishlist" : "Tambah Wishlist"}</h3>
              <button type="button" class="icon-btn" id="wl-m-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
            </div>
            <form id="wl-form">
              <div class="field-group"><label class="field-label">Nama Barang / Pengalaman</label><div class="field-input-wrap"><input id="wl-name" value="${esc(existing?.name || "")}" placeholder="Contoh: Keyboard / Sepatu lari / Kursus" required /></div></div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div class="field-group"><label class="field-label">Kategori</label><select id="wl-cat" class="mini-input" style="height:44px;width:100%;">${["Barang", "Pengalaman", "Skill", "Self-Reward"].map(c => `<option ${(existing?.category || "Barang") === c ? "selected" : ""}>${c}</option>`).join("")}</select></div>
                <div class="field-group"><label class="field-label">Prioritas</label><select id="wl-prio" class="mini-input" style="height:44px;width:100%;">${["High", "Med", "Low"].map(p => `<option ${(existing?.priority || "High") === p ? "selected" : ""}>${p}</option>`).join("")}</select></div>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div class="field-group"><label class="field-label">Estimasi Harga (Rp)</label><div class="field-input-wrap"><input id="wl-price" type="number" min="1000" step="1000" value="${existing?.price || ""}" placeholder="250000" required /></div></div>
                <div class="field-group"><label class="field-label">Sudah Disisihkan (Rp)</label><div class="field-input-wrap"><input id="wl-saved" type="number" min="0" step="1000" value="${existing?.saved || 0}" /></div></div>
              </div>
              <div class="field-group"><label class="field-label">Catatan Singkat</label><div class="field-input-wrap"><input id="wl-note" value="${esc(existing?.note || "")}" placeholder="Kenapa pengen ini?" /></div></div>
              <button type="submit" class="btn-primary">${existing ? "Simpan Perubahan" : "Simpan Wishlist"}</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#wl-m-close")?.addEventListener("click", () => app.closeModal());
            mEl.querySelector("#wl-form").addEventListener("submit", e => {
              e.preventDefault();
              const payload = {
                name: mEl.querySelector("#wl-name").value.trim(),
                category: mEl.querySelector("#wl-cat").value,
                priority: mEl.querySelector("#wl-prio").value,
                price: Math.max(1000, Number(mEl.querySelector("#wl-price").value || 0)),
                saved: Math.max(0, Number(mEl.querySelector("#wl-saved").value || 0)),
                note: mEl.querySelector("#wl-note").value.trim()
              };
              if (!payload.name) return;
              Store.update(s => {
                s.wishlistBudget.tab = "wishlist";
                if (existing) {
                  const t = s.wishlistBudget.wishlist.find(x => x.id === existing.id);
                  if (t) Object.assign(t, payload);
                } else {
                  s.wishlistBudget.wishlist.unshift({ id: "wl" + Date.now(), ...payload, thisMonth: true, bought: false });
                }
              });
              app.closeModal();
              app.toast(existing ? "🎁 Wishlist diperbarui!" : "🎁 Wishlist ditambahkan!");
              app.render(true);
            });
          });
        };

        const openBudgetModal = (existing = null) => {
          app.openModal(`
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <h3 style="font-size:18px;font-weight:800;">${existing ? "Edit Pos Anggaran" : "Tambah Pos Anggaran"}</h3>
              <button type="button" class="icon-btn" id="ba-m-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
            </div>
            <form id="ba-form">
              <div class="field-group"><label class="field-label">Nama Pos Anggaran</label><div class="field-input-wrap"><input id="ba-name" value="${esc(existing?.name || "")}" placeholder="Contoh: Makan & Minum / Transport / Skincare" required /></div></div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div class="field-group"><label class="field-label">Batas Rencana (Rp)</label><div class="field-input-wrap"><input id="ba-plan" type="number" min="1000" step="5000" value="${existing?.planned || ""}" placeholder="300000" required /></div></div>
                <div class="field-group"><label class="field-label">Sudah Terpakai (Rp)</label><div class="field-input-wrap"><input id="ba-act" type="number" min="0" step="5000" value="${existing?.actual || 0}" /></div></div>
              </div>
              <div class="field-group"><label class="field-label">Catatan</label><div class="field-input-wrap"><input id="ba-note" value="${esc(existing?.note || "")}" placeholder="Keterangan singkat..." /></div></div>
              <button type="submit" class="btn-primary">${existing ? "Simpan Pos Anggaran" : "Tambah Pos Anggaran"}</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#ba-m-close")?.addEventListener("click", () => app.closeModal());
            mEl.querySelector("#ba-form").addEventListener("submit", e => {
              e.preventDefault();
              const payload = {
                name: mEl.querySelector("#ba-name").value.trim(),
                planned: Math.max(1000, Number(mEl.querySelector("#ba-plan").value || 0)),
                actual: Math.max(0, Number(mEl.querySelector("#ba-act").value || 0)),
                note: mEl.querySelector("#ba-note").value.trim()
              };
              if (!payload.name) return;
              Store.update(s => {
                if (existing) {
                  const t = s.wishlistBudget.budgetAllocations.find(x => x.id === existing.id);
                  if (t) Object.assign(t, payload);
                } else {
                  s.wishlistBudget.budgetAllocations.push({ id: "ba" + Date.now(), ...payload });
                }
              });
              app.closeModal();
              app.toast(existing ? "Pos anggaran diperbarui!" : "Pos anggaran ditambahkan!");
              app.render(true);
            });
          });
        };

        const openJarModal = (existing = null) => {
          app.openModal(`
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <h3 style="font-size:18px;font-weight:800;">${existing ? "Edit Celengan" : "Tambah Celengan Baru"}</h3>
              <button type="button" class="icon-btn" id="jr-m-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
            </div>
            <form id="jar-form">
              <div style="display:grid;grid-template-columns:90px 1fr;gap:10px;">
                <div class="field-group"><label class="field-label">Emot</label><div class="field-input-wrap"><input id="jar-em" value="${esc(existing?.emoji || "🌷")}" required /></div></div>
                <div class="field-group"><label class="field-label">Nama Tabungan</label><div class="field-input-wrap"><input id="jar-name" value="${esc(existing?.name || "")}" placeholder="Contoh: Dana Darurat / Liburan" required /></div></div>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div class="field-group"><label class="field-label">Target (Rp)</label><div class="field-input-wrap"><input id="jar-goal" type="number" min="10000" step="10000" value="${existing?.goal || 500000}" required /></div></div>
                <div class="field-group"><label class="field-label">Terkumpul (Rp)</label><div class="field-input-wrap"><input id="jar-saved" type="number" min="0" step="10000" value="${existing?.saved || 0}" /></div></div>
              </div>
              <button type="submit" class="btn-primary">${existing ? "Simpan Celengan" : "Buat Celengan"}</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#jr-m-close")?.addEventListener("click", () => app.closeModal());
            mEl.querySelector("#jar-form").addEventListener("submit", e => {
              e.preventDefault();
              const payload = {
                emoji: mEl.querySelector("#jar-em").value.trim() || "🌷",
                name: mEl.querySelector("#jar-name").value.trim(),
                goal: Math.max(10000, Number(mEl.querySelector("#jar-goal").value || 0)),
                saved: Math.max(0, Number(mEl.querySelector("#jar-saved").value || 0))
              };
              if (!payload.name) return;
              Store.update(s => {
                if (existing) {
                  const t = s.wishlistBudget.savingsJars.find(x => x.id === existing.id);
                  if (t) Object.assign(t, payload);
                } else {
                  s.wishlistBudget.savingsJars.push({ id: "jar" + Date.now(), ...payload });
                }
              });
              app.closeModal();
              app.toast(existing ? "Celengan diperbarui!" : "Celengan baru dibuat!");
              app.render(true);
            });
          });
        };

        const openBillModal = (existing = null) => {
          app.openModal(`
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <h3 style="font-size:18px;font-weight:800;">${existing ? "Edit Tagihan" : "Tambah Tagihan / Langganan"}</h3>
              <button type="button" class="icon-btn" id="bl-m-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
            </div>
            <form id="bl-form">
              <div class="field-group"><label class="field-label">Nama Tagihan</label><div class="field-input-wrap"><input id="bl-name" value="${esc(existing?.name || "")}" placeholder="Contoh: Kos / WiFi / Spotify" required /></div></div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div class="field-group"><label class="field-label">Nominal (Rp)</label><div class="field-input-wrap"><input id="bl-amt" type="number" min="1000" step="1000" value="${existing?.amount || ""}" placeholder="100000" required /></div></div>
                <div class="field-group"><label class="field-label">Tanggal Jatuh Tempo</label><div class="field-input-wrap"><input id="bl-day" type="number" min="1" max="31" value="${existing?.dueDay || 10}" required /></div></div>
              </div>
              <button type="submit" class="btn-primary">${existing ? "Simpan Tagihan" : "Tambah Tagihan"}</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#bl-m-close")?.addEventListener("click", () => app.closeModal());
            mEl.querySelector("#bl-form").addEventListener("submit", e => {
              e.preventDefault();
              const payload = {
                name: mEl.querySelector("#bl-name").value.trim(),
                amount: Math.max(1000, Number(mEl.querySelector("#bl-amt").value || 0)),
                dueDay: Math.max(1, Math.min(31, Number(mEl.querySelector("#bl-day").value) || 10))
              };
              if (!payload.name) return;
              Store.update(s => {
                if (existing) {
                  const t = s.wishlistBudget.bills.find(x => x.id === existing.id);
                  if (t) Object.assign(t, payload);
                } else {
                  s.wishlistBudget.bills.push({ id: "bl" + Date.now(), ...payload, paid: false });
                }
              });
              app.closeModal();
              app.toast(existing ? "Tagihan diperbarui!" : "Tagihan ditambahkan!");
              app.render(true);
            });
          });
        };

        el.querySelector("#wl-back").addEventListener("click", () => app.navigate("home"));
        el.querySelectorAll("[data-wtab]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.wishlistBudget.tab = btn.dataset.wtab; });
            app.render(true);
          });
        });

        el.querySelector("#wl-add-btn").addEventListener("click", () => {
          if (tab === "bills") openBillModal(null);
          else if (tab === "budget") openBudgetModal(null);
          else openWishlistModal(null);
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

        el.querySelectorAll("[data-wl-custom]").forEach(btn => {
          btn.addEventListener("click", () => {
            const w = Store.get().wishlistBudget.wishlist.find(x => x.id === btn.dataset.wlCustom);
            if (!w) return;
            app.openModal(`
              <h3 style="font-size:17px;font-weight:800;margin-bottom:10px;">Sisihkan Dana untuk ${esc(w.name)}</h3>
              <form id="wlc-form">
                <div class="field-group"><label class="field-label">Nominal Tambahan (Rp)</label><div class="field-input-wrap"><input id="wlc-amt" type="number" min="1000" step="1000" placeholder="75000" required /></div></div>
                <button type="submit" class="btn-primary">Tambahkan ke Tabungan</button>
              </form>
            `, (mEl) => {
              mEl.querySelector("#wlc-form").addEventListener("submit", e => {
                e.preventDefault();
                const amt = Number(mEl.querySelector("#wlc-amt").value || 0);
                if (!amt) return;
                Store.update(s => {
                  const t = s.wishlistBudget.wishlist.find(x => x.id === w.id);
                  if (t) t.saved = Math.min(t.price, (t.saved || 0) + amt);
                });
                app.closeModal();
                app.toast(`✨ +${Store.formatIDR(amt)} ditambahkan!`);
                app.render(true);
              });
            });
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
        el.querySelectorAll("[data-wl-edit]").forEach(btn => {
          btn.addEventListener("click", () => {
            const w = Store.get().wishlistBudget.wishlist.find(x => x.id === btn.dataset.wlEdit);
            if (w) openWishlistModal(w);
          });
        });
        el.querySelectorAll("[data-wl-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.wishlistBudget.wishlist = s.wishlistBudget.wishlist.filter(x => x.id !== btn.dataset.wlDel); });
            app.toast("Wishlist dihapus");
            app.render(true);
          });
        });

        // Budget & Jars
        el.querySelector("#btn-add-budget")?.addEventListener("click", () => openBudgetModal(null));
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
        el.querySelectorAll("[data-ba-edit]").forEach(btn => {
          btn.addEventListener("click", () => {
            const b = Store.get().wishlistBudget.budgetAllocations.find(x => x.id === btn.dataset.baEdit);
            if (b) openBudgetModal(b);
          });
        });
        el.querySelectorAll("[data-ba-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.wishlistBudget.budgetAllocations = s.wishlistBudget.budgetAllocations.filter(x => x.id !== btn.dataset.baDel); });
            app.toast("Pos anggaran dihapus");
            app.render(true);
          });
        });

        el.querySelector("#btn-add-jar")?.addEventListener("click", () => openJarModal(null));
        el.querySelectorAll("[data-jar-add]").forEach(btn => {
          btn.addEventListener("click", () => {
            const amt = Number(btn.dataset.amt);
            Store.update(s => {
              const j = s.wishlistBudget.savingsJars.find(x => x.id === btn.dataset.jarAdd);
              if (j) j.saved = Math.min(j.goal * 2, (j.saved || 0) + amt);
            });
            app.toast(`🌷 +${Store.formatIDR(amt)} masuk ke Celengan!`);
            app.render(true);
          });
        });
        el.querySelectorAll("[data-jar-edit]").forEach(btn => {
          btn.addEventListener("click", () => {
            const j = Store.get().wishlistBudget.savingsJars.find(x => x.id === btn.dataset.jarEdit);
            if (j) openJarModal(j);
          });
        });
        el.querySelectorAll("[data-jar-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.wishlistBudget.savingsJars = s.wishlistBudget.savingsJars.filter(x => x.id !== btn.dataset.jarDel); });
            app.toast("Celengan dihapus");
            app.render(true);
          });
        });

        // No-Spend & Bills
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
        el.querySelector("#btn-add-bill-in")?.addEventListener("click", () => openBillModal(null));
        el.querySelectorAll("[data-bill-toggle]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const b = s.wishlistBudget.bills.find(x => x.id === btn.dataset.billToggle);
              if (b) b.paid = !b.paid;
            });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-bill-edit]").forEach(btn => {
          btn.addEventListener("click", () => {
            const b = Store.get().wishlistBudget.bills.find(x => x.id === btn.dataset.billEdit);
            if (b) openBillModal(b);
          });
        });
        el.querySelectorAll("[data-bill-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.wishlistBudget.bills = s.wishlistBudget.bills.filter(x => x.id !== btn.dataset.billDel); });
            app.toast("Tagihan dihapus");
            app.render(true);
          });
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
    const sysPeriod = rv.sysPeriod || "weekly";
    const hStats = Store.getHabitStats();
    const fin = Store.getFinanceSummary();
    const avgScore = (rv.scorecard.reduce((a, b) => a + b.score, 0) / Math.max(1, rv.scorecard.length)).toFixed(1);

    // Automatic System Evaluation Engine (merangkum seluruh aktivitas secara otomatis)
    const tasksTotal = (state.tasks || []).length;
    const tasksDone = (state.tasks || []).filter(t => t.done).length;
    const tasksPct = tasksTotal ? Math.round((tasksDone / tasksTotal) * 100) : 0;
    const dlTotal = (state.deadlines || []).length;
    const dlDone = (state.deadlines || []).filter(d => d.done).length;
    const waterPct = Math.min(100, Math.round(((state.water?.glasses || 0) / Math.max(1, state.water?.goal || 8)) * 100));
    const focusPct = Math.min(100, Math.round(((state.pomodoro?.sessionsDone || 0) / Math.max(1, state.pomodoro?.sessionsGoal || 6)) * 100));
    const goalsList = state.goals2027?.activeGoals || [];
    const goalsPct = goalsList.length ? Math.round(goalsList.reduce((a, g) => a + (g.progress || 0), 0) / goalsList.length) : 0;
    const journalCount = Object.values(state.journal?.entries || {}).filter(v => String(v || "").trim()).length;
    const sysScore = Math.round((hStats.pct * 0.28) + (tasksPct * 0.22) + (waterPct * 0.15) + (focusPct * 0.15) + (Math.min(100, fin.incomePct) * 0.1) + (goalsPct * 0.1));
    const sysGrade = sysScore >= 85 ? "A (Luar Biasa)" : sysScore >= 72 ? "B (Konsisten)" : sysScore >= 55 ? "C (Cukup Baik)" : "D (Perlu Evaluasi)";

    const strengths = [];
    const improvements = [];
    if (hStats.pct >= 70) strengths.push(`Konsistensi habit sangat baik (${hStats.pct}%).`);
    else improvements.push(`Tingkatkan konsistensi habit harian (saat ini ${hStats.pct}%).`);
    if (tasksPct >= 65) strengths.push(`Penyelesaian tugas terjaga (${tasksDone}/${tasksTotal} tugas selesai).`);
    else improvements.push(`Cicil sisa tugas yang tertunda (${tasksTotal - tasksDone} tugas belum selesai).`);
    if (waterPct >= 75) strengths.push(`Hidrasi terpenuhi baik (${state.water.glasses}/${state.water.goal} gelas).`);
    else improvements.push(`Perbanyak minum air putih (baru ${state.water.glasses}/${state.water.goal} gelas).`);
    if (focusPct >= 50) strengths.push(`Sesi fokus produktif (${state.pomodoro.totalFocusMin} menit fokus).`);
    else improvements.push(`Tambahkan minimal 1–2 sesi Pomodoro fokus (${state.pomodoro.sessionsDone}/${state.pomodoro.sessionsGoal} sesi).`);
    if (fin.incomePct >= 30) strengths.push(`Rasio tabungan keuangan sehat (${fin.incomePct}% tersisa).`);
    else improvements.push(`Pantau pengeluaran agar rasio tabungan tetap aman (${fin.incomePct}%).`);
    if (!strengths.length) strengths.push("Kamu sudah mulai mencatat aktivitas — langkah awal yang bagus!");
    if (!improvements.length) improvements.push("Pertahankan ritme hebat ini dan jaga kualitas tidur!");

    const savedRecords = Array.isArray(rv.systemRecords) ? rv.systemRecords : [];

    return {
      activeTab: "review",
      html: `
        <div class="screen">
          <div class="sub-header">
            <button class="icon-btn" id="rv-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
            <div class="sub-header-titles">
              <h1>Review & Letters</h1>
              <p>Review manual, Evaluasi Otomatis Sistem (Mingguan/Bulanan) & Letters</p>
            </div>
            ${tab === "letters" ? `<button class="pill-btn brand" id="lt-new-btn">${Icons.get("feather", 14)} Tulis Surat</button>` : ""}
          </div>

          <div class="seg-tabs cols-3">
            <button class="seg-tab ${tab === "review" ? "active" : ""}" data-rvtab="review">Manual Review</button>
            <button class="seg-tab ${tab === "auto" ? "active" : ""}" data-rvtab="auto">🤖 Evaluasi Sistem</button>
            <button class="seg-tab ${tab === "letters" ? "active" : ""}" data-rvtab="letters">My Letters (${rv.letters.length})</button>
          </div>

          ${tab === "auto" ? `
            <!-- Automatic System Evaluation Recap (Weekly / Monthly) -->
            <div class="card" style="margin-bottom:16px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
                <div>
                  <strong style="font-size:16px;display:block;">🤖 Evaluasi Otomatis Sistem — ${sysPeriod === "weekly" ? "Rekap Mingguan" : "Rekap Bulanan"}</strong>
                  <span style="font-size:12px;color:var(--text-secondary);">Dirangkum langsung dari catatan Habits, Tasks, Focus, Water, Finance & Goals per ${Store.getTodayInfo().fullLabel}</span>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="pill-btn ${sysPeriod === "weekly" ? "brand" : ""}" data-sys-period="weekly" style="font-size:11.5px;">Mingguan</button>
                  <button type="button" class="pill-btn ${sysPeriod === "monthly" ? "brand" : ""}" data-sys-period="monthly" style="font-size:11.5px;">Bulanan</button>
                </div>
              </div>

              <div class="bento-2col" style="margin-bottom:14px;">
                <div class="stat-mini-box" style="padding:16px;display:flex;align-items:center;gap:14px;">
                  <div style="width:68px;height:68px;border-radius:50%;background:var(--grad-brand);color:#fff;display:grid;place-items:center;font-size:22px;font-weight:800;flex-shrink:0;">
                    ${sysScore}
                  </div>
                  <div>
                    <span style="font-size:11px;font-weight:700;text-transform:uppercase;color:var(--text-muted);">Skor Evaluasi Sistem</span>
                    <strong style="font-size:18px;display:block;">${sysGrade}</strong>
                    <span style="font-size:11.5px;color:var(--text-secondary);">${tasksDone}/${tasksTotal} tugas • ${dlDone}/${dlTotal} deadline • ${journalCount} jurnal</span>
                  </div>
                </div>

                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                  <div class="stat-mini-box"><span>Habits</span><strong>${hStats.pct}%</strong></div>
                  <div class="stat-mini-box"><span>Focus</span><strong>${state.pomodoro.totalFocusMin}m</strong></div>
                  <div class="stat-mini-box"><span>Tabungan</span><strong>${fin.incomePct}%</strong></div>
                  <div class="stat-mini-box"><span>Avg Goals</span><strong>${goalsPct}%</strong></div>
                </div>
              </div>

              <div class="bento-2col" style="margin-bottom:14px;">
                <div style="padding:12px 14px;border-radius:14px;background:var(--bg-subtle);">
                  <strong style="font-size:13px;color:var(--emerald-600);display:block;margin-bottom:6px;">✅ Yang Sudah Bagus</strong>
                  ${strengths.map(s => `<p style="font-size:12px;margin-bottom:4px;line-height:1.45;">• ${s}</p>`).join("")}
                </div>
                <div style="padding:12px 14px;border-radius:14px;background:var(--bg-subtle);">
                  <strong style="font-size:13px;color:var(--rose-600);display:block;margin-bottom:6px;">🎯 Rekomendasi Perbaikan</strong>
                  ${improvements.map(s => `<p style="font-size:12px;margin-bottom:4px;line-height:1.45;">• ${s}</p>`).join("")}
                </div>
              </div>

              <button type="button" class="btn-primary" id="btn-save-sys-rec">
                💾 Simpan Rekap ${sysPeriod === "weekly" ? "Mingguan" : "Bulanan"} ke Riwayat Evaluasi
              </button>
            </div>

            <!-- Saved System Review Records -->
            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                <strong style="font-size:15px;">Riwayat Record Evaluasi (${savedRecords.length})</strong>
                <span style="font-size:11.5px;color:var(--text-muted);">Bandingkan perkembanganmu dari waktu ke waktu</span>
              </div>
              ${savedRecords.length ? `
                <div style="display:flex;flex-direction:column;gap:10px;">
                  ${savedRecords.map(rec => `
                    <div class="dl-row" style="align-items:center;">
                      <div style="width:44px;height:44px;border-radius:13px;background:var(--grad-brand);color:#fff;display:grid;place-items:center;font-weight:800;font-size:15px;flex-shrink:0;">${rec.score}</div>
                      <div style="flex:1;min-width:0;">
                        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                          <strong style="font-size:13.5px;">${esc(rec.label)}</strong>
                          <span class="ws-tag" style="margin:0;">${esc(rec.grade)}</span>
                        </div>
                        <p style="font-size:11.5px;color:var(--text-secondary);margin-top:2px;">${esc(rec.summary)}</p>
                        <span style="font-size:10.5px;color:var(--text-muted);">${esc(rec.date)}</span>
                      </div>
                      <button type="button" class="mini-act-btn danger" data-sys-del="${rec.id}">Hapus</button>
                    </div>
                  `).join("")}
                </div>
              ` : `<p style="font-size:12.5px;color:var(--text-secondary);text-align:center;padding:12px;">Belum ada record tersimpan. Klik tombol "Simpan Rekap" di atas untuk merekam hasil evaluasimu!</p>`}
            </div>
          ` : tab === "review" ? `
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

              <!-- Weekly / Monthly / Quarterly / Yearly Reflection Prompts (Video 1 + Notion) -->
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
                  <strong style="font-size:15px;">Life Reflection</strong>
                  <div style="display:flex;gap:5px;flex-wrap:wrap;">
                    ${[
                      ["weekly", "Mingguan"],
                      ["monthly", "Bulanan"],
                      ["quarterly", "Kuartal"],
                      ["yearly", "Tahunan"]
                    ].map(([pKey, pLabel]) => `
                      <button type="button" class="pill-btn ${(rv.period || "monthly") === pKey ? "brand" : ""}" data-rv-period="${pKey}" style="padding:4px 9px;font-size:11px;">${pLabel}</button>
                    `).join("")}
                  </div>
                </div>

                ${(rv.period || "monthly") === "weekly" ? `
                  <div class="field-group" style="margin-bottom:8px;">
                    <label class="field-label">Kemenangan Minggu Ini</label>
                    <textarea class="mini-textarea" id="rv-w-wins" rows="2">${esc(rv.weeklyNotes.wins)}</textarea>
                  </div>
                  <div class="field-group" style="margin-bottom:8px;">
                    <label class="field-label">Hambatan / Pelajaran</label>
                    <textarea class="mini-textarea" id="rv-w-block" rows="2">${esc(rv.weeklyNotes.blockers)}</textarea>
                  </div>
                  <div class="field-group" style="margin-bottom:0;">
                    <label class="field-label">Fokus Utama Minggu Depan</label>
                    <textarea class="mini-textarea" id="rv-w-next" rows="2">${esc(rv.weeklyNotes.nextFocus)}</textarea>
                  </div>
                ` : (rv.period || "monthly") === "quarterly" ? `
                  <div class="field-group" style="margin-bottom:8px;">
                    <label class="field-label">Sorotan Kuartal Ini</label>
                    <textarea class="mini-textarea" id="rv-q-hi" rows="3">${esc(rv.quarterlyNotes.highlight)}</textarea>
                  </div>
                  <div class="field-group" style="margin-bottom:0;">
                    <label class="field-label">Penyesuaian Kuartal Berikutnya</label>
                    <textarea class="mini-textarea" id="rv-q-adj" rows="3">${esc(rv.quarterlyNotes.adjustment)}</textarea>
                  </div>
                ` : (rv.period || "monthly") === "yearly" ? `
                  <div class="field-group" style="margin-bottom:8px;">
                    <label class="field-label">Top Pencapaian 2027</label>
                    <textarea class="mini-textarea" id="rv-y-top" rows="2" placeholder="10 pencapaian terbesarmu di 2027...">${esc(rv.yearlyNotes.topAchievements)}</textarea>
                  </div>
                  <div class="field-group" style="margin-bottom:8px;">
                    <label class="field-label">Skill Baru yang Terbukti</label>
                    <textarea class="mini-textarea" id="rv-y-skills" rows="2" placeholder="Skills, tools, or languages you built this year...">${esc(rv.yearlyNotes.verifiedSkills)}</textarea>
                  </div>
                  <div class="field-group" style="margin-bottom:0;">
                    <label class="field-label">Dibawa ke 2028</label>
                    <textarea class="mini-textarea" id="rv-y-next" rows="2" placeholder="Kebiasaan & target Q1 2028...">${esc(rv.yearlyNotes.carryover2028)}</textarea>
                  </div>
                ` : `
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
                `}
              </div>
            </div>
          ` : `
            <!-- Sealed Letters to Future Self (Video 1 Letters!) -->
            <div class="card" style="margin-bottom:14px;">
              <strong style="font-size:15px;display:block;margin-bottom:3px;">💌 Sealed With Love — My Letters</strong>
              <p style="font-size:12px;color:var(--text-secondary);">Tulis surat untuk dirimu di masa depan, pilih tanggal buka, dan klik amplop untuk membuka segelnya.</p>
            </div>
            <div class="envelope-grid">
              ${rv.letters.map(lt => `
                <div class="envelope-card" data-open-letter="${lt.id}" style="background:linear-gradient(135deg, ${lt.color} 0%, #5B000A 100%);cursor:pointer;">
                  <div class="envelope-flap"></div>
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;">
                    <div class="envelope-seal">${lt.opened ? "🔓" : "💌"}</div>
                    <button type="button" class="mini-act-btn danger" data-lt-del="${lt.id}" style="background:rgba(255,255,255,0.22);color:#fff;border-color:rgba(255,255,255,0.35);">Hapus</button>
                  </div>
                  <span class="envelope-to">${esc(lt.recipient)}</span>
                  <strong>${esc(lt.title)}</strong>
                  <span class="envelope-date">Buka: ${esc(lt.unlockDate)}</span>
                </div>
              `).join("")}
            </div>
          `}
        </div>
      `,
      bind(el, app) {
        el.querySelector("#rv-back").addEventListener("click", () => app.navigate("home"));
        el.querySelectorAll("[data-lt-del]").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            Store.update(s => { s.reviews.letters = s.reviews.letters.filter(x => x.id !== btn.dataset.ltDel); });
            app.toast("Surat dihapus");
            app.render(true);
          });
        });
        el.querySelectorAll("[data-rvtab]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.reviews.tab = btn.dataset.rvtab; });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-sys-period]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.reviews.sysPeriod = btn.dataset.sysPeriod; });
            app.render(true);
          });
        });
        el.querySelector("#btn-save-sys-rec")?.addEventListener("click", () => {
          const t = Store.getTodayInfo();
          Store.update(s => {
            s.reviews.systemRecords = Array.isArray(s.reviews.systemRecords) ? s.reviews.systemRecords : [];
            s.reviews.systemRecords.unshift({
              id: "sr" + Date.now(),
              period: sysPeriod,
              label: sysPeriod === "weekly" ? `Rekap Mingguan • ${t.fullLabel}` : `Rekap Bulanan • ${t.monthName} ${t.year}`,
              date: `${t.fullLabel} (${t.timeStr})`,
              score: sysScore,
              grade: sysGrade,
              summary: `Habits ${hStats.pct}% · Tugas ${tasksDone}/${tasksTotal} · Fokus ${state.pomodoro.totalFocusMin}m · Tabungan ${fin.incomePct}% · Goals ${goalsPct}%`
            });
          });
          app.toast("💾 Rekap evaluasi sistem berhasil disimpan!");
          app.render(true);
        });
        el.querySelectorAll("[data-sys-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              s.reviews.systemRecords = (s.reviews.systemRecords || []).filter(r => r.id !== btn.dataset.sysDel);
            });
            app.toast("Record evaluasi dihapus");
            app.render(true);
          });
        });

        el.querySelectorAll("[data-rv-period]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.reviews.period = btn.dataset.rvPeriod; });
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
        el.querySelector("#rv-w-wins")?.addEventListener("input", e => Store.update(s => { s.reviews.weeklyNotes.wins = e.target.value; }));
        el.querySelector("#rv-w-block")?.addEventListener("input", e => Store.update(s => { s.reviews.weeklyNotes.blockers = e.target.value; }));
        el.querySelector("#rv-w-next")?.addEventListener("input", e => Store.update(s => { s.reviews.weeklyNotes.nextFocus = e.target.value; }));
        el.querySelector("#rv-q-hi")?.addEventListener("input", e => Store.update(s => { s.reviews.quarterlyNotes.highlight = e.target.value; }));
        el.querySelector("#rv-q-adj")?.addEventListener("input", e => Store.update(s => { s.reviews.quarterlyNotes.adjustment = e.target.value; }));
        el.querySelector("#rv-y-top")?.addEventListener("input", e => Store.update(s => { s.reviews.yearlyNotes.topAchievements = e.target.value; }));
        el.querySelector("#rv-y-skills")?.addEventListener("input", e => Store.update(s => { s.reviews.yearlyNotes.verifiedSkills = e.target.value; }));
        el.querySelector("#rv-y-next")?.addEventListener("input", e => Store.update(s => { s.reviews.yearlyNotes.carryover2028 = e.target.value; }));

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
              <div class="card fx-letter-paper" style="box-shadow:none;background:var(--bg-subtle);line-height:1.7;font-size:13.5px;white-space:pre-wrap;margin-bottom:14px;">${esc(lt.body)}</div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <button class="pill-btn" id="lt-del" style="font-size:11.5px;color:var(--rose-600);">Hapus Surat</button>
                <button class="pill-btn brand" id="lt-close">Tutup Amplop</button>
              </div>
            `, (mEl) => {
              mEl.querySelector("#lt-close").addEventListener("click", () => { app.closeModal(); app.render(true); });
              mEl.querySelector("#lt-del").addEventListener("click", () => {
                Store.update(s => { s.reviews.letters = s.reviews.letters.filter(x => x.id !== lt.id); });
                app.closeModal();
                app.toast("Surat dihapus");
                app.render(true);
              });
            });
          });
        });

        el.querySelector("#lt-new-btn")?.addEventListener("click", () => {
          app.openModal(`
            <h3 style="font-size:18px;font-weight:700;margin-bottom:12px;">Tulis Surat untuk Masa Depan</h3>
            <form id="lt-form">
              <div class="field-group"><label class="field-label">Kepada</label><div class="field-input-wrap"><select id="lt-rec" style="width:100%;border:none;background:transparent;font-weight:600;color:var(--text-primary);"><option>Dear future me</option><option>The person I'm becoming</option><option>My younger self</option><option>Someone I love</option></select></div></div>
              <div class="field-group"><label class="field-label">Judul Surat</label><div class="field-input-wrap"><input id="lt-title" placeholder="e.g. A Note for My Future Self" required /></div></div>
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
              window.Notesy.Motion?.burst(window.innerWidth / 2, window.innerHeight * 0.4, "gold", 26);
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
  function buildBloomingFlowerSvg(stage, petal, inner, center, isDark) {
    const soil = isDark ? "#5C3743" : "#A67C68";
    const soilHi = isDark ? "#754756" : "#C49A82";
    const stem = isDark ? "#7FD1A7" : "#3E8E62";
    const leaf = isDark ? "#96E0B9" : "#52A877";
    const leafDark = isDark ? "#67B88E" : "#367E56";
    const spark = isDark ? "#FDE68A" : "#E59A38";

    if (stage <= 0) {
      // Stage 0: Benih (Seed in warm soil)
      return `
        <svg class="flower-svg" viewBox="0 0 120 120" aria-hidden="true">
          <ellipse cx="60" cy="100" rx="40" ry="11" fill="${soil}" opacity="0.9"/>
          <ellipse cx="60" cy="98" rx="30" ry="7" fill="${soilHi}" opacity="0.55"/>
          <g class="flower-sway">
            <path d="M60 80 C66 80 69 87 67 93 C64 98 56 98 53 93 C51 87 54 80 60 80 Z" fill="#D9A86C" stroke="#9C6B3B" stroke-width="1.8"/>
            <path d="M60 82 C61 86 61 91 60 95" stroke="#9C6B3B" stroke-width="1.3" fill="none" stroke-linecap="round"/>
            <circle cx="57" cy="86" r="1.8" fill="#FFF3D6" opacity="0.8"/>
          </g>
          <circle class="flower-sparkle" cx="76" cy="76" r="2.2" fill="${spark}"/>
        </svg>
      `;
    }

    if (stage === 1) {
      // Stage 1: Tunas (Sprout emerging from soil)
      return `
        <svg class="flower-svg" viewBox="0 0 120 120" aria-hidden="true">
          <ellipse cx="60" cy="102" rx="40" ry="10" fill="${soil}" opacity="0.9"/>
          <ellipse cx="60" cy="100" rx="28" ry="6" fill="${soilHi}" opacity="0.5"/>
          <g class="flower-sway">
            <path d="M60 99 Q58 84 60 72" stroke="${stem}" stroke-width="4" fill="none" stroke-linecap="round"/>
            <path d="M60 76 C50 65 39 67 42 76 C45 84 56 82 60 76 Z" fill="${leaf}"/>
            <path d="M60 74 C70 62 81 65 78 74 C75 82 64 81 60 74 Z" fill="${leafDark}"/>
          </g>
        </svg>
      `;
    }

    if (stage === 2) {
      // Stage 2: Tumbuh Daun (Tall stem & lush leaves)
      return `
        <svg class="flower-svg" viewBox="0 0 120 120" aria-hidden="true">
          <ellipse cx="60" cy="104" rx="40" ry="9" fill="${soil}" opacity="0.9"/>
          <ellipse cx="60" cy="102" rx="28" ry="5.5" fill="${soilHi}" opacity="0.5"/>
          <g class="flower-sway">
            <path d="M60 101 Q56 76 60 48" stroke="${stem}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
            <path d="M59 86 C43 75 31 80 36 89 C41 97 54 93 59 86 Z" fill="${leafDark}"/>
            <path d="M60 80 C76 69 88 74 83 83 C78 91 65 87 60 80 Z" fill="${leaf}"/>
            <path d="M59 64 C46 52 36 56 41 65 C45 72 55 70 59 64 Z" fill="${leaf}"/>
            <path d="M60 58 C73 46 83 50 78 59 C74 66 64 64 60 58 Z" fill="${leafDark}"/>
            <ellipse cx="60" cy="46" rx="4.5" ry="6" fill="${leaf}"/>
          </g>
        </svg>
      `;
    }

    if (stage === 3) {
      // Stage 3: Kuncup Bunga (Plump colored flower bud ready to bloom)
      return `
        <svg class="flower-svg" viewBox="0 0 120 120" aria-hidden="true">
          <ellipse cx="60" cy="105" rx="40" ry="9" fill="${soil}" opacity="0.9"/>
          <g class="flower-sway">
            <path d="M60 102 Q56 76 60 46" stroke="${stem}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
            <path d="M59 86 C42 75 30 81 36 90 C42 97 54 93 59 86 Z" fill="${leafDark}"/>
            <path d="M60 76 C77 65 89 71 83 80 C77 88 65 83 60 76 Z" fill="${leaf}"/>
            <g class="petal-bloom" style="transform-origin:60px 46px;">
              <path d="M60 24 C71 31 73 45 60 51 C47 45 49 31 60 24 Z" fill="${petal}"/>
              <path d="M60 28 C67 34 67 44 60 49 C53 44 53 34 60 28 Z" fill="${inner}" opacity="0.85"/>
              <path d="M50 44 C54 52 60 52 60 52 C60 52 66 52 70 44 C66 47 63 48 60 45 C57 48 54 47 50 44 Z" fill="${leafDark}"/>
            </g>
          </g>
          <circle class="flower-sparkle" cx="40" cy="34" r="2.3" fill="${spark}"/>
          <circle class="flower-sparkle" cx="81" cy="30" r="2" fill="${spark}" style="animation-delay:0.8s;"/>
        </svg>
      `;
    }

    // Stage 4: Mekar Sempurna (Full Animated Blooming Flower!)
    return `
      <svg class="flower-svg" viewBox="0 0 120 120" aria-hidden="true">
        <ellipse cx="60" cy="107" rx="40" ry="8.5" fill="${soil}" opacity="0.9"/>
        <ellipse cx="60" cy="105" rx="28" ry="5" fill="${soilHi}" opacity="0.5"/>
        <g class="flower-sway">
          <path d="M60 104 Q56 78 60 46" stroke="${stem}" stroke-width="4.4" fill="none" stroke-linecap="round"/>
          <path d="M59 88 C41 76 29 82 35 91 C41 99 54 94 59 88 Z" fill="${leafDark}"/>
          <path d="M60 76 C78 64 90 70 84 79 C78 87 65 83 60 76 Z" fill="${leaf}"/>
          <g class="petal-bloom" style="transform-origin:60px 42px;">
            ${[0, 60, 120, 180, 240, 300].map(deg => `
              <ellipse cx="60" cy="23" rx="11.5" ry="18" fill="${petal}" transform="rotate(${deg} 60 42)" opacity="0.95"/>
            `).join("")}
            ${[30, 90, 150, 210, 270, 330].map(deg => `
              <ellipse cx="60" cy="27" rx="8.5" ry="13.5" fill="${inner}" transform="rotate(${deg} 60 42)" opacity="0.92"/>
            `).join("")}
            <circle cx="60" cy="42" r="11.5" fill="${center}"/>
            <circle cx="56" cy="39" r="2.2" fill="#FFFDF5" opacity="0.75"/>
            <circle cx="64" cy="44" r="1.6" fill="#FFFDF5" opacity="0.6"/>
            <circle cx="60" cy="46" r="1.4" fill="#FFFDF5" opacity="0.55"/>
          </g>
        </g>
        <path class="flower-sparkle" d="M26 26 L28 31 L33 33 L28 35 L26 40 L24 35 L19 33 L24 31 Z" fill="${spark}"/>
        <path class="flower-sparkle" d="M93 20 L94.8 24 L99 25.5 L94.8 27 L93 31 L91.2 27 L87 25.5 L91.2 24 Z" fill="${spark}" style="animation-delay:0.65s;"/>
        <circle class="flower-sparkle" cx="88" cy="54" r="2.4" fill="${spark}" style="animation-delay:1.2s;"/>
      </svg>
    `;
  }

  function pctToStage(pct) {
    if (pct >= 90) return { stage: 4, label: "Mekar Sempurna ✨" };
    if (pct >= 65) return { stage: 3, label: "Kuncup Bunga" };
    if (pct >= 40) return { stage: 2, label: "Tumbuh Daun" };
    if (pct >= 15) return { stage: 1, label: "Tunas" };
    return { stage: 0, label: "Benih" };
  }

  window.Notesy.Screens.lifestyle = () => {
    const { Icons, Store } = window.Notesy;
    const state = Store.get();
    const isDark = state.theme === "dark";
    const lf = state.lifestyle;
    const tab = lf.tab || "selfcare";

    const sleepScore = Math.min(30, Math.round((state.sleep.hours / 8) * 30));
    const waterScore = Math.min(25, Math.round((state.water.glasses / Math.max(1, state.water.goal)) * 25));
    const moodScore = Math.min(25, Math.round(((state.checkin?.energy || 4) / 5) * 25));
    const moveScore = state.workout.done ? 20 : Math.min(20, Math.round((state.workout.steps / Math.max(1, state.workout.stepsGoal)) * 20));
    const battery = Math.min(100, sleepScore + waterScore + moodScore + moveScore);

    const yogaPoses = [
      { name: "Easy Seat (Sukhasana)", sec: 120, cue: "Duduk tegak, rilekskan bahu, tarik napas 4 detik & hembuskan 6 detik.", emoji: "🧘‍♀️" },
      { name: "Cat-Cow Stretch", sec: 90, cue: "Lengkungkan punggung pelan mengikuti ritme napas untuk melepas pegal bahu.", emoji: "🐈" },
      { name: "Child's Pose (Balasana)", sec: 120, cue: "Rentangkan tangan ke depan, istirahatkan dahi, biarkan pikiran tenang.", emoji: "🌿" },
      { name: "Seated Forward Fold", sec: 90, cue: "Regangkan punggung bawah dan hamstring setelah duduk lama belajar.", emoji: "🌸" },
      { name: "Savasana Rest", sec: 180, cue: "Pejamkan mata, lemaskan seluruh tubuh, dan tutup sesi dengan rasa syukur.", emoji: "🌙" }
    ];
    const pose = yogaPoses[lf.yogaPoseIdx % yogaPoses.length];
    const fmtSec = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    const trips = Array.isArray(lf.trips) ? lf.trips : [];
    const activeTripIdx = Math.min(Math.max(0, Number(lf.activeTripIdx || 0)), Math.max(0, trips.length - 1));
    const trip = trips[activeTripIdx] || null;
    const calcDaysLeft = (t) => {
      if (t?.startDate) {
        const diff = Math.ceil((new Date(t.startDate + "T00:00:00") - new Date()) / 86400000);
        return Math.max(0, diff);
      }
      return Number(t?.daysLeft || 0);
    };

    // Real live activity progress mapped to 6 blooming flowers in Focus Garden!
    const careTotal = Math.max(1, lf.selfCareChecks.length);
    const careDone = lf.selfCareChecks.filter(c => c.done).length;
    const carePct = Math.round((careDone / careTotal) * 100);

    const yogaDoneCount = Number(lf.yogaCompletedCount || 0);
    const yogaPct = Math.min(100, Math.round((Math.min(yogaDoneCount, 3) / 3) * 60 + (battery / 100) * 40));

    const mb = lf.mealBalance || {};
    const mealSum = (mb.veggies || 0) + (mb.protein || 0) + (mb.carbs || 0) + (mb.fruit || 0);
    const mealPct = Math.min(100, Math.round((mealSum / 12) * 100));
    const athPct = Math.min(100, Math.round(((lf.athlete?.weeklyKm || 0) / Math.max(1, lf.athlete?.weeklyGoalKm || 10)) * 100));
    const bodyPct = Math.round((mealPct * 0.6) + (athPct * 0.4));

    const bookPct = lf.books.length
      ? Math.round(lf.books.reduce((acc, b) => acc + Math.min(100, (b.page / Math.max(1, b.totalPages)) * 100), 0) / lf.books.length)
      : 0;

    const cleanRooms = lf.homeRooms.filter(r => r.clean).length;
    const roomPct = lf.homeRooms.length ? Math.round((cleanRooms / lf.homeRooms.length) * 100) : 0;
    const grcDone = lf.grocery.filter(g => g.done).length;
    const grcPct = lf.grocery.length ? Math.round((grcDone / lf.grocery.length) * 100) : 0;
    const homePct = Math.round((roomPct * 0.65) + (grcPct * 0.35));

    const packList = trip?.packing || [];
    const packDone = packList.filter(p => p.done).length;
    const travelPct = packList.length ? Math.round((packDone / packList.length) * 100) : 0;

    const gardenFlowers = [
      {
        id: "sakura",
        name: "Bunga Sakura",
        focus: "Self-Care & Rutinitas",
        metric: `${careDone}/${lf.selfCareChecks.length} checklist My Care Today`,
        pct: carePct,
        targetTab: "selfcare",
        petal: "#F4A6BE",
        inner: "#FBD1DF",
        center: "#F7D070"
      },
      {
        id: "lotus",
        name: "Bunga Teratai",
        focus: "Yoga & Pernapasan",
        metric: `${yogaDoneCount} sesi yoga • Battery ${battery}/100`,
        pct: yogaPct,
        targetTab: "selfcare",
        petal: "#E0A4D8",
        inner: "#F3CFF0",
        center: "#F8D882"
      },
      {
        id: "sunflower",
        name: "Bunga Matahari",
        focus: "Body, Nutrisi & Olahraga",
        metric: `${mealSum}/12 porsi makan • ${lf.athlete.weeklyKm}/${lf.athlete.weeklyGoalKm} km`,
        pct: bodyPct,
        targetTab: "selfcare",
        petal: "#F5C453",
        inner: "#FBE08B",
        center: "#8C5835"
      },
      {
        id: "tulip",
        name: "Bunga Mawar Tulip",
        focus: "Books & Wawasan",
        metric: `${lf.books.length} buku • rata-rata baca ${bookPct}%`,
        pct: bookPct,
        targetTab: "books",
        petal: "#EE8AA3",
        inner: "#F8BCCB",
        center: "#FBE29D"
      },
      {
        id: "lavender",
        name: "Bunga Lavender",
        focus: "Home & Kerapian",
        metric: `${cleanRooms}/${lf.homeRooms.length} ruangan rapi • ${grcDone}/${lf.grocery.length} belanja`,
        pct: homePct,
        targetTab: "home",
        petal: "#C1B3F8",
        inner: "#DDD6FE",
        center: "#F9E29C"
      },
      {
        id: "hibiscus",
        name: "Bunga Kembang Sepatu",
        focus: "Travel & Eksplorasi",
        metric: `${packDone}/${packList.length} perlengkapan packing siap`,
        pct: travelPct,
        targetTab: "travel",
        petal: "#F2948A",
        inner: "#FBC1B8",
        center: "#F9DF8B"
      }
    ];

    const avgGardenPct = Math.round(gardenFlowers.reduce((s, f) => s + f.pct, 0) / gardenFlowers.length);
    const bloomedCount = gardenFlowers.filter(f => f.pct >= 90).length;

    return {
      activeTab: "lifestyle",
      html: `
        <div class="screen">
          <div class="sub-header">
            <button class="icon-btn" id="lf-back" aria-label="Back">${Icons.get("back", 18, 2.2)}</button>
            <div class="sub-header-titles">
              <h1>Self-Care & Life Spaces</h1>
              <p>Jaga energi harian, yoga, nutrisi, bacaan, rumah & lihat bungamu mekar</p>
            </div>
            ${tab === "books" ? `<button class="pill-btn brand" id="lf-add-book">${Icons.get("plus", 14, 2.4)} Buku</button>` : ""}
            ${tab === "travel" ? `<button class="pill-btn brand" id="lf-add-trip">${Icons.get("plus", 14, 2.4)} Tujuan Baru</button>` : ""}
            ${tab === "home" ? `<button class="pill-btn brand" id="lf-add-room">${Icons.get("plus", 14, 2.4)} Area</button>` : ""}
          </div>

          <div class="seg-tabs cols-5">
            <button class="seg-tab ${tab === "selfcare" ? "active" : ""}" data-lftab="selfcare">Self-Care & Yoga</button>
            <button class="seg-tab ${tab === "travel" ? "active" : ""}" data-lftab="travel">Travel Planner</button>
            <button class="seg-tab ${tab === "books" ? "active" : ""}" data-lftab="books">Books (${lf.books.length})</button>
            <button class="seg-tab ${tab === "home" ? "active" : ""}" data-lftab="home">Home & Meal</button>
            <button class="seg-tab ${tab === "garden" ? "active" : ""}" data-lftab="garden">Focus Garden 🌸</button>
          </div>

          ${tab === "selfcare" ? `
            <div class="bento-2col" style="margin-bottom:16px;">
              <!-- Daily Battery + Self-Care Jar (Larger & Clearer!) -->
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <strong style="font-size:16px;">🔋 Daily Battery</strong>
                  <span class="ws-tag" style="margin:0;font-size:12px;">${battery >= 75 ? "Prima ✨" : battery >= 50 ? "Stabil 🌷" : "Butuh Istirahat 🌙"}</span>
                </div>
                <div style="display:flex;align-items:baseline;gap:8px;margin-bottom:6px;">
                  <strong style="font-size:36px;line-height:1;">${battery}</strong>
                  <span style="font-size:14px;color:var(--text-secondary);">/ 100 energi</span>
                </div>
                <div class="bar-track" style="height:11px;margin-bottom:10px;">
                  <div class="bar-fill" style="width:${battery}%;background:var(--grad-brand);"></div>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;font-size:12px;color:var(--text-secondary);">
                  <span class="ws-tag" style="margin:0;background:var(--bg-surface-soft);color:var(--text-primary);">😴 Tidur ${sleepScore}/30</span>
                  <span class="ws-tag" style="margin:0;background:var(--bg-surface-soft);color:var(--text-primary);">💧 Air ${waterScore}/25</span>
                  <span class="ws-tag" style="margin:0;background:var(--bg-surface-soft);color:var(--text-primary);">✨ Mood ${moodScore}/25</span>
                  <span class="ws-tag" style="margin:0;background:var(--bg-surface-soft);color:var(--text-primary);">🚶‍♀️ Gerak ${moveScore}/20</span>
                </div>
                <div class="jar-pull-box" id="selfcare-jar-box">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                    <span style="font-size:13px;font-weight:800;color:var(--rose-500);display:flex;align-items:center;gap:6px;">
                      <span id="jar-shake-icon" style="display:inline-block;font-size:22px;">🫙</span> Self-Care Jar
                    </span>
                    <button type="button" class="mini-act-btn" id="btn-add-jar-note">+ Tambah Ide</button>
                  </div>
                  <p id="jar-pulled-text" style="font-size:14px;margin:8px 0 12px;line-height:1.55;color:var(--text-primary);">${esc(lf.selfCarePulled)}</p>
                  <button type="button" class="pill-btn brand" id="btn-pull-jar" style="font-size:13px;padding:8px 14px;">Ambil Ide Self-Care ✨</button>
                </div>
              </div>

              <!-- Live Guided Yoga Flow + Breathing Halo -->
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;">
                  <div>
                    <strong style="font-size:16px;display:block;">🧘‍♀️ Yoga & Pernapasan</strong>
                    <span style="font-size:12px;color:var(--text-secondary);">${yogaDoneCount} sesi selesai • menumbuhkan Bunga Teratai</span>
                  </div>
                  <span class="ws-tag" style="margin:0;font-size:12px;">Pose ${(lf.yogaPoseIdx % yogaPoses.length) + 1} / ${yogaPoses.length}</span>
                </div>
                <div class="yoga-stage" id="yoga-stage">
                  <div class="yoga-emoji" id="yoga-halo">${pose.emoji}</div>
                  <div style="flex:1;min-width:0;">
                    <strong style="font-size:17px;display:block;">${esc(pose.name)}</strong>
                    <div style="display:flex;align-items:center;gap:8px;margin:6px 0 7px;flex-wrap:wrap;">
                      <span class="time-badge" id="yoga-timer-disp" style="font-size:14px;">⏱ ${fmtSec(pose.sec)}</span>
                      <span id="yoga-breath-cue" style="font-size:12.5px;font-weight:700;color:var(--rose-500);">Siap mulai</span>
                    </div>
                    <p style="font-size:13.5px;color:var(--text-secondary);line-height:1.5;">${esc(pose.cue)}</p>
                  </div>
                </div>
                <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap;">
                  <button type="button" class="pill-btn" id="yoga-prev" style="font-size:13px;">← Prev</button>
                  <button type="button" class="pill-btn brand" id="yoga-play" style="flex:1;justify-content:center;font-size:13px;">▶ Mulai Pose</button>
                  <button type="button" class="pill-btn" id="yoga-done-now" style="font-size:12.5px;" title="Tandai pose ini selesai">✓ Selesai</button>
                  <button type="button" class="pill-btn" id="yoga-next" style="font-size:13px;">Next →</button>
                </div>
              </div>
            </div>

            <!-- Body Meal Plate + Athlete + Editable Care Checklist -->
            <div class="wellness-row">
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                  <strong style="font-size:16px;">🍽️ Body & Meal Balance</strong>
                  <span class="ws-tag" style="margin:0;font-size:12px;">${mealSum}/12 porsi</span>
                </div>
                <p style="font-size:13px;color:var(--text-secondary);margin-bottom:12px;">Ketuk tiap kelompok makanan setiap kali makan (target 3 porsi/hari):</p>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                  ${[
                    ["veggies", "🥦", "Sayuran"],
                    ["protein", "🍳", "Protein"],
                    ["carbs", "🍚", "Karbo"],
                    ["fruit", "🍓", "Buah"]
                  ].map(([k, em, label]) => `
                    <button type="button" class="meal-pill-btn" data-meal-k="${k}">
                      <span style="display:flex;align-items:center;gap:8px;"><span class="sc-em">${em}</span> ${label}</span>
                      <strong>${lf.mealBalance[k] || 0}/3</strong>
                    </button>
                  `).join("")}
                </div>
                <div style="margin-top:16px;padding-top:14px;border-top:1px dashed var(--border-subtle);">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                    <strong style="font-size:15px;display:flex;align-items:center;gap:7px;">
                      <span style="font-size:22px;">🏃‍♀️</span> ${esc(lf.athlete.raceName)}
                    </strong>
                    <div style="display:flex;align-items:center;gap:6px;">
                      <span class="ws-tag" style="margin:0;font-size:12px;">${lf.athlete.weeklyKm} / ${lf.athlete.weeklyGoalKm} km</span>
                      <button type="button" class="mini-act-btn" id="ath-edit-goal">Edit Target</button>
                    </div>
                  </div>
                  <div class="bar-track" style="height:8px;margin-top:8px;">
                    <div class="bar-fill" style="width:${athPct}%;background:var(--grad-brand);"></div>
                  </div>
                  <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
                    <button type="button" class="pill-btn brand" id="ath-add-km" style="font-size:12.5px;">+ 1.5 km lari/jalan</button>
                    <button type="button" class="pill-btn" id="ath-reset-km" style="font-size:12.5px;">Reset</button>
                  </div>
                </div>
              </div>

              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                  <strong style="font-size:16px;">🌸 My Care Today</strong>
                  <span class="ws-tag" style="margin:0;font-size:12px;">${careDone}/${lf.selfCareChecks.length} selesai</span>
                </div>
                <p style="font-size:12.5px;color:var(--text-secondary);margin-bottom:10px;">Centang, ketuk teks untuk edit, atau tambah rutinitas self-care sendiri:</p>
                <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
                  ${lf.selfCareChecks.map(c => `
                    <div class="ci-row ${c.done ? "is-done" : ""}" style="cursor:default;padding:10px 12px;">
                      <button type="button" class="check-box ${c.done ? "checked" : ""}" data-scc-id="${c.id}" aria-label="Centang">${Icons.get("check", 13, 2.8)}</button>
                      <input type="text" class="inline-edit-input" data-scc-edit="${c.id}" value="${esc(c.text)}" style="font-size:14px;${c.done ? "text-decoration:line-through;opacity:0.65;" : ""}" />
                      <button type="button" class="mini-act-btn danger" data-scc-del="${c.id}" aria-label="Hapus">×</button>
                    </div>
                  `).join("")}
                </div>
                <form id="scc-quick-form" style="display:flex;gap:8px;">
                  <input id="scc-quick-inp" class="mini-input" style="flex:1;font-size:13px;" placeholder="+ Tambah rutinitas self-care (mis. Skincare malam)..." />
                  <button type="submit" class="pill-btn brand" style="padding:7px 14px;font-size:12px;">Tambah</button>
                </form>
              </div>
            </div>
          ` : tab === "travel" ? `
            <!-- Multi-Destination Selector Bar -->
            <div class="trip-chip-bar">
              ${trips.map((tr, idx) => `
                <button type="button" class="trip-chip ${idx === activeTripIdx ? "active" : ""}" data-pick-trip="${idx}">
                  ✈️ ${esc(tr.city || tr.to || "Perjalanan")}
                </button>
              `).join("")}
              <button type="button" class="pill-btn" id="tr-add-trip-chip" style="font-size:12px;padding:7px 12px;">+ Tambah Tujuan</button>
            </div>

            ${trip ? `
              <!-- Editable Boarding Pass -->
              <div class="boarding-pass" style="margin-bottom:16px;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;">
                  <div>
                    <span class="ws-tag" style="margin:0;">BOARDING PASS • ${calcDaysLeft(trip)} HARI LAGI</span>
                    <h2 style="font-size:23px;font-weight:700;margin-top:6px;">${esc(trip.from)} ✈️ ${esc(trip.to)} — ${esc(trip.city)}</h2>
                    <p style="font-size:13px;opacity:0.92;margin-top:2px;">${esc(trip.dates || "Tanggal fleksibel")} • Budget: ${Store.formatIDR(trip.budget || 0)}</p>
                  </div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button type="button" class="pill-btn" id="tr-edit-trip" style="font-size:11.5px;padding:6px 11px;">Edit Tujuan</button>
                    ${trips.length > 1 ? `<button type="button" class="mini-act-btn danger" id="tr-del-trip">Hapus</button>` : ""}
                  </div>
                </div>
              </div>

              <div class="bento-2col">
                <div style="display:flex;flex-direction:column;gap:14px;">
                  <!-- Editable Day-by-Day Itinerary -->
                  <div class="card">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                      <div>
                        <strong style="font-size:15.5px;display:block;">🗓️ Rencana Perjalanan (Itinerary)</strong>
                        <span style="font-size:11.5px;color:var(--text-secondary);">Ketuk teks untuk langsung edit, atau tambah agenda baru</span>
                      </div>
                      <button type="button" class="pill-btn brand" id="tr-add-agenda" style="font-size:11.5px;padding:5px 11px;">+ Agenda</button>
                    </div>
                    ${(trip.days || []).length ? trip.days.map((d, dIdx) => `
                      <div style="margin-bottom:12px;">
                        <span class="ws-tag" style="margin-bottom:6px;">${esc(d.label)}</span>
                        <div style="display:flex;flex-direction:column;gap:6px;">
                          ${(d.items || []).map((it, iIdx) => `
                            <div style="display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:10px;background:var(--bg-surface-soft);border:1px solid var(--border-subtle);">
                              <span style="color:var(--rose-500);font-weight:800;">•</span>
                              <input type="text" class="inline-edit-input" data-ag-edit="${dIdx}:${iIdx}" value="${esc(it)}" style="font-size:13px;" />
                              <button type="button" class="mini-act-btn danger" data-ag-del="${dIdx}:${iIdx}" aria-label="Hapus agenda">×</button>
                            </div>
                          `).join("")}
                        </div>
                      </div>
                    `).join("") : `
                      <p style="font-size:13px;color:var(--text-secondary);padding:6px 0;">Belum ada rencana kegiatan. Klik "+ Agenda" untuk mulai menyusun itinerary!</p>
                    `}
                  </div>

                  <!-- Editable Bookings & Codes -->
                  <div class="card">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                      <strong style="font-size:15.5px;">🎫 Tiket & Booking</strong>
                      <button type="button" class="pill-btn brand" id="tr-add-booking" style="font-size:11.5px;padding:5px 11px;">+ Booking</button>
                    </div>
                    ${(trip.bookings || []).length ? trip.bookings.map((b, bIdx) => `
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 0;border-bottom:1px solid var(--border-subtle);flex-wrap:wrap;">
                        <div style="flex:1;min-width:130px;">
                          <strong style="font-size:13.5px;display:block;">${esc(b.title)}</strong>
                          <span style="font-size:12px;color:var(--text-secondary);">${esc(b.date)}</span>
                        </div>
                        <div style="display:flex;align-items:center;gap:6px;">
                          <span class="time-badge">${esc(b.code)}</span>
                          <button type="button" class="mini-act-btn" data-bk-tr-edit="${bIdx}">Edit</button>
                          <button type="button" class="mini-act-btn danger" data-bk-tr-del="${bIdx}">×</button>
                        </div>
                      </div>
                    `).join("") : `
                      <p style="font-size:13px;color:var(--text-secondary);padding:6px 0;">Belum ada catatan tiket atau hotel.</p>
                    `}
                  </div>
                </div>

                <!-- Editable & Inline Quick-Add Packing List -->
                <div class="card" style="align-self:start;">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                    <strong style="font-size:15.5px;">🧳 Packing List</strong>
                    <span class="ws-tag" style="margin:0;">${(trip.packing || []).filter(p => p.done).length}/${(trip.packing || []).length} siap</span>
                  </div>
                  <p style="font-size:12px;color:var(--text-secondary);margin-bottom:10px;">Centang, edit langsung, atau tambah barang bawaan di bawah:</p>
                  <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
                    ${(trip.packing || []).length ? trip.packing.map((p, idx) => `
                      <div class="ci-row ${p.done ? "is-done" : ""}" style="cursor:default;padding:8px 10px;">
                        <button type="button" class="check-box ${p.done ? "checked" : ""}" data-pack-idx="${idx}" aria-label="Centang">${Icons.get("check", 12, 2.8)}</button>
                        <input type="text" class="inline-edit-input" data-pack-edit="${idx}" value="${esc(p.text)}" style="font-size:13.5px;${p.done ? "text-decoration:line-through;opacity:0.65;" : ""}" />
                        <button type="button" class="mini-act-btn danger" data-pack-del="${idx}" aria-label="Hapus barang">×</button>
                      </div>
                    `).join("") : `
                      <p style="font-size:12.5px;color:var(--text-muted);padding:4px 0;">Belum ada daftar barang bawaan.</p>
                    `}
                  </div>
                  <form id="pack-quick-form" style="display:flex;gap:8px;">
                    <input id="pack-quick-inp" class="mini-input" style="flex:1;font-size:13px;" placeholder="+ Tambah barang bawaan (mis. Charger, KTP)..." />
                    <button type="submit" class="pill-btn brand" style="padding:7px 14px;font-size:12px;">Tambah</button>
                  </form>
                </div>
              </div>
            ` : `
              <div class="card" style="text-align:center;padding:28px;">
                <p style="font-size:14px;color:var(--text-secondary);margin-bottom:12px;">Belum ada rencana perjalanan. Mau pergi ke mana berikutnya?</p>
                <button type="button" class="pill-btn brand" id="tr-empty-add">+ Tambah Tujuan Perjalanan</button>
              </div>
            `}
          ` : tab === "books" ? `
            <!-- Books Tracker -->
            <div class="wellness-row">
              ${lf.books.map(bk => {
                const pct = Math.min(100, Math.round((bk.page / Math.max(1, bk.totalPages)) * 100));
                return `
                  <div class="card">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                      <span class="ws-tag" style="margin:0;">${bk.status === "reading" ? "📖 Sedang Dibaca" : bk.status === "done" ? "✅ Selesai" : "🔖 Ingin Dibaca"}</span>
                      <div style="display:flex;gap:3px;">
                        ${[1, 2, 3, 4, 5].map(st => `
                          <button type="button" data-bk-rate="${bk.id}" data-rate="${st}" style="font-size:16px;color:${st <= (bk.rating || 0) ? "var(--amber-500)" : "var(--border-strong)"};" title="Rate ${st}/5">★</button>
                        `).join("")}
                      </div>
                    </div>
                    <strong style="font-size:16px;display:block;">${esc(bk.title)}</strong>
                    <span style="font-size:13px;color:var(--text-secondary);">${esc(bk.author)}</span>
                    ${bk.quote ? `<p style="font-size:12.5px;font-style:italic;color:var(--text-secondary);margin:8px 0;padding-left:8px;border-left:2px solid var(--rose-400);">"${esc(bk.quote)}"</p>` : ""}
                    <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:700;margin:8px 0 4px;">
                      <span>Hal ${bk.page} / ${bk.totalPages}</span><span>${pct}%</span>
                    </div>
                    <div class="bar-track" style="height:8px;margin-bottom:10px;">
                      <div class="bar-fill" style="width:${pct}%;background:var(--grad-brand);"></div>
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                      <button type="button" class="pill-btn brand" data-bk-inc="${bk.id}" style="font-size:12px;padding:6px 12px;">+15 halaman</button>
                      <span style="display:inline-flex;gap:5px;">
                        <button type="button" class="mini-act-btn" data-bk-edit="${bk.id}">Edit</button>
                        <button type="button" class="mini-act-btn danger" data-bk-del="${bk.id}">Hapus</button>
                      </span>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          ` : tab === "home" ? `
            <!-- Simple & Fully Customizable Home Areas + Meal Plan + Grocery -->
            <div class="section-row" style="margin-top:0;">
              <h2>🏠 Area Rumah & Kerapian (${cleanRooms}/${lf.homeRooms.length} rapi)</h2>
              <button type="button" class="pill-btn brand" id="home-add-room-btn" style="padding:5px 12px;font-size:12px;">+ Tambah Area</button>
            </div>
            <div class="room-grid" style="margin-bottom:16px;">
              ${lf.homeRooms.length ? lf.homeRooms.map(r => `
                <div class="card" style="text-align:center;padding:14px;">
                  <div style="display:flex;justify-content:flex-end;gap:4px;margin-bottom:4px;">
                    <button type="button" class="mini-act-btn" data-room-edit="${r.id}">Edit</button>
                    <button type="button" class="mini-act-btn danger" data-room-del="${r.id}">×</button>
                  </div>
                  <div style="font-size:32px;margin-bottom:4px;">${esc(r.emoji || "🏠")}</div>
                  <strong style="font-size:14.5px;display:block;">${esc(r.name)}</strong>
                  <span style="font-size:12px;color:var(--text-secondary);display:block;margin:3px 0 10px;">${r.clean ? "✨ Sudah rapi" : "Perlu dirapikan"} · ${esc(r.lastCleaned)}</span>
                  <button type="button" class="pill-btn ${r.clean ? "" : "brand"}" data-room-clean="${r.id}" style="font-size:12px;width:100%;justify-content:center;">
                    ${r.clean ? "✓ Sudah Rapi" : "Rapikan sekarang"}
                  </button>
                </div>
              `).join("") : `
                <div class="card" style="grid-column:1/-1;text-align:center;padding:22px;">
                  <p style="font-size:13px;color:var(--text-secondary);">Belum ada area rumah. Klik "+ Tambah Area" untuk menambahkan kamar/meja/dapur sesuai kebutuhanmu!</p>
                </div>
              `}
            </div>

            <div class="bento-2col">
              <!-- Editable Meal Plan -->
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                  <div>
                    <strong style="font-size:15.5px;display:block;">🍱 Jadwal Makan (Meal Plan)</strong>
                    <span style="font-size:11.5px;color:var(--text-secondary);">Tambah, edit, atau hapus menu sesuai seleramu</span>
                  </div>
                  <button type="button" class="pill-btn brand" id="meal-add-btn" style="font-size:11.5px;padding:5px 11px;">+ Menu</button>
                </div>
                ${lf.mealPlan.length ? lf.mealPlan.map((m, idx) => `
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;padding:9px 0;border-bottom:1px solid var(--border-subtle);">
                    <div style="flex:1;min-width:0;">
                      <strong style="font-size:13.5px;color:var(--rose-500);display:block;">${esc(m.day)}</strong>
                      <p style="font-size:13px;color:var(--text-primary);margin-top:2px;line-height:1.45;">${esc(m.meal)}</p>
                    </div>
                    <div style="display:flex;gap:5px;flex-shrink:0;">
                      <button type="button" class="mini-act-btn" data-meal-edit="${idx}">Edit</button>
                      <button type="button" class="mini-act-btn danger" data-meal-del="${idx}">×</button>
                    </div>
                  </div>
                `).join("") : `
                  <p style="font-size:13px;color:var(--text-secondary);padding:8px 0;">Belum ada jadwal makan. Klik "+ Menu" untuk mulai mencatat!</p>
                `}
              </div>

              <!-- Simple Inline Editable & Addable Grocery List -->
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <strong style="font-size:15.5px;">🛒 Daftar Belanja</strong>
                  <span class="ws-tag" style="margin:0;">${grcDone}/${lf.grocery.length} dibeli</span>
                </div>
                <p style="font-size:12px;color:var(--text-secondary);margin-bottom:10px;">Centang, ketuk teks untuk edit, atau tambah langsung di bawah:</p>
                <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
                  ${lf.grocery.length ? lf.grocery.map(g => `
                    <div class="ci-row ${g.done ? "is-done" : ""}" style="cursor:default;padding:8px 10px;">
                      <button type="button" class="check-box ${g.done ? "checked" : ""}" data-grc-id="${g.id}" aria-label="Centang belanja">${Icons.get("check", 12, 2.8)}</button>
                      <input type="text" class="inline-edit-input" data-grc-edit="${g.id}" value="${esc(g.text)}" style="font-size:13.5px;${g.done ? "text-decoration:line-through;opacity:0.65;" : ""}" />
                      <button type="button" class="mini-act-btn danger" data-grc-del="${g.id}" aria-label="Hapus item">×</button>
                    </div>
                  `).join("") : `
                    <p style="font-size:12.5px;color:var(--text-muted);padding:4px 0;">Daftar belanja masih kosong.</p>
                  `}
                </div>
                <form id="grc-quick-form" style="display:flex;gap:8px;">
                  <input id="grc-quick-inp" class="mini-input" style="flex:1;font-size:13px;" placeholder="+ Tambah bahan belanja (mis. Telur, Sayur, Susu)..." />
                  <button type="submit" class="pill-btn brand" style="padding:7px 14px;font-size:12px;">Tambah</button>
                </form>
              </div>
            </div>
          ` : `
            <!-- Focus Garden: Animated Blooming Flowers Linked to Each Self-Care & Life Spaces Focus! -->
            <div class="card" style="margin-bottom:16px;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
                <div>
                  <strong style="font-size:17px;display:block;" id="garden-title">🌸 Taman Bunga Self-Care & Life Spaces</strong>
                  <p style="font-size:13px;color:var(--text-secondary);margin-top:3px;line-height:1.45;">
                    Setiap bunga tumbuh dari <strong>Benih → Tunas → Daun → Kuncup → Mekar Sempurna</strong> mengikuti perkembangan nyatamu di tiap aktivitas.
                  </p>
                </div>
                <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                  <span class="ws-tag" id="garden-badge" style="margin:0;font-size:12px;">${bloomedCount}/${gardenFlowers.length} mekar • rata-rata ${avgGardenPct}%</span>
                  <button type="button" class="pill-btn brand" id="btn-play-bloom" style="font-size:12px;padding:7px 13px;">▶ Putar Animasi Tumbuh</button>
                  <button type="button" class="pill-btn" id="btn-live-garden" style="font-size:12px;padding:7px 12px;display:none;">Kembali ke Progres Asliku</button>
                </div>
              </div>

              <!-- Animated 6-Flower Garden Grid -->
              <div class="flower-garden-grid" id="garden-bed">
                ${gardenFlowers.map((fl, idx) => {
                  const st = pctToStage(fl.pct);
                  return `
                    <div class="flower-card ${st.stage >= 4 ? "is-bloomed" : ""}" data-fcard="${idx}">
                      <span class="flower-focus-tag">${esc(fl.focus)}</span>
                      <div class="flower-stage-wrap" data-fsvg="${idx}">
                        ${buildBloomingFlowerSvg(st.stage, fl.petal, fl.inner, fl.center, isDark)}
                      </div>
                      <strong class="flower-title">${esc(fl.name)}</strong>
                      <span class="flower-stage-pill" data-fstage="${idx}">${st.label} (${fl.pct}%)</span>
                      <p class="flower-desc" data-fmetric="${idx}">${esc(fl.metric)}</p>
                      <div class="bar-track" style="height:6px;width:100%;margin:4px 0 8px;">
                        <div class="bar-fill" data-fbar="${idx}" style="width:${fl.pct}%;background:${fl.petal};"></div>
                      </div>
                      <button type="button" class="mini-act-btn" data-jump-tab="${fl.targetTab}" style="width:100%;">Buka Aktivitas →</button>
                    </div>
                  `;
                }).join("")}
              </div>

              <!-- Interactive Growth Simulation Slider -->
              <div class="grade-slider-row" style="margin-top:16px;">
                <div>
                  <span style="font-size:13px;">Simulasi Pertumbuhan Bunga (Benih → Tunas → Kuncup → Mekar)</span>
                  <strong id="garden-sim-lbl" style="font-size:13px;">Mode: Progres Asliku (${avgGardenPct}%)</strong>
                </div>
                <input type="range" id="garden-sl" min="0" max="100" value="${avgGardenPct}" />
              </div>
            </div>
          `}
        </div>
      `,
      bind(el, app) {
        let yogaInterval = null;
        let bloomAnimInterval = null;
        const stopAllTimers = () => {
          if (yogaInterval) { clearInterval(yogaInterval); yogaInterval = null; }
          if (bloomAnimInterval) { clearInterval(bloomAnimInterval); bloomAnimInterval = null; }
        };

        el.querySelector("#lf-back").addEventListener("click", () => { stopAllTimers(); app.navigate("home"); });
        el.querySelectorAll("[data-bk-edit]").forEach(btn => {
          btn.addEventListener("click", () => {
            const bk = Store.get().lifestyle.books.find(x => x.id === btn.dataset.bkEdit);
            if (!bk) return;
            app.openModal(`
              <h3 style="font-size:17px;font-weight:700;margin-bottom:12px;">Edit Buku</h3>
              <form id="bke-lf-form">
                <div class="field-group"><label class="field-label">Judul</label><div class="field-input-wrap"><input id="bkelf-title" value="${esc(bk.title)}" required /></div></div>
                <div class="field-group"><label class="field-label">Penulis</label><div class="field-input-wrap"><input id="bkelf-auth" value="${esc(bk.author)}" required /></div></div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                  <div class="field-group"><label class="field-label">Halaman Saat Ini</label><div class="field-input-wrap"><input id="bkelf-pg" type="number" min="0" value="${bk.page}" required /></div></div>
                  <div class="field-group"><label class="field-label">Total Halaman</label><div class="field-input-wrap"><input id="bkelf-tot" type="number" min="1" value="${bk.totalPages}" required /></div></div>
                </div>
                <div class="field-group"><label class="field-label">Kutipan Favorit</label><div class="field-input-wrap"><input id="bkelf-q" value="${esc(bk.quote || "")}" /></div></div>
                <button type="submit" class="btn-primary">Simpan Buku</button>
              </form>
            `, (mEl) => {
              mEl.querySelector("#bke-lf-form").addEventListener("submit", ev => {
                ev.preventDefault();
                Store.update(s => {
                  const t = s.lifestyle.books.find(x => x.id === bk.id);
                  if (t) {
                    t.title = mEl.querySelector("#bkelf-title").value.trim();
                    t.author = mEl.querySelector("#bkelf-auth").value.trim();
                    t.page = Math.max(0, Number(mEl.querySelector("#bkelf-pg").value) || 0);
                    t.totalPages = Math.max(1, Number(mEl.querySelector("#bkelf-tot").value) || t.totalPages);
                    t.quote = mEl.querySelector("#bkelf-q").value.trim();
                    t.status = t.page >= t.totalPages ? "done" : t.page > 0 ? "reading" : "want";
                  }
                });
                app.closeModal();
                app.toast("Buku diperbarui!");
                app.render(true);
              });
            });
          });
        });
        el.querySelectorAll("[data-lftab]").forEach(btn => {
          btn.addEventListener("click", () => {
            stopAllTimers();
            Store.update(s => { s.lifestyle.tab = btn.dataset.lftab; });
            app.render(true);
          });
        });

        // Jump from Focus Garden flower card directly to its activity tab!
        el.querySelectorAll("[data-jump-tab]").forEach(btn => {
          btn.addEventListener("click", () => {
            stopAllTimers();
            Store.update(s => { s.lifestyle.tab = btn.dataset.jumpTab; });
            app.render(true);
          });
        });

        const baseJarPrompts = [
          "Tarik napas 4-4-6 selama 2 menit, minum segelas air hangat, lalu jauhkan HP 15 menit.",
          "Dengarkan 2 lagu favorit sambil merapikan meja belajar.",
          "Tulis 3 hal kecil yang berjalan baik hari ini di Journaling.",
          "Stretching leher & bahu 3 menit + jalan kaki santai 10 menit.",
          "Buat teh hangat / matcha dan istirahat tanpa merasa bersalah.",
          "Cuci muka dengan air dingin, pakai pelembap, dan senyum pada dirimu sendiri.",
          "Tutup semua tab laptop yang tidak perlu dan fokus pada 1 hal kecil saja.",
          "Kirim pesan singkat hangat ke keluarga atau sahabat terdekat."
        ];
        el.querySelector("#btn-pull-jar")?.addEventListener("click", () => {
          const custom = Store.get().lifestyle.customJarPrompts || [];
          const pool = baseJarPrompts.concat(custom);
          const pick = pool[Math.floor(Math.random() * pool.length)];
          const jarIco = el.querySelector("#jar-shake-icon");
          const txtEl = el.querySelector("#jar-pulled-text");
          if (jarIco) {
            jarIco.classList.remove("fx-jar-shake");
            void jarIco.offsetWidth;
            jarIco.classList.add("fx-jar-shake");
          }
          Store.update(s => { s.lifestyle.selfCarePulled = pick; });
          if (txtEl) {
            txtEl.textContent = pick;
            txtEl.classList.remove("fx-slip-reveal");
            void txtEl.offsetWidth;
            txtEl.classList.add("fx-slip-reveal");
          }
          app.toast("🫙 Ide self-care baru ditarik!");
        });

        el.querySelector("#btn-add-jar-note")?.addEventListener("click", () => {
          app.openModal(`
            <h3 style="font-size:17px;font-weight:700;margin-bottom:12px;">Tambah Ide ke Self-Care Jar</h3>
            <form id="jar-note-form">
              <div class="field-group"><div class="field-input-wrap"><input id="jn-inp" placeholder="Contoh: Nonton 1 episode favorit sambil minum teh" required /></div></div>
              <button type="submit" class="btn-primary">Masukkan ke Jar 🫙</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#jar-note-form").addEventListener("submit", e => {
              e.preventDefault();
              const val = mEl.querySelector("#jn-inp").value.trim();
              if (!val) return;
              Store.update(s => {
                s.lifestyle.customJarPrompts = s.lifestyle.customJarPrompts || [];
                s.lifestyle.customJarPrompts.push(val);
                s.lifestyle.selfCarePulled = val;
              });
              app.closeModal();
              app.toast("✨ Tersimpan di Self-Care Jar!");
              app.render(true);
            });
          });
        });

        // Live Guided Yoga Timer + Breathing Halo
        let yogaRemaining = pose.sec;
        let yogaRunning = false;
        const yogaPlayBtn = el.querySelector("#yoga-play");
        const yogaDisp = el.querySelector("#yoga-timer-disp");
        const yogaHalo = el.querySelector("#yoga-halo");
        const yogaCue = el.querySelector("#yoga-breath-cue");

        const finishYogaPose = () => {
          stopAllTimers();
          yogaRunning = false;
          yogaHalo?.classList.remove("fx-breathing");
          window.Notesy.Motion?.burstFromEl(yogaHalo, "garden", 24);
          Store.update(s => {
            s.lifestyle.yogaPoseIdx = (s.lifestyle.yogaPoseIdx + 1) % yogaPoses.length;
            s.lifestyle.yogaCompletedCount = (Number(s.lifestyle.yogaCompletedCount) || 0) + 1;
          });
          app.toast("🧘‍♀️ Pose selesai! Bunga Teratai di Focus Garden ikut bertumbuh.");
          app.render(true);
        };

        yogaPlayBtn?.addEventListener("click", () => {
          yogaRunning = !yogaRunning;
          if (yogaRunning) {
            yogaPlayBtn.textContent = "⏸ Pause";
            yogaHalo?.classList.add("fx-breathing");
            const phases = ["Tarik napas pelan...", "Tahan lembut...", "Hembuskan perlahan..."];
            let tickIdx = 0;
            if (yogaCue) yogaCue.textContent = phases[0];
            yogaInterval = setInterval(() => {
              yogaRemaining = Math.max(0, yogaRemaining - 1);
              tickIdx++;
              if (yogaDisp) yogaDisp.textContent = `⏱ ${fmtSec(yogaRemaining)}`;
              if (yogaCue) yogaCue.textContent = phases[Math.floor(tickIdx / 4) % phases.length];
              if (yogaRemaining <= 0) finishYogaPose();
            }, 1000);
          } else {
            if (yogaInterval) { clearInterval(yogaInterval); yogaInterval = null; }
            yogaPlayBtn.textContent = "▶ Lanjut";
            yogaHalo?.classList.remove("fx-breathing");
            if (yogaCue) yogaCue.textContent = "Dijeda";
          }
        });

        el.querySelector("#yoga-done-now")?.addEventListener("click", finishYogaPose);
        el.querySelector("#yoga-next")?.addEventListener("click", () => {
          stopAllTimers();
          Store.update(s => { s.lifestyle.yogaPoseIdx = (s.lifestyle.yogaPoseIdx + 1) % yogaPoses.length; });
          app.render(true);
        });
        el.querySelector("#yoga-prev")?.addEventListener("click", () => {
          stopAllTimers();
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
        el.querySelector("#ath-edit-goal")?.addEventListener("click", () => {
          const ath = Store.get().lifestyle.athlete;
          app.openModal(`
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <h3 style="font-size:18px;font-weight:800;">Edit Target Olahraga</h3>
              <button type="button" class="icon-btn" id="ath-m-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
            </div>
            <form id="ath-form">
              <div class="field-group"><label class="field-label">Nama Target / Aktivitas</label><div class="field-input-wrap"><input id="ath-name" value="${esc(ath.raceName)}" placeholder="Contoh: Jalan Sehat / Lari 10K" required /></div></div>
              <div class="field-group"><label class="field-label">Target Mingguan (km)</label><div class="field-input-wrap"><input id="ath-km" type="number" min="1" step="0.5" value="${ath.weeklyGoalKm}" required /></div></div>
              <button type="submit" class="btn-primary">Simpan Target</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#ath-m-close")?.addEventListener("click", () => app.closeModal());
            mEl.querySelector("#ath-form").addEventListener("submit", e => {
              e.preventDefault();
              Store.update(s => {
                s.lifestyle.athlete.raceName = mEl.querySelector("#ath-name").value.trim() || "Olahraga Mingguan";
                s.lifestyle.athlete.weeklyGoalKm = Math.max(1, Number(mEl.querySelector("#ath-km").value || 10));
              });
              app.closeModal();
              app.toast("🏃‍♀️ Target olahraga diperbarui!");
              app.render(true);
            });
          });
        });

        // My Care Today: check, inline edit, delete & quick add
        el.querySelectorAll("[data-scc-id]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const it = s.lifestyle.selfCareChecks.find(x => x.id === btn.dataset.sccId);
              if (it) it.done = !it.done;
            });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-scc-edit]").forEach(inp => {
          inp.addEventListener("input", () => {
            Store.update(s => {
              const it = s.lifestyle.selfCareChecks.find(x => x.id === inp.dataset.sccEdit);
              if (it) it.text = inp.value;
            });
          });
        });
        el.querySelectorAll("[data-scc-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.lifestyle.selfCareChecks = s.lifestyle.selfCareChecks.filter(x => x.id !== btn.dataset.sccDel); });
            app.render(true);
          });
        });
        el.querySelector("#scc-quick-form")?.addEventListener("submit", e => {
          e.preventDefault();
          const inp = el.querySelector("#scc-quick-inp");
          const val = inp?.value.trim();
          if (!val) return;
          Store.update(s => {
            s.lifestyle.selfCareChecks.push({ id: "scc" + Date.now(), text: val, done: false });
          });
          app.toast("🌸 Rutinitas self-care ditambahkan!");
          app.render(true);
        });

        // Travel — Full Multi-Destination CRUD + Itinerary, Bookings & Packing
        const openTripModal = (editIdx = null) => {
          const existing = editIdx !== null ? Store.get().lifestyle.trips[editIdx] : null;
          app.openModal(`
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <h3 style="font-size:18px;font-weight:800;">${existing ? "Edit Tujuan Perjalanan" : "Tambah Tujuan Perjalanan"}</h3>
              <button type="button" class="icon-btn" id="trm-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
            </div>
            <form id="trip-meta-form">
              <div class="field-group"><label class="field-label">Mau Pergi ke Mana? (Kota / Destinasi)</label><div class="field-input-wrap"><input id="trm-city" value="${esc(existing?.city || "")}" placeholder="Contoh: Bali, Bandung, Yogyakarta, Tokyo..." required /></div></div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div class="field-group"><label class="field-label">Berangkat Dari</label><div class="field-input-wrap"><input id="trm-from" value="${esc(existing?.from || "Jakarta")}" placeholder="Contoh: Jakarta / CGK" required /></div></div>
                <div class="field-group"><label class="field-label">Kode / Singkatan Tujuan</label><div class="field-input-wrap"><input id="trm-to" value="${esc(existing?.to || "")}" placeholder="Contoh: DPS / BDO / YIA" /></div></div>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div class="field-group"><label class="field-label">Tanggal Berangkat</label><div class="field-input-wrap"><input id="trm-start" type="date" value="${esc(existing?.startDate || "")}" /></div></div>
                <div class="field-group"><label class="field-label">Estimasi Budget (Rp)</label><div class="field-input-wrap"><input id="trm-budget" type="number" min="0" step="50000" value="${existing?.budget ?? 1500000}" /></div></div>
              </div>
              <div class="field-group"><label class="field-label">Catatan Tanggal / Durasi</label><div class="field-input-wrap"><input id="trm-dates" value="${esc(existing?.dates || "")}" placeholder="Contoh: 12–15 Mei 2027 (4 hari 3 malam)" /></div></div>
              <button type="submit" class="btn-primary">${existing ? "Simpan Perubahan" : "Buat Rencana Perjalanan ✈️"}</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#trm-close")?.addEventListener("click", () => app.closeModal());
            mEl.querySelector("#trip-meta-form").addEventListener("submit", e => {
              e.preventDefault();
              const city = mEl.querySelector("#trm-city").value.trim();
              if (!city) return;
              const from = mEl.querySelector("#trm-from").value.trim() || "Home";
              const toRaw = mEl.querySelector("#trm-to").value.trim();
              const to = toRaw ? toRaw.toUpperCase() : city.slice(0, 3).toUpperCase();
              const startDate = mEl.querySelector("#trm-start").value;
              const budget = Math.max(0, Number(mEl.querySelector("#trm-budget").value || 0));
              const dates = mEl.querySelector("#trm-dates").value.trim() || (startDate ? `Berangkat ${startDate}` : "Tanggal fleksibel");
              const daysLeft = startDate ? Math.max(0, Math.ceil((new Date(startDate + "T00:00:00") - new Date()) / 86400000)) : (existing?.daysLeft ?? 14);
              Store.update(s => {
                s.lifestyle.trips = Array.isArray(s.lifestyle.trips) ? s.lifestyle.trips : [];
                if (existing && s.lifestyle.trips[editIdx]) {
                  Object.assign(s.lifestyle.trips[editIdx], { city, from, to, startDate, dates, budget, daysLeft });
                } else {
                  s.lifestyle.trips.push({
                    id: "tr" + Date.now(),
                    city,
                    from,
                    to,
                    startDate,
                    dates,
                    budget,
                    daysLeft,
                    days: [{ label: "Day 1", items: ["Tiba di tujuan & check-in penginapan"] }],
                    bookings: [],
                    packing: [
                      { text: "KTP / Identitas & dompet", done: false },
                      { text: "Charger HP & powerbank", done: false },
                      { text: "Pakaian & perlengkapan pribadi", done: false }
                    ]
                  });
                  s.lifestyle.activeTripIdx = s.lifestyle.trips.length - 1;
                }
              });
              app.closeModal();
              app.toast(existing ? "✈️ Detail perjalanan diperbarui!" : `✈️ Tujuan "${city}" ditambahkan!`);
              app.render(true);
            });
          });
        };

        const openBookingModal = (editIdx = null) => {
          const curTrip = Store.get().lifestyle.trips[activeTripIdx];
          if (!curTrip) return;
          const existing = editIdx !== null ? curTrip.bookings[editIdx] : null;
          app.openModal(`
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <h3 style="font-size:18px;font-weight:800;">${existing ? "Edit Booking" : "Tambah Tiket / Booking"}</h3>
              <button type="button" class="icon-btn" id="bkt-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
            </div>
            <form id="bk-tr-form">
              <div class="field-group"><label class="field-label">Nama Tiket / Hotel</label><div class="field-input-wrap"><input id="bkt-title" value="${esc(existing?.title || "")}" placeholder="Contoh: Tiket Kereta / Hotel" required /></div></div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div class="field-group"><label class="field-label">Kode Booking</label><div class="field-input-wrap"><input id="bkt-code" value="${esc(existing?.code || "")}" placeholder="Contoh: KODE-123" required /></div></div>
                <div class="field-group"><label class="field-label">Tanggal / Hari</label><div class="field-input-wrap"><input id="bkt-date" value="${esc(existing?.date || "Day 1")}" required /></div></div>
              </div>
              <button type="submit" class="btn-primary">${existing ? "Simpan Booking" : "Tambah Booking"}</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#bkt-close")?.addEventListener("click", () => app.closeModal());
            mEl.querySelector("#bk-tr-form").addEventListener("submit", e => {
              e.preventDefault();
              const payload = {
                title: mEl.querySelector("#bkt-title").value.trim(),
                code: mEl.querySelector("#bkt-code").value.trim().toUpperCase(),
                date: mEl.querySelector("#bkt-date").value.trim()
              };
              if (!payload.title) return;
              Store.update(s => {
                const t = s.lifestyle.trips[activeTripIdx];
                if (!t) return;
                t.bookings = Array.isArray(t.bookings) ? t.bookings : [];
                if (existing && t.bookings[editIdx]) t.bookings[editIdx] = payload;
                else t.bookings.push(payload);
              });
              app.closeModal();
              app.toast(existing ? "🎫 Booking diperbarui!" : "🎫 Booking tersimpan!");
              app.render(true);
            });
          });
        };

        el.querySelectorAll("[data-pick-trip]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.lifestyle.activeTripIdx = Number(btn.dataset.pickTrip); });
            app.render(true);
          });
        });
        el.querySelector("#lf-add-trip")?.addEventListener("click", () => openTripModal(null));
        el.querySelector("#tr-add-trip-chip")?.addEventListener("click", () => openTripModal(null));
        el.querySelector("#tr-empty-add")?.addEventListener("click", () => openTripModal(null));
        el.querySelector("#tr-edit-trip")?.addEventListener("click", () => openTripModal(activeTripIdx));
        el.querySelector("#tr-del-trip")?.addEventListener("click", () => {
          Store.update(s => {
            s.lifestyle.trips.splice(activeTripIdx, 1);
            s.lifestyle.activeTripIdx = Math.max(0, Math.min(activeTripIdx, s.lifestyle.trips.length - 1));
          });
          app.toast("Rencana perjalanan dihapus");
          app.render(true);
        });

        el.querySelector("#tr-add-agenda")?.addEventListener("click", () => {
          if (!trip) return;
          app.openModal(`
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <h3 style="font-size:18px;font-weight:800;">Tambah Agenda Itinerary</h3>
              <button type="button" class="icon-btn" id="ag-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
            </div>
            <form id="ag-tr-form">
              <div class="field-group"><label class="field-label">Hari</label><div class="field-input-wrap"><input id="ag-tr-day" value="Day ${(trip.days?.length || 0) || 1}" required /></div></div>
              <div class="field-group"><label class="field-label">Aktivitas & Jam</label><div class="field-input-wrap"><input id="ag-tr-item" placeholder="Contoh: 16:00 Sunset di pantai / kuliner malam" required /></div></div>
              <button type="submit" class="btn-primary">Simpan Agenda</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#ag-close")?.addEventListener("click", () => app.closeModal());
            mEl.querySelector("#ag-tr-form").addEventListener("submit", e => {
              e.preventDefault();
              const dayLbl = mEl.querySelector("#ag-tr-day").value.trim() || "Day 1";
              const txt = mEl.querySelector("#ag-tr-item").value.trim();
              if (!txt) return;
              Store.update(s => {
                const t = s.lifestyle.trips[activeTripIdx];
                if (!t) return;
                t.days = Array.isArray(t.days) ? t.days : [];
                const found = t.days.find(d => d.label.toLowerCase() === dayLbl.toLowerCase());
                if (found) found.items.push(txt);
                else t.days.push({ label: dayLbl, items: [txt] });
              });
              app.closeModal();
              app.toast("🗓️ Agenda perjalanan ditambahkan!");
              app.render(true);
            });
          });
        });

        el.querySelectorAll("[data-ag-edit]").forEach(inp => {
          inp.addEventListener("input", () => {
            const [dIdx, iIdx] = inp.dataset.agEdit.split(":").map(Number);
            Store.update(s => {
              const t = s.lifestyle.trips[activeTripIdx];
              if (t?.days?.[dIdx]?.items?.[iIdx] !== undefined) t.days[dIdx].items[iIdx] = inp.value;
            });
          });
        });
        el.querySelectorAll("[data-ag-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            const [dIdx, iIdx] = btn.dataset.agDel.split(":").map(Number);
            Store.update(s => {
              const t = s.lifestyle.trips[activeTripIdx];
              if (t?.days?.[dIdx]?.items) {
                t.days[dIdx].items.splice(iIdx, 1);
                if (t.days[dIdx].items.length === 0) t.days.splice(dIdx, 1);
              }
            });
            app.render(true);
          });
        });

        el.querySelector("#tr-add-booking")?.addEventListener("click", () => openBookingModal(null));
        el.querySelectorAll("[data-bk-tr-edit]").forEach(btn => {
          btn.addEventListener("click", () => openBookingModal(Number(btn.dataset.bkTrEdit)));
        });
        el.querySelectorAll("[data-bk-tr-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.dataset.bkTrDel);
            Store.update(s => { s.lifestyle.trips[activeTripIdx]?.bookings?.splice(idx, 1); });
            app.toast("Booking dihapus");
            app.render(true);
          });
        });

        el.querySelectorAll("[data-pack-idx]").forEach(btn => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.dataset.packIdx);
            Store.update(s => {
              const t = s.lifestyle.trips[activeTripIdx];
              if (t?.packing?.[idx]) t.packing[idx].done = !t.packing[idx].done;
            });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-pack-edit]").forEach(inp => {
          inp.addEventListener("input", () => {
            const idx = Number(inp.dataset.packEdit);
            Store.update(s => {
              const t = s.lifestyle.trips[activeTripIdx];
              if (t?.packing?.[idx]) t.packing[idx].text = inp.value;
            });
          });
        });
        el.querySelectorAll("[data-pack-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.dataset.packDel);
            Store.update(s => { s.lifestyle.trips[activeTripIdx]?.packing?.splice(idx, 1); });
            app.render(true);
          });
        });
        el.querySelector("#pack-quick-form")?.addEventListener("submit", e => {
          e.preventDefault();
          const inp = el.querySelector("#pack-quick-inp");
          const val = inp?.value.trim();
          if (!val) return;
          Store.update(s => {
            const t = s.lifestyle.trips[activeTripIdx];
            if (t) {
              t.packing = Array.isArray(t.packing) ? t.packing : [];
              t.packing.push({ text: val, done: false });
            }
          });
          app.toast("🧳 Barang ditambahkan ke packing list!");
          app.render(true);
        });

        // Books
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
        el.querySelectorAll("[data-bk-rate]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const b = s.lifestyle.books.find(x => x.id === btn.dataset.bkRate);
              if (b) b.rating = Number(btn.dataset.rate);
            });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-bk-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.lifestyle.books = s.lifestyle.books.filter(x => x.id !== btn.dataset.bkDel); });
            app.toast("Buku dihapus");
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

        // Home & Meal — Full Add / Edit / Delete for Rooms, Meal Plan & Inline Grocery
        const openRoomModal = (existing = null) => {
          const quickRoomEmojis = ["🛏️", "💻", "🧺", "🍳", "🚿", "🛋️", "📚", "🪴"];
          app.openModal(`
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <h3 style="font-size:18px;font-weight:800;">${existing ? "Edit Area Rumah" : "Tambah Area Rumah"}</h3>
              <button type="button" class="icon-btn" id="rm-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
            </div>
            <form id="rm-form">
              <div class="field-group">
                <label class="field-label">Pilih Emot atau Ketik Bebas</label>
                <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
                  ${quickRoomEmojis.map(em => `<button type="button" class="pill-btn" data-pick-rem="${em}" style="font-size:18px;padding:5px 9px;">${em}</button>`).join("")}
                </div>
                <div class="field-input-wrap"><input id="rm-emoji" value="${esc(existing?.emoji || "🛏️")}" required /></div>
              </div>
              <div class="field-group"><label class="field-label">Nama Area / Ruangan</label><div class="field-input-wrap"><input id="rm-name" value="${esc(existing?.name || "")}" placeholder="Contoh: Kamar Tidur, Meja Belajar, Lemari..." required /></div></div>
              <button type="submit" class="btn-primary">${existing ? "Simpan Perubahan" : "Tambah Area"}</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#rm-close")?.addEventListener("click", () => app.closeModal());
            const emInp = mEl.querySelector("#rm-emoji");
            mEl.querySelectorAll("[data-pick-rem]").forEach(b => {
              b.addEventListener("click", () => { emInp.value = b.dataset.pickRem; });
            });
            mEl.querySelector("#rm-form").addEventListener("submit", e => {
              e.preventDefault();
              const emoji = emInp.value.trim() || "🏠";
              const name = mEl.querySelector("#rm-name").value.trim();
              if (!name) return;
              Store.update(s => {
                if (existing) {
                  const target = s.lifestyle.homeRooms.find(x => x.id === existing.id);
                  if (target) { target.emoji = emoji; target.name = name; }
                } else {
                  s.lifestyle.homeRooms.push({ id: "rm" + Date.now(), emoji, name, clean: false, lastCleaned: "Baru ditambah" });
                }
              });
              app.closeModal();
              app.toast(existing ? "🏠 Area diperbarui!" : "🏠 Area baru ditambahkan!");
              app.render(true);
            });
          });
        };

        const openMealModal = (editIdx = null) => {
          const existing = editIdx !== null ? Store.get().lifestyle.mealPlan[editIdx] : null;
          app.openModal(`
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <h3 style="font-size:18px;font-weight:800;">${existing ? "Edit Jadwal Makan" : "Tambah Jadwal Makan"}</h3>
              <button type="button" class="icon-btn" id="mp-close" style="width:34px;height:34px;">${Icons.get("close", 16)}</button>
            </div>
            <form id="mp-form">
              <div class="field-group"><label class="field-label">Hari / Waktu</label><div class="field-input-wrap"><input id="mp-day" value="${esc(existing?.day || "")}" placeholder="Contoh: Senin, Selasa, atau Sarapan" required /></div></div>
              <div class="field-group"><label class="field-label">Menu Makanan</label><div class="field-input-wrap"><input id="mp-meal" value="${esc(existing?.meal || "")}" placeholder="Contoh: Telur & roti · Nasi ayam sayur · Buah" required /></div></div>
              <button type="submit" class="btn-primary">${existing ? "Simpan Menu" : "Tambah ke Jadwal"}</button>
            </form>
          `, (mEl) => {
            mEl.querySelector("#mp-close")?.addEventListener("click", () => app.closeModal());
            mEl.querySelector("#mp-form").addEventListener("submit", e => {
              e.preventDefault();
              const day = mEl.querySelector("#mp-day").value.trim();
              const meal = mEl.querySelector("#mp-meal").value.trim();
              if (!day || !meal) return;
              Store.update(s => {
                if (existing && s.lifestyle.mealPlan[editIdx]) s.lifestyle.mealPlan[editIdx] = { day, meal };
                else s.lifestyle.mealPlan.push({ day, meal });
              });
              app.closeModal();
              app.toast(existing ? "🍱 Menu diperbarui!" : "🍱 Menu ditambahkan!");
              app.render(true);
            });
          });
        };

        el.querySelector("#lf-add-room")?.addEventListener("click", () => openRoomModal(null));
        el.querySelector("#home-add-room-btn")?.addEventListener("click", () => openRoomModal(null));
        el.querySelectorAll("[data-room-edit]").forEach(btn => {
          btn.addEventListener("click", () => {
            const r = Store.get().lifestyle.homeRooms.find(x => x.id === btn.dataset.roomEdit);
            if (r) openRoomModal(r);
          });
        });
        el.querySelectorAll("[data-room-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.lifestyle.homeRooms = s.lifestyle.homeRooms.filter(x => x.id !== btn.dataset.roomDel); });
            app.toast("Area dihapus");
            app.render(true);
          });
        });
        el.querySelectorAll("[data-room-clean]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const r = s.lifestyle.homeRooms.find(x => x.id === btn.dataset.roomClean);
              if (r) {
                r.clean = !r.clean;
                r.lastCleaned = r.clean ? "Baru saja" : "Perlu cek";
              }
            });
            app.toast("✨ Status area diperbarui!");
            app.render(true);
          });
        });

        el.querySelector("#meal-add-btn")?.addEventListener("click", () => openMealModal(null));
        el.querySelectorAll("[data-meal-edit]").forEach(btn => {
          btn.addEventListener("click", () => openMealModal(Number(btn.dataset.mealEdit)));
        });
        el.querySelectorAll("[data-meal-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.dataset.mealDel);
            Store.update(s => { s.lifestyle.mealPlan.splice(idx, 1); });
            app.toast("Menu dihapus");
            app.render(true);
          });
        });

        el.querySelectorAll("[data-grc-id]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => {
              const g = s.lifestyle.grocery.find(x => x.id === btn.dataset.grcId);
              if (g) g.done = !g.done;
            });
            app.render(true);
          });
        });
        el.querySelectorAll("[data-grc-edit]").forEach(inp => {
          inp.addEventListener("input", () => {
            Store.update(s => {
              const g = s.lifestyle.grocery.find(x => x.id === inp.dataset.grcEdit);
              if (g) g.text = inp.value;
            });
          });
        });
        el.querySelectorAll("[data-grc-del]").forEach(btn => {
          btn.addEventListener("click", () => {
            Store.update(s => { s.lifestyle.grocery = s.lifestyle.grocery.filter(x => x.id !== btn.dataset.grcDel); });
            app.render(true);
          });
        });
        el.querySelector("#grc-quick-form")?.addEventListener("submit", e => {
          e.preventDefault();
          const inp = el.querySelector("#grc-quick-inp");
          const val = inp?.value.trim();
          if (!val) return;
          Store.update(s => { s.lifestyle.grocery.push({ id: "grc" + Date.now(), text: val, done: false }); });
          app.toast("🛒 Item belanja ditambahkan!");
          app.render(true);
        });

        // Focus Garden: Smooth Blooming Simulation + Play Animation (Benih -> Tunas -> Daun -> Kuncup -> Mekar!)
        const gardenSl = el.querySelector("#garden-sl");
        const playBtn = el.querySelector("#btn-play-bloom");
        const liveBtn = el.querySelector("#btn-live-garden");
        const simLbl = el.querySelector("#garden-sim-lbl");
        const badgeEl = el.querySelector("#garden-badge");

        const renderGardenAt = (simPct, isLiveMode = false) => {
          let bloomCnt = 0;
          gardenFlowers.forEach((fl, idx) => {
            const p = isLiveMode ? fl.pct : simPct;
            const st = pctToStage(p);
            if (st.stage >= 4) bloomCnt++;
            const card = el.querySelector(`[data-fcard="${idx}"]`);
            const svgWrap = el.querySelector(`[data-fsvg="${idx}"]`);
            const stageEl = el.querySelector(`[data-fstage="${idx}"]`);
            const barEl = el.querySelector(`[data-fbar="${idx}"]`);
            const prevStage = Number(card?.dataset.lastStage ?? -1);
            if (card) {
              card.classList.toggle("is-bloomed", st.stage >= 4);
              card.dataset.lastStage = String(st.stage);
            }
            if (svgWrap && prevStage !== st.stage) {
              svgWrap.innerHTML = buildBloomingFlowerSvg(st.stage, fl.petal, fl.inner, fl.center, isDark);
              if (st.stage === 4 && prevStage >= 0) {
                window.Notesy.Motion?.burstFromEl(card, "garden", 10);
              }
            }
            if (stageEl) stageEl.textContent = `${st.label} (${p}%)`;
            if (barEl) barEl.style.width = `${p}%`;
          });
          if (badgeEl) {
            badgeEl.textContent = isLiveMode
              ? `${bloomCnt}/${gardenFlowers.length} mekar • rata-rata ${avgGardenPct}%`
              : `Simulasi ${simPct}% • ${bloomCnt}/${gardenFlowers.length} mekar`;
          }
          if (simLbl) {
            simLbl.textContent = isLiveMode
              ? `Mode: Progres Asliku (${avgGardenPct}%)`
              : `Simulasi: ${pctToStage(simPct).label} (${simPct}%)`;
          }
          if (liveBtn) liveBtn.style.display = isLiveMode ? "none" : "inline-flex";
        };

        if (gardenSl) {
          gardenSl.addEventListener("input", e => {
            if (bloomAnimInterval) { clearInterval(bloomAnimInterval); bloomAnimInterval = null; }
            if (playBtn) playBtn.textContent = "▶ Putar Animasi Tumbuh";
            renderGardenAt(Number(e.target.value), false);
          });
        }

        playBtn?.addEventListener("click", () => {
          if (bloomAnimInterval) {
            clearInterval(bloomAnimInterval);
            bloomAnimInterval = null;
            playBtn.textContent = "▶ Putar Animasi Tumbuh";
            return;
          }
          playBtn.textContent = "⏸ Hentikan Animasi";
          const stages = [0, 22, 48, 72, 100];
          let stepIdx = 0;
          const runStep = () => {
            const val = stages[stepIdx];
            if (gardenSl) gardenSl.value = String(val);
            renderGardenAt(val, false);
            stepIdx++;
            if (stepIdx >= stages.length) {
              clearInterval(bloomAnimInterval);
              bloomAnimInterval = null;
              playBtn.textContent = "▶ Putar Lagi";
            }
          };
          runStep();
          bloomAnimInterval = setInterval(runStep, 850);
        });

        liveBtn?.addEventListener("click", () => {
          if (bloomAnimInterval) { clearInterval(bloomAnimInterval); bloomAnimInterval = null; }
          if (playBtn) playBtn.textContent = "▶ Putar Animasi Tumbuh";
          if (gardenSl) gardenSl.value = String(avgGardenPct);
          renderGardenAt(avgGardenPct, true);
        });

        return stopAllTimers;
      }
    };
  };
})();
