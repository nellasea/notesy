/* Notesy Bilingual i18n Engine (Bahasa Indonesia & English) */
window.Notesy = window.Notesy || {};

window.Notesy.I18n = (() => {
  /* Bidirectional exact UI dictionary: [Indonesian, English] */
  const PAIRS = [
    // Sidebar & Navigation
    ["Jelajahi", "Explore"],
    ["Cari fitur", "Search features"],
    ["Perencana Harian", "Daily Planner"],
    ["Hari Ini", "Today"],
    ["Mingguan", "Week"],
    ["Bulanan", "Month"],
    ["Tahunan", "Year"],
    ["Jadwal & Fokus", "Schedule & Focus"],
    ["Buku Agenda", "Agenda Notebook"],
    ["Pengingat & Check-in", "Reminders & Check-in"],
    ["Habit & Self-Care", "Habit & Self-Care"],
    ["Pelacak Habit", "Habit Tracker"],
    ["Jurnal Harian", "Journaling"],
    ["Self-Care & Tubuh", "Self-Care & Body"],
    ["Taman Fokus", "Focus Garden"],
    ["Belajar & Target", "Study & Goals"],
    ["Pusat Belajar", "Student Hub"],
    ["Akademik & Karir", "Academic & Career"],
    ["Target & Roadmap", "Goals & Roadmap"],
    ["Catatan", "Notes"],
    ["Papan Visi", "Vision Board"],
    ["Evaluasi", "Review"],
    ["Surat", "Letters"],
    ["Keuangan & Hidup", "Finance & Life"],
    ["Keuangan", "Finance"],
    ["Anggaran & Pos", "Budget & Jars"],
    ["Daftar Keinginan", "Wishlist"],
    ["Rumah & Menu", "Home & Meal"],
    ["Buku", "Books"],
    ["Perjalanan", "Travel"],
    ["Level Kamu", "Your level"],
    ["Sampul", "Cover"],
    ["Warna", "Colors"],
    ["Tanya Notesy", "Ask Notesy"],
    ["Terang", "Light"],
    ["Gelap", "Dark"],
    ["Akun, Cloud & Backup", "Account, Cloud & Backup"],
    ["☁️ Tersinkron Cloud", "☁️ Cloud Synced"],
    ["Rencana", "Plan"],
    ["Akun", "Account"],

    // Profile & Language Settings
    ["Bahasa Aplikasi", "App Language"],
    ["Pilih bahasa utama untuk seluruh menu, tanggal, dan fitur Notesy.", "Choose the primary language for all Notesy menus, dates, and features."],
    ["Bahasa Indonesia", "Bahasa Indonesia"],
    ["Tampilan & tanggal Indonesia", "Indonesian UI & dates"],
    ["English", "English"],
    ["Full English interface", "Full English interface"],
    ["Tampilan & Tema", "Look & Atmosphere"],
    ["Pilih tampilan Cherry Cream (terang) atau Burgundy Velvet (gelap).", "Choose Cherry Cream (light) or Burgundy Velvet (dark)."],
    ["Terang • Soft Pink", "Light • Soft Pink"],
    ["Gelap • Burgundy & Rose", "Dark • Burgundy & Rose"],
    ["🎨 Jelajahi 20+ Palet Warna & Suara Ketuk", "🎨 Explore 20+ Color Palettes & Tap Sounds"],
    ["Jam Perencanaan", "Planning Hours"],
    ["Fitur \"Plan my day\" menempatkan tugas otomatis di rentang jam ini.", "\"Plan my day\" automatically places tasks inside these hours."],
    ["Mulai jadwal jam", "Schedule starts at"],
    ["Selesai jadwal jam", "Schedule ends at"],
    ["Preferensi (Aktif Langsung)", "Preferences (Instant)"],
    ["Pengingat Harian", "Daily Reminders"],
    ["Aktif • pengingat jadwal & deadline menyala", "On • schedule & deadline reminders active"],
    ["Nonaktif • pengingat dijeda", "Off • reminders paused"],
    ["Sinkron Otomatis Cloud", "Cloud Auto-Sync"],
    ["Otomatis simpan ke Supabase tiap ada perubahan", "Automatically saves to Supabase on every change"],
    ["Manual • tekan Sync Now saat ingin sinkron", "Manual • tap Sync Now whenever you want to sync"],
    ["Mode Fokus", "Focus Mode"],
    ["Aktif • suara & popup notifikasi disenyapkan", "On • notification sounds & popups muted"],
    ["Normal • notifikasi muncul dengan suara", "Normal • notifications appear with sound"],
    ["Database Cloud Supabase", "Supabase Cloud Database"],
    ["Sinkron Sekarang", "Sync Now"],
    ["Keluar", "Log out"],
    ["Masuk", "Sign In"],
    ["Buat Akun", "Create Account"],
    ["Masuk atau buat akun cloud gratis supaya jadwal, catatan & progres Notesy selalu tersinkron di semua perangkat.", "Sign in or create a free cloud account so your Notesy schedule, notes & progress stay synced across devices."],
    ["✏️ Edit Profil", "✏️ Edit Profile"],
    ["📊 Unduh Rekap Progres", "📊 Download Recap Progress"],
    ["📊 Download Recap Progress", "📊 Download Recap Progress"],
    ["Unduh ringkasan progres yang penting-penting saja — rapi dibaca, bukan file kode mentah.", "Download only the important progress highlights — clean and readable, not raw code."],
    ["📅 Per Minggu", "📅 Weekly"],
    ["🗓️ Per Bulan", "🗓️ Monthly"],
    ["Pilih Periode Recap", "Select Recap Period"],
    ["Pilih Bagian Penting yang Disertakan:", "Choose Key Sections to Include:"],
    ["✅ Tugas & Deadline", "✅ Tasks & Deadlines"],
    ["✨ Habit & Self-Care", "✨ Habits & Self-Care"],
    ["🎓 Akademik & Goals", "🎓 Academic & Goals"],
    ["💰 Keuangan & Wishlist", "💰 Finance & Wishlist"],
    ["📖 Journaling & Review", "📖 Journaling & Review"],
    ["Tugas Selesai", "Tasks Completed"],
    ["Rasio Tabungan", "Savings Ratio"],
    ["Rata-rata Goals", "Average Goals"],
    ["👁️ Lihat Preview & Simpan PDF / Salin", "👁️ Preview & Save PDF / Copy"],
    ["⚙️ Pengaturan Lanjutan & Backup Teknis", "⚙️ Advanced Settings & Technical Backup"],
    ["Buka ▾", "Open ▾"],
    ["Export Backup Penuh (JSON)", "Export Full Backup (JSON)"],
    ["Pulihkan Backup (Import JSON)", "Restore Backup (Import JSON)"],
    ["Lihat Panduan Awal (Onboarding)", "View Getting Started Guide"],
    ["Reset ke Data Awal", "Reset to Starter Data"],
    ["Update Profil", "Update Profile"],
    ["Foto / Avatar Profil", "Profile Photo / Avatar"],
    ["📷 Pilih Foto", "📷 Choose Photo"],
    ["Hapus Foto", "Remove Photo"],
    ["Bisa unggah foto dari galeri atau pilih emot di bawah", "Upload a photo from your gallery or pick an emoji below"],
    ["Atau Pilih Emot Avatar", "Or Pick an Emoji Avatar"],
    ["Inisial", "Initials"],
    ["Nama Tampilan", "Display Name"],
    ["Bio Singkat", "Short Bio"],
    ["No. HP / WhatsApp (Opsional)", "Phone / WhatsApp (Optional)"],
    ["Simpan Perubahan Profil", "Save Profile Changes"],
    ["Reset ke Data Awal?", "Reset to Starter Data?"],
    ["Semua perubahan lokal akan dikembalikan ke data awal. Sebaiknya unduh Recap Progress dulu jika masih diperlukan.", "All local changes will be restored to starter defaults. Download a Progress Recap first if needed."],
    ["Ya, Reset Data", "Yes, Reset Data"],

    // Home / Today Dashboard
    ["Deadline Mendatang", "Upcoming Deadlines"],
    ["Makanan & Air", "Food & Water"],
    ["Jadwal Hari Ini", "Your Day"],
    ["Atur Hariku", "Plan my day"],
    ["Atur hariku", "Plan my day"],
    ["Daftar Tugas", "To Plan"],
    ["Target Tidur", "Sleep Goal"],
    ["Ruang Kerja", "Workspaces"],
    ["+ Tugas", "+ Task"],
    ["+ Tambah", "+ Add"],
    ["Lihat semua", "See all"],
    ["Lihat Jadwal", "Open Schedule"],
    ["Buka Check-in", "Open Check-in"],

    // Daily Check-in
    ["Daily Check-in & Deadline", "Daily Check-in & Deadlines"],
    ["Riwayat", "History"],
    ["Mendatang", "Upcoming"],
    ["Setiap tanggal punya catatan sendiri — besok otomatis mulai segar tanpa perlu reset", "Each date saves its own log — tomorrow starts fresh automatically with no reset needed"],
    ["✓ Auto-simpan per hari", "✓ Auto-saved daily"],
    ["Kembali ke Hari Ini", "Back to Today"],
    ["Kalender Check-in", "Check-in Calendar"],
    ["Tambah Aktivitas", "Add Activity"],
    ["Edit/tambah item otomatis berlaku untuk hari berikutnya", "Edited/added items automatically apply to future days"],
    ["Sebagian", "Partial"],
    ["100% / Selesai", "100% / Done"],
    ["Daily Setup & 3 Prioritas Utama", "Daily Setup & Top 3 Priorities"],
    ["Energi Pagi", "Morning Energy"],
    ["Tutup Hari Ini", "Close Your Day"],
    ["+ Tambah tugas / deadline", "+ Add task / deadline"],
    ["Belum ada aktivitas di fase ini. Klik \"+ Tambah Aktivitas\" di bawah.", "No activities in this phase yet. Click \"+ Add Activity\" below."],

    // Habits & Steps
    ["Habits & Wellness", "Habits & Wellness"],
    ["👟 Steps Hari Ini", "👟 Today's Steps"],
    ["▶ Aktifkan Auto Sensor", "▶ Enable Auto Sensor"],
    ["⏸ Auto Sensor: AKTIF", "⏸ Auto Sensor: ON"],
    ["✏️ Sinkron Health", "✏️ Sync Health"],
    ["Auto-reset tiap hari • Aktifkan sensor saat jalan", "Auto-resets daily • Enable sensor while walking"],
    ["Sensor gerak aktif • menghitung otomatis", "Motion sensor active • counting automatically"],
    ["Menunggu sensor gerak HP...", "Waiting for phone motion sensor..."],
    ["Gerakkan Tubuh", "Move my body"],
    ["Ketuk atau geser untuk selesai", "Tap or slide to complete"],
    ["Olahraga selesai! ✨", "Workout completed! ✨"],
    ["Hari Tanpa", "Days without"],
    ["+ Tambah Counter", "+ Add Counter"],
    ["Medali Kamu", "Your Medals"],
    ["Terbuka otomatis dari streak", "Auto-unlocked from streaks"],
    ["Penyelesaian Habit Harian", "Daily Habit Completion"],
    ["Selesai", "Done"],
    ["Ketuk", "Tap"],
    ["👟 Sinkron Steps / Apple Health", "👟 Sync Steps / Apple Health"],
    ["Total Langkah Hari Ini", "Today's Total Steps"],
    ["Target Langkah Harian", "Daily Step Goal"],
    ["Simpan Langkah", "Save Steps"],

    // Journaling
    ["Bagaimana perasaanmu hari ini?", "How do you feel today?"],
    ["Pilih atau tambah emot sendiri", "Pick or add your own emoji"],
    ["Tambah Mood", "Add Mood"],
    ["Hal yang Disyukuri", "Grateful For"],
    ["Ketuk teks untuk langsung edit, atau tambah di bawah", "Tap text to edit directly, or add below"],
    ["☀️ Sesi Pagi", "☀️ Morning Session"],
    ["Journaling Pagi", "Morning Journal"],
    ["🌙 Sesi Malam", "🌙 Night Session"],
    ["Journaling Malam", "Night Journal"],
    ["✓ Terisi", "✓ Filled"],
    ["Belum diisi", "Not filled yet"],
    ["☀️ Pagi • 🌙 Malam", "☀️ Morning • 🌙 Night"],
    ["+ Syukur", "+ Grateful"],
    ["Tambah", "Add"],

    // Finance
    ["Catatan Keuangan", "Financial Records"],
    ["Total Saldo Bersih", "Total Net Balance"],
    ["Ringkasan & Pemasukan", "Summary & Income"],
    ["Bank & Semua Transaksi", "Banks & All Transactions"],
    ["💰 Pemasukan (Income)", "💰 Income Sources"],
    ["Klik Edit untuk ubah nominal pemasukan atau tambah sumber baru", "Click Edit to adjust income amount or add a new source"],
    ["+ Pemasukan", "+ Income"],
    ["+ Transaksi", "+ Transaction"],
    ["+ Catat", "+ Log"],
    ["+ Rekening", "+ Account"],
    ["Rasio Tabungan Sehat", "Healthy Savings Ratio"],
    ["✏️ Edit", "✏️ Edit"],

    // Notification Center & Common Buttons
    ["Pusat Notifikasi & Pengingat", "Notification & Reminder Center"],
    ["🔔 Tes Notifikasi Sekarang", "🔔 Test Notification Now"],
    ["⏱ Tes Delay 5 Detik", "⏱ 5s Delay Test"],
    ["📡 Tes Push", "📡 Test Push"],
    ["✓ Jadwal & Check-in", "✓ Schedule & Check-in"],
    ["✓ Makan & Air", "✓ Meals & Water"],
    ["✓ Suara Chime", "✓ Chime Sound"],
    ["⏰ Buat Pengingat Cepat (Jalan walau web ditutup)", "⏰ Quick Reminder (Works even when closed)"],
    ["Jam spesifik", "Exact time"],
    ["Hitung mundur", "Countdown"],
    ["Setel", "Set"],
    ["PENGINGAT AKTIF BERIKUTNYA", "UPCOMING ACTIVE REMINDERS"],
    ["⚠️ Izin Browser Diblokir", "⚠️ Browser Permission Blocked"],
    ["Aktifkan lewat ikon gembok/Site Settings browser. Notifikasi in-app + chime tetap aktif!", "Enable via the browser lock icon / Site Settings. In-app alerts + chime remain active!"],
    ["Batal", "Cancel"],
    ["Simpan", "Save"],
    ["Hapus", "Delete"],
    ["Tutup", "Close"]
  ];

  // Build fast lookup maps for both directions
  const toEN = new Map();
  const toID = new Map();
  for (const [idStr, enStr] of PAIRS) {
    if (idStr !== enStr) {
      if (!toEN.has(idStr)) toEN.set(idStr, enStr);
      if (!toID.has(enStr)) toID.set(enStr, idStr);
    }
  }

  // Regex templates for dynamic strings
  const REGEX_TO_EN = [
    [/^Good morning,/i, "Good morning,"],
    [/^Selamat pagi,/i, "Good morning,"],
    [/^Selamat siang,/i, "Good afternoon,"],
    [/^Selamat sore,/i, "Good afternoon,"],
    [/^Selamat malam,/i, "Good evening,"],
    [/^(\d+) jam\/hari$/, "$1 hrs/day"],
    [/^Pemasukan \((\d+)%\)$/, "Income ($1%)"],
    [/^Pengeluaran \((\d+)%\)$/, "Expenses ($1%)"],
    [/^(\d+) hal$/, "$1 items"],
    [/^Fokus Utama \((.+)\)$/, "Main Focus ($1)"],
    [/^Tersimpan otomatis per hari • (.+)$/, "Auto-saved daily • $1"],
    [/^Arus kas, pemasukan & pengeluaran bulanan • (.+)$/, "Monthly cashflow, income & expenses • $1"],
    [/^(.+) • 2 Sesi \(Pagi & Malam\) • (.+)$/, "$1 • 2 Sessions (Morning & Night) • $2"],
    [/^(.+) • (\d+) hari tercatat$/, "$1 • $2 days logged"],
    [/^Pengeluaran bulan ini (\d+)% dan sisa tabungan (\d+)% dari total arus kas\.$/, "Monthly expenses are $1% with $2% saved from total cashflow."],
    [/^Terhubung sebagai (.+)\. Perubahan tersinkron antara laptop & HP\/iPad\.$/, "Connected as $1. Changes stay synced across laptop & phone/iPad."],
    [/^Niat pagi, emosi yang ingin dirasakan, dan 1 fokus utama hari ini \((.+)\)\.$/, "Morning intention, desired mindset, and 1 main focus today ($1)."],
    [/^Cerita hari ini, hal yang berjalan baik, pelajaran, dan pesan tenang sebelum tidur\.$/, "Today's highlights, what went well, lessons learned, and calm words before sleep."]
  ];

  const REGEX_TO_ID = [
    [/^Good morning,(.+)$/i, "Selamat pagi,$1"],
    [/^Good afternoon,(.+)$/i, "Selamat siang,$1"],
    [/^Good evening,(.+)$/i, "Selamat malam,$1"],
    [/^(\d+) tasks still ahead • (\d+) days until (.+)$/, "$1 tugas menanti • $2 hari menuju $3"],
    [/^(\d+) of (\d+) completed today \((\d+)%\)$/, "$1 dari $2 selesai hari ini ($3%)"],
    [/^(\d+) of (\d+) done today$/, "$1 dari $2 selesai hari ini"],
    [/^(\d+)% of goal$/, "$1% dari target"],
    [/^Day (\d+) \+$/, "Hari ke-$1 +"],
    [/^Next medal at (\d+) days$/, "Medali berikutnya di $1 hari"],
    [/^🔥 (\d+) day streak$/, "🔥 Streak $1 hari"],
    [/^(\d+) mins$/, "$1 menit"],
    [/^(\d+) hrs\/day$/, "$1 jam/hari"],
    [/^Today • (.+)$/, "Hari Ini • $1"],
    [/^([\d,]+) light points$/, "$1 poin cahaya"]
  ];

  const PLACEHOLDER_TO_EN = new Map([
    ["1 hal paling penting hari ini...", "1 most important thing today..."],
    ["+ Tambah hal yang disyukuri hari ini...", "+ Add something you're grateful for today..."],
    ["Pagi ini aku bersyukur & ingin fokus pada...", "This morning I'm grateful for & want to focus on..."],
    ["Malam ini aku bangga sudah... / Besok aku ingin...", "Tonight I'm proud of... / Tomorrow I want to..."],
    ["Contoh: Belajar Inggris / Minum vitamin...", "e.g. Study English / Take vitamins..."],
    ["Nama kamu...", "Your name..."],
    ["Contoh: Mahasiswa • Fokus kuliah & self-care", "e.g. Student • Focus on study & self-care"]
  ]);

  const PLACEHOLDER_TO_ID = new Map(
    Array.from(PLACEHOLDER_TO_EN.entries()).map(([idVal, enVal]) => [enVal, idVal])
  );

  function getLang() {
    const lang = window.Notesy.Store?.get()?.preferences?.language;
    return lang === "en" ? "en" : "id";
  }

  function t(idText, enText) {
    return getLang() === "en" ? enText : idText;
  }

  function translateString(raw, lang) {
    if (!raw || typeof raw !== "string") return raw;
    const trimmed = raw.trim();
    if (!trimmed) return raw;

    const map = lang === "en" ? toEN : toID;
    let translated = map.get(trimmed);
    if (!translated) {
      const rules = lang === "en" ? REGEX_TO_EN : REGEX_TO_ID;
      for (const [rx, rep] of rules) {
        if (rx.test(trimmed)) {
          translated = trimmed.replace(rx, rep);
          break;
        }
      }
    }
    if (!translated || translated === trimmed) return raw;
    // Preserve leading/trailing whitespace
    const lead = raw.match(/^\s*/)[0];
    const trail = raw.match(/\s*$/)[0];
    return lead + translated + trail;
  }

  const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "INPUT", "CODE", "PRE"]);

  function apply(root) {
    if (!root) return;
    const lang = getLang();
    document.documentElement.lang = lang;

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (SKIP_TAGS.has(parent.tagName)) return NodeFilter.FILTER_REJECT;
        if (parent.closest("[data-no-i18n]")) return NodeFilter.FILTER_REJECT;
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const nodes = [];
    let cur;
    while ((cur = walker.nextNode())) nodes.push(cur);
    for (const node of nodes) {
      const next = translateString(node.nodeValue, lang);
      if (next !== node.nodeValue) node.nodeValue = next;
    }

    const phMap = lang === "en" ? PLACEHOLDER_TO_EN : PLACEHOLDER_TO_ID;
    root.querySelectorAll("input[placeholder], textarea[placeholder]").forEach(inp => {
      const ph = inp.getAttribute("placeholder");
      if (ph && phMap.has(ph)) inp.setAttribute("placeholder", phMap.get(ph));
    });
  }

  function setLang(nextLang, app) {
    const clean = nextLang === "en" ? "en" : "id";
    window.Notesy.Store?.update(s => {
      if (!s.preferences) s.preferences = {};
      s.preferences.language = clean;
    });
    document.documentElement.lang = clean;
    if (app && typeof app.render === "function") app.render(true);
    if (app && typeof app.toast === "function") {
      app.toast(clean === "en" ? "🇬🇧 Language switched to English" : "🇮🇩 Bahasa diubah ke Bahasa Indonesia");
    }
    if (window.Notesy.Cloud?.getStatus().signedIn) {
      window.Notesy.Cloud.pushNow(true);
    }
  }

  return { getLang, setLang, t, translateString, apply };
})();
