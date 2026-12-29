/* Notesy Reactive State Store v2 — Day Planner Pro × Berry Glass Edition */
window.Notesy = window.Notesy || {};

window.Notesy.Store = (() => {
  const STORAGE_KEY = "notesy_modern_state_v2";
  const LEGACY_KEY = "notesy_modern_state_v1";

  function defaultData() {
    return {
      theme: "light", // "light" (Daylight Pro) | "dark" (Berry Glass)
      mobilePreview: false,
      loggedIn: true,
      user: {
        name: "Nayla Saskia",
        email: "naylasaskiazalianti@gmail.com",
        phone: "+62 0011-2244-556",
        bio: "Informatics Student • Organizing study, habits & life",
        focusInterests: ["Study & Exams", "Daily Habits", "Personal Finance", "Journaling"]
      },
      preferences: {
        reminders: true,
        autoSync: true,
        focusMode: false,
        planStart: 8,   // 08:00
        planEnd: 21     // 21:00
      },
      activeCategory: "All",
      activeNoteFilter: "All",
      selectedScheduleDay: "Wed 29",

      /* Interactive Wellness Widgets (Contoh 1) */
      water: {
        glasses: 3,
        goal: 8,
        mlPerGlass: 250
      },
      sleep: {
        hours: 7.5,
        bedTime: "23:00",
        wakeTime: "06:30",
        checks: [
          { id: "sl1", text: "No caffeine after 2 pm", done: true },
          { id: "sl2", text: "Same wake-up time", done: false }
        ]
      },
      workout: {
        name: "Evening Yoga & Stretch",
        minutes: 30,
        steps: 4280,
        stepsGoal: 7500,
        done: false
      },
      daysWithout: [
        { id: "dw1", title: "No late-night scrolling", days: 5, nextMedal: 7 },
        { id: "dw2", title: "Sugar-free drinks", days: 4, nextMedal: 7 }
      ],

      /* Focus Pomodoro Timer (Contoh 6) */
      pomodoro: {
        durationMin: 25,
        remainingSec: 25 * 60,
        running: false,
        sessionsDone: 2,
        sessionsGoal: 6,
        totalFocusMin: 50
      },

      /* Courses & Visual Timeline Blocks (Harmonized with Burgundy / Raspberry / Grapefruit / Pearl) */
      courses: [
        { id: "c1", day: "Wed 29", title: "Kalkulus", room: "Room B-204 • Derivatives", startHour: 9, duration: 1.5, time: "09:00 AM", period: "morning", color: "#5B000A" },
        { id: "c2", day: "Wed 29", title: "Logika", room: "Room A-102 • Predicate Logic", startHour: 11, duration: 1.5, time: "11:00 AM", period: "morning", color: "#BF2B54" },
        { id: "c3", day: "Wed 29", title: "Statistics Lab", room: "Lab C-03 • Probability", startHour: 15, duration: 1.5, time: "03:00 PM", period: "afternoon", color: "#687396" },
        { id: "c4", day: "Thu 30", title: "Algorithms", room: "Lab A-01 • Sorting & Trees", startHour: 10, duration: 2, time: "10:00 AM", period: "morning", color: "#DA6C81" },
        { id: "c5", day: "Fri 31", title: "UI/UX Studio", room: "Room C-108 • Prototyping", startHour: 13.5, duration: 2, time: "01:30 PM", period: "afternoon", color: "#8C2743" }
      ],
      /* Tasks that can live in "To Plan" inbox or get auto-scheduled into timeline slots */
      tasks: [
        { id: "t1", text: "Kalkulus Ch. 2 exercises", category: "Study", duration: 1, done: true, plannedHour: 13, color: "#DA6C81" },
        { id: "t2", text: "Evening Yoga (30 mins)", category: "Me Time", duration: 1, done: false, plannedHour: null, color: "#9B4863" },
        { id: "t3", text: "Grocery & Meal Prep", category: "Me Time", duration: 1, done: false, plannedHour: null, color: "#7380A3" },
        { id: "t4", text: "Review Logika slides", category: "Study", duration: 1, done: false, plannedHour: null, color: "#BF2B54" },
        { id: "t5", text: "Read 20 pages before bed", category: "Personal", duration: 1, done: false, plannedHour: 20, color: "#7D2337" }
      ],

      /* Student Hub (Contoh 6: Flashcards + "What you need" Grade Calculator) */
      study: {
        activeSubject: "Kalkulus",
        examTitle: "Midterm Exam",
        examDaysLeft: 12,
        flashcards: [
          { id: "fc1", subject: "Kalkulus", q: "What is the derivative of f(x) = ln(x)?", a: "f'(x) = 1 / x, for all x > 0.", mastered: false },
          { id: "fc2", subject: "Kalkulus", q: "State the Chain Rule for composite functions.", a: "d/dx [f(g(x))] = f'(g(x)) · g'(x).", mastered: true },
          { id: "fc3", subject: "Logika", q: "What is the contrapositive of P → Q?", a: "¬Q → ¬P (logically equivalent to P → Q).", mastered: false },
          { id: "fc4", subject: "Logika", q: "De Morgan's Law for ¬(P ∧ Q)?", a: "¬P ∨ ¬Q — negation flips AND to OR.", mastered: true },
          { id: "fc5", subject: "Statistics", q: "What does Bayes' Theorem calculate?", a: "P(A|B) = [P(B|A) · P(A)] / P(B).", mastered: false }
        ],
        grades: [
          { id: "gr1", subject: "Kalkulus", color: "#e11d62", workSoFar: 78, examWeight: 40, target: 85 },
          { id: "gr2", subject: "Logika", color: "#6366f1", workSoFar: 82, examWeight: 35, target: 88 },
          { id: "gr3", subject: "Statistics", color: "#10b981", workSoFar: 74, examWeight: 45, target: 80 }
        ]
      },

      /* Journaling */
      journal: {
        selectedDate: 29,
        mood: "Happy",
        grateful: [
          "Finished morning study session with Zafy & Taliya.",
          "Had time for a peaceful afternoon walk and iced matcha."
        ],
        entries: {
          27: "Reviewed Kalkulus notes at the campus library. Feeling prepared for this week!",
          28: "Cooked pasta at home and organized my monthly budget neatly.",
          29: "Starting the week strong! Focusing on building consistent small habits every day makes a huge difference in my energy."
        }
      },

      /* Financial Records */
      finance: {
        tab: "overview",
        banks: [
          { name: "MANDIRI", balance: 3225000, pct: 50, color: "#1d4ed8" },
          { name: "BCA", balance: 1612500, pct: 25, color: "#0284c7" },
          { name: "BSI", balance: 1612500, pct: 25, color: "#0d9488" }
        ],
        transactions: [
          { id: "tx1", title: "Monthly Allowance & Freelance", category: "Income", type: "income", amount: 8000000, date: "Jul 25", color: "#10b981" },
          { id: "tx2", title: "Food & Drink", category: "Food & Drink", type: "expense", amount: 620000, date: "Jul 29", color: "#e11d62" },
          { id: "tx3", title: "Skincare & Self-Care", category: "Skincare", type: "expense", amount: 380000, date: "Jul 28", color: "#f43f7e" },
          { id: "tx4", title: "Campus Transportation", category: "Transportation", type: "expense", amount: 250000, date: "Jul 27", color: "#6366f1" },
          { id: "tx5", title: "Shopping & Books", category: "Shopping", type: "expense", amount: 300000, date: "Jul 26", color: "#f59e0b" }
        ]
      },

      /* Habits */
      habits: [
        { id: "h1", name: "Drink 8 glasses of water", streak: 14, days: [1, 1, 1, 1, 1, 1, 1] },
        { id: "h2", name: "Exercise for 30 minutes", streak: 7, days: [1, 0, 1, 1, 0, 1, 1] },
        { id: "h3", name: "Get 7–8 hours of sleep", streak: 10, days: [1, 1, 1, 0, 1, 1, 1] },
        { id: "h4", name: "Read for 30 minutes", streak: 5, days: [1, 1, 0, 1, 1, 0, 0] },
        { id: "h5", name: "Write daily journal", streak: 12, days: [1, 1, 1, 1, 1, 1, 1] },
        { id: "h6", name: "Coding an hour a day", streak: 9, days: [1, 1, 0, 1, 1, 1, 0] },
        { id: "h7", name: "Track daily expenses", streak: 21, days: [1, 1, 1, 1, 1, 1, 1] }
      ],

      /* Notes */
      notes: [
        {
          id: "n1",
          title: "Semester 4 Study Plan",
          tag: "Study",
          updated: "Just now",
          body: "Focus on core assignments first, then dedicate 1 hour every evening for hands-on coding practice.",
          checklist: [
            { text: "Review Kalkulus Chapter 2 derivatives", done: true },
            { text: "Prepare Logika presentation slides", done: true },
            { text: "Practice 1 hour coding challenge", done: false },
            { text: "Summarize Statistics probability notes", done: false }
          ]
        },
        {
          id: "n2",
          title: "Reading List — July",
          tag: "Personal",
          updated: "Yesterday",
          body: "Atomic Habits by James Clear, The Design of Everyday Things, and Clean Code notes.",
          checklist: [
            { text: "Finish Chapter 4 of Atomic Habits", done: true },
            { text: "Highlight key UI heuristics", done: false }
          ]
        },
        {
          id: "n3",
          title: "Notesy 2027 App Ideas",
          tag: "Ideas",
          updated: "2 days ago",
          body: "Combine glassmorphic habit tracking with daylight auto-scheduling and spaced-repetition flashcards.",
          checklist: [
            { text: "Design Berry Glass dark theme", done: true },
            { text: "Build Plan My Day auto-fill", done: true }
          ]
        }
      ],

      /* Ask Notesy Assistant Messages (Contoh 6) */
      assistantMessages: [
        {
          from: "ai",
          text: "Hi Nayla! I can auto-plan your day, reschedule classes, switch Daily Check-in mood modes, log water/wishlist, and track your 2027 Roadmap.",
          time: "Now"
        }
      ],

      /* ================= 2027 LIFE OS ADDITIONS (Notion + Video 1 + Video 2) ================= */
      accentPalette: "cherry",
      lightPoints: 1240,

      /* Spiral Agenda & To-Do Notebook (Photo 2) */
      notebook: {
        hours: [
          { h: 6, text: "", cat: "" },
          { h: 7, text: "Morning walk & stretching", cat: "sport" },
          { h: 8, text: "Sarapan & persiapan", cat: "other" },
          { h: 9, text: "Magang / Deep work AI PM", cat: "work" },
          { h: 10, text: "Study: Semester VI & Flutter", cat: "study" },
          { h: 11, text: "Study: Review materi & soal", cat: "study" },
          { h: 12, text: "", cat: "" },
          { h: 13, text: "Lunch & istirahat siang", cat: "friends" },
          { h: 14, text: "", cat: "" },
          { h: 15, text: "Project: AI Student Assistant", cat: "work" },
          { h: 16, text: "Project: Follow-up & dokumentasi", cat: "work" },
          { h: 17, text: "Decompress / pulang", cat: "other" },
          { h: 18, text: "Makan malam & ibadah", cat: "other" },
          { h: 19, text: "Yoga & gentle stretch", cat: "sport" },
          { h: 20, text: "English / baca 15 halaman", cat: "study" },
          { h: 21, text: "Face mask + book", cat: "metime" }
        ],
        yesterdayHours: [
          { h: 7, text: "Morning stretch 20m", cat: "sport" },
          { h: 9, text: "Deep work: AI PM discovery", cat: "work" },
          { h: 13, text: "Lunch break", cat: "friends" },
          { h: 15, text: "Coding Flutter widgets", cat: "study" },
          { h: 20, text: "Skincare + journaling", cat: "metime" }
        ],
        top3: [
          { id: "nt1", text: "Selesaikan prioritas utama magang / kuliah", done: true },
          { id: "nt2", text: "Catat pengeluaran & cek budget Rp1,5jt", done: false },
          { id: "nt3", text: "Belajar AI / Flutter 60 menit", done: false }
        ],
        extraTodos: [
          { id: "ne1", text: "Siapkan bahan untuk besok", done: false }
        ]
      },

      /* Week / Month / Year 2027 Calendar Events (Photo 1) */
      calendar2027: {
        selectedMonth: 0,
        selectedDay: 1,
        events: {
          "2027-01-01": ["Mulai Daily Learning Tracker — Mobile + English"],
          "2027-01-04": ["AI/ML Foundations + TOEFL 10m"],
          "2027-01-10": ["Deadline: Validasi 3 fitur inti AI Student Assistant"],
          "2027-01-15": ["Konfirmasi KRS & MK Pilihan Semester VI"],
          "2027-01-22": ["Kumpulkan berkas awal Kerja Praktek"],
          "2027-01-31": ["Monthly Review Januari + 3 Prioritas Februari"]
        }
      },

      /* 8 Physical Life Folders for Vision Board (Photo 3 "my folders") */
      visionFolders: [
        { id: "vf1", num: "01", name: "career", color: "#B52248", notes: ["Tembus magang AI Product / PM / BA", "Ship MVP AI Student Assistant"] },
        { id: "vf2", num: "02", name: "money", color: "#5E1D44", notes: ["Tabungan minimum Rp300rb/bulan", "Disiplin budget Rp1,5jt"] },
        { id: "vf3", num: "03", name: "travel", color: "#A18E86", notes: ["Weekend Escape ke Yogyakarta"] },
        { id: "vf4", num: "04", name: "health", color: "#DF9FB2", notes: ["Tidur 7–8 jam & 8 gelas air", "Olahraga / yoga rutin"] },
        { id: "vf5", num: "05", name: "home", color: "#C5B4AE", notes: ["Kamar & meja belajar selalu rapi"] },
        { id: "vf6", num: "06", name: "me", color: "#7B5B61", notes: ["Belajar berkata tidak saat energi rendah"] },
        { id: "vf7", num: "07", name: "love", color: "#E6B5BE", notes: ["Quality time hangat bersama keluarga & sahabat"] },
        { id: "vf8", num: "08", name: "study", color: "#6E1E44", notes: ["Lulus 17 SKS Semester VI dengan IPK kuat", "Baca 1 buku/bulan"] }
      ],

      /* 1. Daily Check-in & 3 Mood Modes (Notion Daily Check-in + Daily Planner & Video 1 Close Your Day) */
      checkin: {
        mode: "good", // "good" | "bad" | "free"
        energy: 4,
        moodScore: 4,
        dayFocus: "Fokus kerja utama & 1 blok belajar AI / Mobile hari ini",
        topPriorities: [
          { id: "tp1", level: "MIT", text: "Selesaikan prioritas utama hari ini", done: false },
          { id: "tp2", level: "P2", text: "Belajar inti 60 menit + latihan output", done: false },
          { id: "tp3", level: "P3", text: "Catat transaksi harian & tutup hari sebelum 21:30", done: false }
        ],
        plans: {
          good: [
            { id: "g1", time: "05.45–06.15", text: "Bangun, ibadah, dan bersiap", done: true },
            { id: "g2", time: "06.15–06.45", text: "Sarapan & minum air putih", done: true },
            { id: "g3", time: "06.45–07.25", text: "Persiapan akhir & cek perlengkapan", done: true },
            { id: "g4", time: "07.30–09.00", text: "Perjalanan ke kantor / kampus", done: false },
            { id: "g5", time: "09.00–12.00", text: "Magang: fokus pekerjaan utama", done: false },
            { id: "g6", time: "12.00–13.00", text: "Istirahat, makan siang & ibadah", done: false },
            { id: "g7", time: "13.00–17.00", text: "Magang: pekerjaan dan tindak lanjut", done: false },
            { id: "g8", time: "17.00–17.30", text: "Perjalanan pulang", done: false },
            { id: "g9", time: "17.30–18.30", text: "Istirahat total / decompress", done: false },
            { id: "g10", time: "18.30–19.30", text: "Makan malam dan ibadah", done: false },
            { id: "g11", time: "19.30–20.15", text: "Satu prioritas kuliah / belajar (opsional)", done: false },
            { id: "g12", time: "20.15–20.30", text: "Catat progres dan siapkan besok", done: false },
            { id: "g13", time: "20.30–21.30", text: "Waktu bebas / me time", done: false },
            { id: "g14", time: "21.30", text: "Tidur tepat waktu", done: false }
          ],
          bad: [
            { id: "b1", time: "Pagi", text: "Bangun, ibadah, bersiap pelan-pelan", done: true },
            { id: "b2", time: "Pagi", text: "Sarapan dan kebutuhan pribadi", done: true },
            { id: "b3", time: "07.30", text: "Perjalanan ke magang", done: false },
            { id: "b4", time: "09.00–12.00", text: "Magang pagi (cukup selesaikan hal esensial)", done: false },
            { id: "b5", time: "12.00–13.00", text: "Istirahat siang, makan, ibadah", done: false },
            { id: "b6", time: "13.00–17.00", text: "Magang siang (prioritas wajib saja)", done: false },
            { id: "b7", time: "17.00", text: "Perjalanan pulang", done: false },
            { id: "b8", time: "Sore", text: "Recovery / istirahat tanpa rasa bersalah", done: false },
            { id: "b9", time: "Malam", text: "Makan malam dan ibadah", done: false }
          ],
          free: [
            { id: "f1", time: "04.30", text: "Bangun, ibadah & mulai pagi dengan tenang", done: true },
            { id: "f2", time: "05.15–05.45", text: "Olahraga / stretching ringan", done: true },
            { id: "f3", time: "06.15–07.30", text: "Journaling, sarapan, English ringan", done: false },
            { id: "f4", time: "08.00–10.00", text: "Deep work akademik (Semester VI)", done: false },
            { id: "f5", time: "10.30–12.00", text: "Praktik teknis: cloud / mobile / testing", done: false },
            { id: "f6", time: "12.00–13.30", text: "Istirahat, makan siang & ibadah", done: false },
            { id: "f7", time: "13.30–15.00", text: "Career block: product / business / AI", done: false },
            { id: "f8", time: "15.30–17.00", text: "Project / portfolio (AI Student Assistant)", done: false },
            { id: "f9", time: "17.00–19.00", text: "Recovery, mandi, makan malam & ibadah", done: false },
            { id: "f10", time: "19.00–20.00", text: "English / review materi ringan", done: false },
            { id: "f11", time: "20.00–21.00", text: "Waktu pribadi / membaca / santai", done: false },
            { id: "f12", time: "21.30", text: "Tidur tepat waktu", done: false }
          ]
        },
        closingChecklist: [
          { id: "cc1", text: "Catat semua pengeluaran hari ini (Cash/QRIS/Transfer)", done: false },
          { id: "cc2", text: "Update progress Daily Learning & Task Tracker", done: false },
          { id: "cc3", text: "Cek deadline 24–48 jam ke depan", done: false },
          { id: "cc4", text: "Tentukan 1 prioritas utama (MIT) untuk besok", done: false },
          { id: "cc5", text: "Siapkan baju/tas & matikan layar sebelum tidur", done: false }
        ],
        stickers: ["✨", "🌷", "💧"],
        closeDay: {
          bestMoment: "",
          learned: "",
          tomorrowWill: "",
          closed: false
        }
      },

      /* 2. Deadlines & Task Tracker 2027 (Notion Task Tracker + Video 1 Coming Up & Reminders) */
      deadlines: [
        { id: "dl1", title: "Validasi ide & 3 fitur inti AI Student Assistant", area: "Proyek", deadline: "2027-01-10", nextAction: "Tulis problem statement & sketsa 3 layar utama", priority: "P1", progress: 40, done: false },
        { id: "dl2", title: "Konfirmasi KRS & mata kuliah pilihan Semester VI", area: "Kuliah", deadline: "2027-01-15", nextAction: "Pilih antara Sistem Cerdas / RPL setelah jadwal keluar", priority: "P1", progress: 25, done: false },
        { id: "dl3", title: "Lengkapi berkas awal & topik Kerja Praktek (3 SKS)", area: "Administrasi", deadline: "2027-01-22", nextAction: "Siapkan proposal singkat & cek syarat prodi", priority: "P2", progress: 20, done: false },
        { id: "dl4", title: "Baseline test English + 10m vocab harian", area: "Personal", deadline: "2027-01-31", nextAction: "Kerjakan mini TOEFL reading & listening baseline", priority: "P2", progress: 50, done: false },
        { id: "dl5", title: "Draft topik Metodologi Penulisan Ilmiah", area: "Kuliah", deadline: "2027-02-05", nextAction: "Kumpulkan 3 ide judul berbasis Applied AI", priority: "P3", progress: 15, done: false }
      ],

      /* 3. Goals, Annual Roadmap 2027 & Vision Board (Video 1 Goals/Vision + Notion Roadmap/Goals) */
      goals2027: {
        tab: "goals",
        themeSentence: "Membangun karier AI Product Management / BA yang kuat dengan ritme hidup tenang, sehat, dan terukur.",
        identity: "Mahasiswi Informatika Semester VI yang disiplin, percaya diri berbahasa Inggris, dan menuntaskan karya nyata.",
        topOutcomes: [
          { id: "to1", text: "Rilis & uji MVP AI Student Assistant lengkap dengan case study", done: false },
          { id: "to2", text: "Tembus magang / KP AI Product / PM / BA & selesaikan 17 SKS Semester VI", done: false },
          { id: "to3", text: "Konsisten tabungan minimum Rp300rb/bln & skor English meningkat signifikan", done: false }
        ],
        quarters: [
          { id: "q1", label: "Q1 · Jan–Mar", focus: "Fondasi AI PM, MVP AI Student Assistant & Evaluasi RAG", target: "MVP rilis, case study selesai, CV/LinkedIn/GitHub siap", done: false },
          { id: "q2", label: "Q2 · Apr–Jun", focus: "Application Sprint Magang & Perbaikan Skill Gap", target: "Lamar AI PM/BA intern, interview prep, midyear review", done: false },
          { id: "q3", label: "Q3 · Jul–Sep", focus: "Transisi KP / Magang & Uji Pengguna Proyek", target: "Demo English 3–5 menit, before/after metrics, mapping skripsi", done: false },
          { id: "q4", label: "Q4 · Okt–Des", focus: "Bukti Karier, Proposal Skripsi & Evaluasi 2027", target: "Portfolio Hub final (3–4 case studies) & rencana Q1 2028", done: false }
        ],
        activeGoals: [
          { id: "ag1", title: "Build & Ship AI Student Assistant MVP", category: "Career & AI", due: "Mar 2027", progress: 25, why: "Portofolio utama untuk melamar AI PM / BA", milestones: ["Validasi masalah", "PRD & Figma Prototype", "LLM/RAG MVP", "Eval & Case Study"] },
          { id: "ag2", title: "English & TOEFL Consistency (4–5x/minggu)", category: "Skills", due: "Jun 2027", progress: 35, why: "Siap interview & demo produk dalam Bahasa Inggris", milestones: ["Baseline score", "30 hari vocab 10m", "Speaking mock", "Demo 3–5 menit"] },
          { id: "ag3", title: "Tabungan Minimum 2027 (Rp 3.600.000)", category: "Finance", due: "Des 2027", progress: 20, why: "Dana aman & kemandirian finansial mahasiswa", milestones: ["Rp 900rb Q1", "Rp 1.8jt Q2", "Rp 2.7jt Q3", "Rp 3.6jt Q4"] }
        ],
        weeklyRhythm: [
          { id: "wr1", name: "English & TOEFL", target: "4–5 sesi · 3–4 jam", done: 2, goal: 4 },
          { id: "wr2", name: "AI Product Management", target: "2 sesi · 2 jam", done: 1, goal: 2 },
          { id: "wr3", name: "Business Analysis", target: "1–2 sesi · 1–2 jam", done: 1, goal: 2 },
          { id: "wr4", name: "GenAI & Project", target: "2 sesi · 2 jam", done: 1, goal: 2 },
          { id: "wr5", name: "Weekly Review", target: "1 sesi · 30 menit", done: 0, goal: 1 }
        ],
        roadmap: [
          { id: "rm1", month: "Januari", focus: "Fondasi dan validasi masalah (English baseline, PM discovery, BA user stories, GenAI basics)", output: "Masalah AI Student Assistant tervalidasi + opsi topik Metopen", done: false },
          { id: "rm2", month: "Februari", focus: "Rancang produk dan bangun MVP (PRD, use case/BPMN, Figma prototype, LLM API/RAG, SQL/Pandas)", output: "MVP AI Student Assistant berjalan", done: false },
          { id: "rm3", month: "Maret", focus: "Evaluasi proyek dan persiapan melamar (RAG test set, faithfulness/latency/cost)", output: "Case study lengkap + CV/LinkedIn/GitHub ter-update", done: false },
          { id: "rm4", month: "April", focus: "Application sprint (AI Product/PM/BA intern — remote/part-time/paid 10–15 jam/mgg)", output: "Pipeline lamaran aktif + latihan interview rutin", done: false },
          { id: "rm5", month: "Mei", focus: "Perbaiki skill gap (review 5–10 JD, tutup top 2 gap, perkuat AI eval & security)", output: "2 skill gap utama tertutup dengan bukti praktik", done: false },
          { id: "rm6", month: "Juni", focus: "Evaluasi tengah tahun (midyear review, bandingkan English vs baseline Januari)", output: "Laporan midyear & penyesuaian scope semester baru", done: false },
          { id: "rm7", month: "Juli", focus: "Transisi semester dan pengalaman (batas waktu KP/magang atau kolaborasi terarah)", output: "Ritme KP/magang + kuliah stabil", done: false },
          { id: "rm8", month: "Agustus", focus: "Perdalam satu kompetensi (AI product eval, BA, data analytics, atau GenAI dev)", output: "Deep-dive deliverable + mapping topik skripsi", done: false },
          { id: "rm9", month: "September", focus: "Rilis dan uji proyek (fitur inti, user testing, evaluasi before/after)", output: "Demo Bahasa Inggris 3–5 menit + hasil uji pengguna", done: false },
          { id: "rm10", month: "Oktober", focus: "Perkuat bukti karier (CV/LinkedIn dengan metrik terukur, behavioral interview)", output: "Final case study bermetrik & bank jawaban STAR", done: false },
          { id: "rm11", month: "November", focus: "Akademik dan arah riset (deadline mata kuliah, ujian, KP, review proposal skripsi)", output: "Draft proposal Metopen/skripsi direview dosen pembimbing", done: false },
          { id: "rm12", month: "Desember", focus: "Evaluasi tahunan dan rencana 2028 (Annual review, final portfolio/CV)", output: "Portfolio final 2027 & 3 prioritas Q1 2028", done: false }
        ],
        visionBoard: [
          { id: "vb1", title: "AI Product Builder", caption: "Ship AI Student Assistant with real impact", folder: "Career", emoji: "🚀", gradient: "linear-gradient(135deg, #F7C5CD 0%, #D96B82 100%)" },
          { id: "vb2", title: "Calm & Healthy Mind", caption: "Tidur cukup, 8 gelas air, & olahraga lembut", folder: "Health", emoji: "🌷", gradient: "linear-gradient(135deg, #FCE4DF 0%, #E8A49B 100%)" },
          { id: "vb3", title: "Financial Peace", caption: "Budget rapi & tabungan minimum konsisten", folder: "Money", emoji: "✨", gradient: "linear-gradient(135deg, #F5E9D0 0%, #D7B88E 100%)" },
          { id: "vb4", title: "Fluent in English", caption: "Confident 5-min product demo & interviews", folder: "Academic", emoji: "🎙️", gradient: "linear-gradient(135deg, #E8EBF4 0%, #9FAAC8 100%)" },
          { id: "vb5", title: "Dream Trip 2027", caption: "Rewarding getaway after Semester VI", folder: "Travel", emoji: "✈️", gradient: "linear-gradient(135deg, #F2D3DA 0%, #B55D77 100%)" },
          { id: "vb6", title: "Warm Circle", caption: "Quality time with family & best friends", folder: "Personal", emoji: "🍓", gradient: "linear-gradient(135deg, #FDE9EC 0%, #E47D8E 100%)" }
        ]
      },

      /* 4. Academic Semester VI, Daily Learning Tracker, PM Roadmap & Projects (Notion) */
      career: {
        tab: "semester",
        learningView: "list",
        semesterCourses: [
          { id: "s6_1", name: "Analisis dan Desain Berorientasi Objek", sks: 2, status: "Aktif", studyBlock: "Senin · 90m" },
          { id: "s6_2", name: "Grafika Komputer dan Multimedia", sks: 2, status: "Aktif", studyBlock: "Selasa · 60m" },
          { id: "s6_3", name: "Kerja Praktek", sks: 3, status: "Prioritas", studyBlock: "Fleksibel / Magang" },
          { id: "s6_4", name: "Metodologi Penulisan Ilmiah", sks: 2, status: "Aktif", studyBlock: "Rabu · 90m" },
          { id: "s6_5", name: "Praktikum Teknologi Cloud Computing", sks: 1, status: "Praktikum", studyBlock: "Kamis · 60m" },
          { id: "s6_6", name: "Praktikum Teknologi dan Pemrograman Mobile", sks: 1, status: "Praktikum", studyBlock: "Jumat · 60m" },
          { id: "s6_7", name: "Teknologi Cloud Computing", sks: 2, status: "Aktif", studyBlock: "Kamis · 90m" },
          { id: "s6_8", name: "Teknologi dan Pemrograman Mobile", sks: 2, status: "Aktif", studyBlock: "Selasa & Jumat · 60m" },
          { id: "s6_9", name: "Uji Kualitas Perangkat Lunak", sks: 2, status: "Aktif", studyBlock: "Rabu · 60m" }
        ],
        electives: ["Geoinformatika", "Jaringan Komputer", "Sistem Cerdas", "Rekayasa Perangkat Lunak"],
        kpChecklist: [
          { id: "kp1", text: "Tentukan instansi / proyek & topik Kerja Praktek", done: true },
          { id: "kp2", text: "Urus surat pengantar & administrasi prodi", done: false },
          { id: "kp3", text: "Konfirmasi dosen pembimbing KP", done: false },
          { id: "kp4", text: "Susun logbook mingguan & bukti progres", done: false },
          { id: "kp5", text: "Tulis draft laporan akhir KP", done: false },
          { id: "kp6", text: "Persiapan presentasi & seminar KP", done: false }
        ],
        learningLogs: [
          { id: "ll1", date: "2027-01-01", day: "Jumat", focus: "Mobile + English 10m", topic: "Tentukan ide app sederhana, target pengguna, 3 fitur inti & sketsa layar", output: "Sketsa 3 layar + 10 vocab", status: "Sedang dipelajari", progress: 50, notes: "Fokus MVP ringan yang bisa selesai dalam 1 bulan", nextStep: "Mulai struktur project Flutter", checks: { core: true, practice: true, toefl: false, portfolio: false } },
          { id: "ll2", date: "2027-01-02", day: "Sabtu", focus: "Project Integrasi", topic: "Pilih ide aplikasi Flutter + AI (AI Student Assistant)", output: "Dokumen scope MVP", status: "Belum mulai", progress: 0, notes: "Integrasikan dengan target portofolio Q1", nextStep: "Buat wireframe layar utama", checks: { core: false, practice: false, toefl: false, portfolio: false } },
          { id: "ll3", date: "2027-01-04", day: "Senin", focus: "AI (60m) + TOEFL 10m", topic: "Konsep dasar AI vs ML vs Deep Learning", output: "Ringkasan 1 halaman + 10 soal TOEFL", status: "Belum mulai", progress: 0, notes: "Pahami contoh penerapan di produk kampus", nextStep: "Pelajari dataset, feature & train-test split", checks: { core: false, practice: false, toefl: false, portfolio: false } },
          { id: "ll4", date: "2027-01-05", day: "Selasa", focus: "Mobile / Flutter (60m)", topic: "Project structure & StatelessWidget", output: "1 halaman home static di Flutter", status: "Belum mulai", progress: 0, notes: "Biasakan memecah widget kecil yang rapi", nextStep: "Lanjut Navigation & StatefulWidget", checks: { core: false, practice: false, toefl: false, portfolio: false } },
          { id: "ll5", date: "2027-01-06", day: "Rabu", focus: "UI/UX (30m)", topic: "User flow & task flow", output: "Diagram user flow 1 fitur utama", status: "Belum mulai", progress: 0, notes: "Jaga jumlah klik seminimal mungkin", nextStep: "Low-fi wireframe & visual hierarchy", checks: { core: false, practice: false, toefl: false, portfolio: false } },
          { id: "ll6", date: "2027-01-07", day: "Kamis", focus: "AI (60m)", topic: "Dataset, feature, label & train-test split", output: "Mini notebook eksplorasi dataset", status: "Belum mulai", progress: 0, notes: "Catat risiko data leakage", nextStep: "Data preprocessing", checks: { core: false, practice: false, toefl: false, portfolio: false } },
          { id: "ll7", date: "2027-01-08", day: "Jumat", focus: "Mobile / Flutter + English", topic: "Navigation & passing data antar layar", output: "Flow list → detail berjalan", status: "Belum mulai", progress: 0, notes: "Pastikan back navigation halus", nextStep: "Input forms & validation", checks: { core: false, practice: false, toefl: false, portfolio: false } }
        ],
        pmRoadmap: [
          { id: "pm1", stage: "Tahap 1", title: "Product Management Fundamentals", topics: "Peran PM, product lifecycle, value creation, stakeholder alignment", output: "1-page Product Analysis", done: true },
          { id: "pm2", stage: "Tahap 2", title: "Business Understanding & Product Strategy", topics: "BMC, Value Proposition Canvas, JTBD, TAM/SAM/SOM", output: "Market Research & Competitor Analysis", done: false },
          { id: "pm3", stage: "Tahap 3", title: "User Research & Product Discovery", topics: "Design Thinking, user interview, persona, HMW, problem statement", output: "User Research Report & Persona", done: false },
          { id: "pm4", stage: "Tahap 4", title: "Product Design & UX Fundamentals", topics: "Information Architecture, wireframes, Figma, usability testing", output: "Figma Prototype & UX Case Study", done: false },
          { id: "pm5", stage: "Tahap 5", title: "Product Execution & Documentation", topics: "PRD, functional/non-functional reqs, RICE/MoSCoW, Agile/Scrum", output: "PRD, Backlog & Product Roadmap", done: false },
          { id: "pm6", stage: "Tahap 6", title: "Product Analytics & Data-Driven Decision", topics: "North Star, AARRR, HEART, funnel/cohort, A/B testing, SQL", output: "Metrics Dashboard & Analysis Report", done: false },
          { id: "pm7", stage: "Tahap 7", title: "AI Product Management Specialization", topics: "AI/ML fundamentals, GenAI/LLM/embeddings/RAG/agents, AI eval & Responsible AI", output: "AI Student Assistant Spec & Eval Suite", done: false },
          { id: "pm8", stage: "Tahap 8", title: "Portfolio, Product Sense & Interview Prep", topics: "2 product teardowns, case studies, execution/metrics/behavioral interviews", output: "Portfolio Hub & Mock Interview Bank", done: false }
        ],
        projects: [
          { id: "pr1", month: "Jan", name: "Campus Event & Organization App", kind: "PM Discovery", problem: "Mahasiswa sering ketinggalan info event & kepanitiaan kampus", role: "Product Manager & UX", stack: "Figma, Notion, User Research", status: "In Progress", repo: "", proof: "Persona, user journey & Figma prototype" },
          { id: "pr2", month: "Feb", name: "Personal Finance Tracker", kind: "PRD & BA", problem: "Pencatatan uang saku Rp1,5jt sering bocor tanpa batas kategori", role: "PM / Business Analyst", stack: "PRD, User Stories, Figma", status: "Planned", repo: "", proof: "PRD, acceptance criteria & metrics" },
          { id: "pr3", month: "Mar", name: "AI Student Assistant (Flagship)", kind: "Applied AI MVP", problem: "Mahasiswa kesulitan merangkum materi kuliah & menyusun jadwal ujian", role: "AI Product Manager & Builder", stack: "LLM API, RAG, Eval Set, Web/Flutter", status: "In Progress", repo: "", proof: "RAG MVP, eval faithfulness/latency/cost & demo" },
          { id: "pr4", month: "Apr", name: "Food Delivery App Product Teardown", kind: "Teardown", problem: "Drop-off saat checkout & rekomendasi promo kurang relevan", role: "Product Analyst", stack: "Product Sense, Funnel Analysis", status: "Planned", repo: "", proof: "Teardown deck & improvement proposals" },
          { id: "pr5", month: "Jun", name: "E-commerce Return & Refund Flow", kind: "Business Analysis", problem: "Alur retur membingungkan pembeli & CS", role: "Business Analyst", stack: "BPMN AS-IS/TO-BE, Stakeholder Map", status: "Planned", repo: "", proof: "BA Requirements & Process Flow" },
          { id: "pr6", month: "Aug", name: "AI Customer Support Chatbot", kind: "AI Evaluation", problem: "FAQ berulang & eskalasi tiket lambat", role: "AI PM", stack: "Knowledge Base, Guardrails, Eval", status: "Planned", repo: "", proof: "Accuracy, resolution & fallback report" }
        ]
      },

      /* 5. Wishlist, Monthly Budget Rp1.5jt, Savings Jars, No-Spend Days & Bills (Notion + Video 1) */
      wishlistBudget: {
        tab: "wishlist",
        wishlist: [
          { id: "wl1", name: "Reading Lamp & Desk Glow", category: "Barang", price: 185000, saved: 120000, priority: "High", thisMonth: true, bought: false, note: "Biar belajar malam lebih nyaman" },
          { id: "wl2", name: "Laptop Stand Ergonomis", category: "Barang", price: 150000, saved: 75000, priority: "Med", thisMonth: true, bought: false, note: "Untuk kerja magang & coding" },
          { id: "wl3", name: "Kursus / Buku AI Product Management", category: "Skill", price: 250000, saved: 100000, priority: "High", thisMonth: false, bought: false, note: "Referensi Tahap 7 PM Roadmap" },
          { id: "wl4", name: "Weekend Cafe Hopping & Museum Date", category: "Pengalaman", price: 200000, saved: 200000, priority: "Low", thisMonth: false, bought: false, note: "Reward selesai UTS/proyek" }
        ],
        budgetAllocations: [
          { id: "ba1", name: "Makan", planned: 650000, actual: 320000, note: "Makan harian & kopi hemat" },
          { id: "ba2", name: "Bensin / Transportasi", planned: 150000, actual: 75000, note: "Kampus & magang" },
          { id: "ba3", name: "Kuliah / Print / Belajar", planned: 100000, actual: 35000, note: "Print tugas, buku, alat tulis" },
          { id: "ba4", name: "Jajan / Personal", planned: 100000, actual: 45000, note: "Self-reward terukur" },
          { id: "ba5", name: "Cadangan Tak Terduga", planned: 100000, actual: 0, note: "Buffer darurat" },
          { id: "ba6", name: "Tabungan Minimum", planned: 300000, actual: 300000, note: "Sisihkan di awal bulan" },
          { id: "ba7", name: "Ruang Penyesuaian", planned: 100000, actual: 0, note: "Sisa fleksibel dari Rp1,5jt" }
        ],
        savingsJars: [
          { id: "sj1", name: "Tabungan Minimum 2027", emoji: "🌷", saved: 600000, goal: 3600000, status: "Menabung rutin" },
          { id: "sj2", name: "Dana Wishlist & Gadget", emoji: "✨", saved: 250000, goal: 1000000, status: "Berjalan" },
          { id: "sj3", name: "Travel & Pengalaman", emoji: "✈️", saved: 300000, goal: 1500000, status: "Berjalan" }
        ],
        noSpendDays: [2, 5, 8, 12, 16, 19],
        bills: [
          { id: "bl1", name: "Paket Internet / Kuota", amount: 75000, dueDay: 5, paid: true },
          { id: "bl2", name: "Spotify / Music Student", amount: 28000, dueDay: 12, paid: true },
          { id: "bl3", name: "Cloud / Tools Belajar", amount: 50000, dueDay: 20, paid: false }
        ]
      },

      /* 6. Weekly/Monthly/Quarterly/Yearly Review & Letters to Future Self (Video 1 + Notion) */
      reviews: {
        tab: "review",
        period: "weekly",
        scorecard: [
          { id: "sc1", area: "Akademik", score: 4, note: "Persiapan Semester VI & jadwal belajar rapi" },
          { id: "sc2", area: "Karier / Portofolio", score: 4, note: "Fokus AI Student Assistant & PM Roadmap" },
          { id: "sc3", area: "Keuangan", score: 5, note: "Masih sesuai budget Rp1,5jt & tabungan aman" },
          { id: "sc4", area: "Kesehatan / Energi", score: 3, note: "Perlu tidur konsisten pukul 21.30–22.30" },
          { id: "sc5", area: "Relasi / Personal", score: 4, note: "Komunikasi baik dengan keluarga & teman" },
          { id: "sc6", area: "Konsistensi Rutinitas", score: 4, note: "Air putih & jurnal hampir tiap hari" }
        ],
        monthly: {
          bestMoment: "Mulai menyatukan seluruh aktivitas harian, kuliah, karier & keuangan di satu tempat.",
          proudOf: "Tetap konsisten melangkah kecil meski jadwal padat.",
          learned: "Sistem sederhana yang dipakai setiap hari jauh lebih baik daripada rencana rumit.",
          differently: "Kurangi scrolling malam dan mulai deep work lebih pagi.",
          oneWord: "Steady"
        },
        weeklyNotes: {
          wins: "Menyusun roadmap 2027 dan menyiapkan sistem Daily Check-in 3 mood.",
          blockers: "Kadang energi turun di sore hari setelah aktivitas panjang.",
          nextFocus: "Selesaikan 1 modul belajar AI/Flutter + 1 progres nyata portofolio."
        },
        quarterlyNotes: {
          highlight: "Fondasi AI PM, English baseline, dan MVP AI Student Assistant mulai terbentuk.",
          adjustment: "Jaga beban belajar di 6–8 jam/minggu saat minggu ujian."
        },
        yearlyNotes: {
          topAchievements: "",
          verifiedSkills: "",
          carryover2028: ""
        },
        letters: [
          {
            id: "lt1",
            recipient: "Dear future me",
            title: "Untuk Nayla di Akhir 2027",
            body: "Semoga saat kamu membuka surat ini, kamu bangga melihat seberapa jauh kamu sudah bertumbuh. Terima kasih sudah tidak menyerah di hari-hari low energy, sudah rajin belajar sedikit demi sedikit, dan tetap menjaga kesehatan mental serta ibadahmu.",
            unlockDate: "2027-12-31",
            createdAt: "2026-12-29",
            color: "#8B1529",
            opened: false
          },
          {
            id: "lt2",
            recipient: "The person I'm becoming",
            title: "Saat MVP Pertama Rilis",
            body: "Ingat perasaan hari ini ketika semuanya masih berupa ide? Sekarang kamu sudah membuktikan bahwa kamu bisa merancang, membangun, dan mengevaluasi produk AI sendiri!",
            unlockDate: "2027-03-31",
            createdAt: "2026-12-29",
            color: "#B52248",
            opened: false
          }
        ]
      },

      /* 7. Lifestyle Spaces: Self-Care, Yoga, Body/Athlete, Travel, Books, Home & Focus Garden (Video 1 & Video 2) */
      lifestyle: {
        tab: "selfcare",
        selfCarePulled: "Tarik napas 4-4-6 selama 2 menit, minum segelas air hangat, lalu jauhkan HP 15 menit.",
        selfCareChecks: [
          { id: "sc_c1", text: "Skincare pagi & sunscreen", done: true },
          { id: "sc_c2", text: "Stretching bahu & leher 5 menit", done: false },
          { id: "sc_c3", text: "No screen 30 menit sebelum tidur", done: false },
          { id: "sc_c4", text: "Skincare malam & gratitude", done: false }
        ],
        yogaPoseIdx: 0,
        mealBalance: { veggies: 2, protein: 2, carbs: 2, fruit: 1 },
        athlete: { raceName: "5K Fun Run 2027", weeklyKm: 8.5, weeklyGoalKm: 15, targetMin: 34 },
        trips: [
          {
            id: "tr1",
            from: "CGK",
            to: "YIA",
            city: "Yogyakarta Weekend Escape",
            dates: "Jul 18 – Jul 20, 2027",
            daysLeft: 42,
            budget: 1500000,
            days: [
              { label: "Day 1", items: ["09:00 Tiba & check-in penginapan", "13:00 Kuliner & kopi lokal", "17:00 Jalan sore Prawirotaman"] },
              { label: "Day 2", items: ["08:00 Museum & galeri seni", "14:00 Cafe journaling session", "19:00 Malioboro night walk"] }
            ],
            bookings: [
              { title: "Kereta Eksekutif PP", code: "KAI-8291", date: "Jul 18" },
              { title: "Boutique Homestay (2 mlm)", code: "STAY-440", date: "Jul 18–20" }
            ],
            packing: [
              { text: "KTP & kartu mahasiswa", done: true },
              { text: "Charger & powerbank", done: true },
              { text: "Skincare travel size", done: false },
              { text: "Outfit nyaman + jaket tipis", done: false },
              { text: "Tumbler & earphone", done: false }
            ]
          }
        ],
        books: [
          { id: "bk1", title: "Atomic Habits", author: "James Clear", status: "reading", page: 145, totalPages: 320, rating: 5, quote: "You do not rise to the level of your goals. You fall to the level of your systems." },
          { id: "bk2", title: "Inspired: How to Create Tech Products Customers Love", author: "Marty Cagan", status: "reading", page: 68, totalPages: 368, rating: 5, quote: "Great product teams focus on outcomes, not just output." },
          { id: "bk3", title: "The Design of Everyday Things", author: "Don Norman", status: "want", page: 0, totalPages: 368, rating: 0, quote: "" },
          { id: "bk4", title: "Filosofi Teras", author: "Henry Manampiring", status: "done", page: 312, totalPages: 312, rating: 5, quote: "Fokus pada hal-hal yang berada dalam kendali kita." }
        ],
        homeRooms: [
          { id: "hm1", name: "Kamar Tidur", emoji: "🛏️", clean: true, lastCleaned: "Hari ini" },
          { id: "hm2", name: "Meja Belajar", emoji: "💻", clean: true, lastCleaned: "Hari ini" },
          { id: "hm3", name: "Laundry & Lemari", emoji: "🧺", clean: false, lastCleaned: "3 hari lalu" },
          { id: "hm4", name: "Dapur & Galon", emoji: "🍵", clean: true, lastCleaned: "Kemarin" },
          { id: "hm5", name: "Tanaman & Balkon", emoji: "🪴", clean: false, lastCleaned: "2 hari lalu" }
        ],
        mealPlan: [
          { day: "Senin", meal: "Oatmeal buah · Nasi ayam sayur · Sup tahu" },
          { day: "Selasa", meal: "Roti telur · Bento ikan · Salad buah" },
          { day: "Rabu", meal: "Yogurt granola · Tumis brokoli tempe · Susu hangat" }
        ],
        grocery: [
          { id: "grc1", text: "Telur & dada ayam / tahu tempe", done: true },
          { id: "grc2", text: "Sayur hijau (bayam / brokoli)", done: false },
          { id: "grc3", text: "Buah (pisang / apel / jeruk)", done: false },
          { id: "grc4", text: "Oatmeal, susu & matcha", done: true }
        ],
        gardenWeeks: 6
      }
    };
  }

  function deepMergeDefaults(defaults, saved) {
    if (!saved || typeof saved !== "object") return defaults;
    const out = Object.assign({}, defaults, saved);
    out.user = Object.assign({}, defaults.user, saved.user || {});
    out.preferences = Object.assign({}, defaults.preferences, saved.preferences || {});
    out.water = Object.assign({}, defaults.water, saved.water || {});
    out.sleep = Object.assign({}, defaults.sleep, saved.sleep || {});
    out.workout = Object.assign({}, defaults.workout, saved.workout || {});
    out.pomodoro = Object.assign({}, defaults.pomodoro, saved.pomodoro || {});
    out.study = Object.assign({}, defaults.study, saved.study || {});
    out.journal = Object.assign({}, defaults.journal, saved.journal || {});
    out.finance = Object.assign({}, defaults.finance, saved.finance || {});
    out.checkin = Object.assign({}, defaults.checkin, saved.checkin || {});
    out.checkin.plans = Object.assign({}, defaults.checkin.plans, (saved.checkin && saved.checkin.plans) || {});
    out.checkin.closeDay = Object.assign({}, defaults.checkin.closeDay, (saved.checkin && saved.checkin.closeDay) || {});
    out.goals2027 = Object.assign({}, defaults.goals2027, saved.goals2027 || {});
    out.career = Object.assign({}, defaults.career, saved.career || {});
    out.wishlistBudget = Object.assign({}, defaults.wishlistBudget, saved.wishlistBudget || {});
    out.reviews = Object.assign({}, defaults.reviews, saved.reviews || {});
    out.reviews.monthly = Object.assign({}, defaults.reviews.monthly, (saved.reviews && saved.reviews.monthly) || {});
    out.reviews.weeklyNotes = Object.assign({}, defaults.reviews.weeklyNotes, (saved.reviews && saved.reviews.weeklyNotes) || {});
    out.reviews.quarterlyNotes = Object.assign({}, defaults.reviews.quarterlyNotes, (saved.reviews && saved.reviews.quarterlyNotes) || {});
    out.reviews.yearlyNotes = Object.assign({}, defaults.reviews.yearlyNotes, (saved.reviews && saved.reviews.yearlyNotes) || {});
    out.lifestyle = Object.assign({}, defaults.lifestyle, saved.lifestyle || {});
    out.lifestyle.mealBalance = Object.assign({}, defaults.lifestyle.mealBalance, (saved.lifestyle && saved.lifestyle.mealBalance) || {});
    out.lifestyle.athlete = Object.assign({}, defaults.lifestyle.athlete, (saved.lifestyle && saved.lifestyle.athlete) || {});
    out.notebook = Object.assign({}, defaults.notebook, saved.notebook || {});
    out.calendar2027 = Object.assign({}, defaults.calendar2027, saved.calendar2027 || {});
    out.calendar2027.events = Object.assign({}, defaults.calendar2027.events, (saved.calendar2027 && saved.calendar2027.events) || {});
    return out;
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const merged = deepMergeDefaults(defaultData(), parsed);
        merged.pomodoro.running = false;
        // Harmonize legacy neon colors into the Burgundy / Rose / Pearl palette
        const paletteMap = {
          "#e11d62": "#BF2B54",
          "#6366f1": "#687396",
          "#10b981": "#7D2337",
          "#f59e0b": "#B57863",
          "#8b5cf6": "#9B4863",
          "#ec4899": "#DA6C81",
          "#0ea5e9": "#7380A3"
        };
        merged.courses.forEach(c => { if (paletteMap[c.color]) c.color = paletteMap[c.color]; });
        merged.tasks.forEach(t => { if (paletteMap[t.color]) t.color = paletteMap[t.color]; });
        return merged;
      }
    } catch (_) {}
    return defaultData();
  }

  let state = load();
  let cloudHooks = [];

  function onExternalSync(fn) {
    cloudHooks.push(fn);
  }

  function save(opts = {}) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
    if (!opts.skipCloudPush && window.Notesy.Cloud) {
      window.Notesy.Cloud.schedulePush();
    }
  }

  function get() { return state; }

  function update(mutator, opts = {}) {
    mutator(state);
    save(opts);
  }

  function replaceFromCloud(remoteState, authUser) {
    const merged = deepMergeDefaults(defaultData(), remoteState);
    merged.pomodoro.running = false;
    merged.loggedIn = true;
    merged.mobilePreview = state.mobilePreview;
    if (authUser?.email) merged.user.email = authUser.email;
    state = merged;
    save({ skipCloudPush: true });
    cloudHooks.forEach(fn => { try { fn(state); } catch (_) {} });
  }

  function reset() {
    state = defaultData();
    save();
    return state;
  }

  function formatIDR(num) {
    return "Rp " + Math.round(num).toLocaleString("id-ID");
  }

  function formatShortIDR(num) {
    if (num >= 1000000) return "Rp " + (num / 1000000).toFixed(2).replace(".", ",") + "jt";
    if (num >= 1000) return "Rp " + Math.round(num / 1000) + "rb";
    return formatIDR(num);
  }

  function formatHour(h) {
    const whole = Math.floor(h);
    const mins = Math.round((h - whole) * 60);
    return `${String(whole).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
  }

  function getHabitStats() {
    const total = state.habits.length || 1;
    const doneToday = state.habits.filter(h => h.days[6] === 1).length;
    return { doneToday, total, pct: Math.round((doneToday / total) * 100) };
  }

  function getFinanceSummary() {
    let income = 0, expense = 0;
    for (const tx of state.finance.transactions) {
      if (tx.type === "income") income += tx.amount;
      else expense += tx.amount;
    }
    const balance = Math.max(0, income - expense);
    const totalFlow = income + expense || 1;
    return {
      income,
      expense,
      balance,
      incomePct: Math.round((income / totalFlow) * 100),
      expensePct: Math.round((expense / totalFlow) * 100)
    };
  }

  /* Auto-Scheduler ("Plan my day" — Contoh 6 Signature!) */
  function planMyDay() {
    const day = state.selectedScheduleDay;
    const start = state.preferences.planStart || 8;
    const end = state.preferences.planEnd || 21;

    // Collect occupied integer hours from today's courses + already planned tasks
    const occupied = new Set();
    state.courses.filter(c => c.day === day).forEach(c => {
      const sh = Math.floor(c.startHour || 9);
      const dur = Math.ceil(c.duration || 1);
      for (let h = sh; h < sh + dur; h++) occupied.add(h);
    });
    state.tasks.filter(t => t.plannedHour !== null && t.plannedHour !== undefined).forEach(t => {
      occupied.add(Math.floor(t.plannedHour));
    });

    const unplanned = state.tasks.filter(t => !t.done && (t.plannedHour === null || t.plannedHour === undefined));
    let placed = 0;
    for (const task of unplanned) {
      // Pick first free slot within user's planning hours (skip lunch 12 if possible)
      let chosen = null;
      for (let h = start; h <= end - 1; h++) {
        if (!occupied.has(h)) {
          chosen = h;
          break;
        }
      }
      if (chosen !== null) {
        task.plannedHour = chosen;
        occupied.add(chosen);
        placed++;
      }
    }
    save();
    return placed;
  }

  function getTimelineItems(dayOverride) {
    const day = dayOverride || state.selectedScheduleDay;
    const items = [];
    state.courses.filter(c => c.day === day).forEach(c => {
      const sh = c.startHour || 9;
      items.push({
        id: c.id,
        kind: "course",
        title: c.title,
        subtitle: c.room,
        startHour: sh,
        duration: c.duration || 1.5,
        timeLabel: formatHour(sh),
        color: c.color,
        done: Boolean(c.done)
      });
    });
    state.tasks.filter(t => t.plannedHour !== null && t.plannedHour !== undefined).forEach(t => {
      items.push({
        id: t.id,
        kind: "task",
        title: t.text,
        subtitle: t.category,
        startHour: t.plannedHour,
        duration: t.duration || 1,
        timeLabel: formatHour(t.plannedHour),
        color: t.color || "#e11d62",
        done: t.done
      });
    });
    items.sort((a, b) => a.startHour - b.startHour);
    return items;
  }

  return {
    get, update, reset, replaceFromCloud, onExternalSync,
    formatIDR, formatShortIDR, formatHour,
    getHabitStats, getFinanceSummary,
    planMyDay, getTimelineItems
  };
})();
