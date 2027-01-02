/* Notesy Reactive State Store v2 — Day Planner Pro × Berry Glass Edition */
window.Notesy = window.Notesy || {};

window.Notesy.Store = (() => {
  const STORAGE_KEY = "notesy_modern_state_v2";
  const LEGACY_KEY = "notesy_modern_state_v1";

  const DAYS_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const DAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const MONTHS_ID = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const MONTHS_SHORT_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function isEnglishPref() {
    try { return Boolean(typeof state !== "undefined" && state && state.preferences && state.preferences.language === "en"); }
    catch (_) { return false; }
  }

  function formatDateISO(d) {
    const dt = d instanceof Date ? d : new Date();
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const day = String(dt.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function getTodayInfo(dateOverride) {
    const now = dateOverride instanceof Date ? dateOverride : new Date();
    const dow = now.getDay();
    const dayNum = now.getDate();
    const monthIdx = now.getMonth();
    const year = now.getFullYear();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const en = isEnglishPref();
    const wName = en ? DAYS_EN[dow] : DAYS_ID[dow];
    const mName = en ? MONTHS_EN[monthIdx] : MONTHS_ID[monthIdx];
    const mShort = en ? MONTHS_SHORT_EN[monthIdx] : MONTHS_SHORT[monthIdx];
    return {
      now,
      iso: formatDateISO(now),
      year,
      monthIdx,
      monthName: mName,
      monthShort: mShort,
      dayNum,
      dow,
      weekdayId: wName,
      weekdayEn: DAYS_EN[dow],
      shortLabel: `${DAYS_SHORT[dow]} ${dayNum}`,
      fullLabel: `${wName}, ${dayNum} ${mShort} ${year}`,
      heroPill: `${wName.toUpperCase()} • ${dayNum} ${mShort.toUpperCase()} ${year}`,
      timeStr: `${hh}:${mm}`
    };
  }

  function getTodayISO(dateOverride) {
    return formatDateISO(dateOverride instanceof Date ? dateOverride : new Date());
  }

  function formatFullDateID(dateOverride) {
    const info = getTodayInfo(dateOverride);
    return `${info.weekdayId}, ${info.dayNum} ${info.monthName} ${info.year}`;
  }

  function formatISODateID(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return formatFullDateID();
    const [y, m, d] = iso.split("-").map(Number);
    return formatFullDateID(new Date(y, m - 1, d));
  }

  function formatTimeNow(dateOverride) {
    return getTodayInfo(dateOverride).timeStr;
  }

  function cloneUncheckedList(arr) {
    return (Array.isArray(arr) ? arr : []).map(it => Object.assign({}, it, { done: false }));
  }

  function cloneUncheckedPlans(plans) {
    const p = plans || {};
    return {
      good: cloneUncheckedList(p.good),
      bad: cloneUncheckedList(p.bad),
      free: cloneUncheckedList(p.free)
    };
  }

  function normalizeJournalEntry(raw) {
    if (!raw) return { morning: "", night: "" };
    if (typeof raw === "string") return { morning: raw, night: "" };
    if (typeof raw === "object") {
      return {
        morning: typeof raw.morning === "string" ? raw.morning : "",
        night: typeof raw.night === "string" ? raw.night : ""
      };
    }
    return { morning: "", night: "" };
  }

  function defaultWeekPlan() {
    return [
      { id: "wk1", day: "Senin", theme: "Core Study / Focus Block (60m)", badge: "Deep Study", tone: "violet", tasks: [{ id: "wt1", text: "Review materi inti minggu ini", done: false }] },
      { id: "wk2", day: "Selasa", theme: "Skill Practice & Exercises (60m)", badge: "Practice", tone: "sky", tasks: [{ id: "wt2", text: "Latihan soal / praktik mandiri", done: false }] },
      { id: "wk3", day: "Rabu", theme: "Creative / Reading & Notes (45m)", badge: "Explore", tone: "rose", tasks: [{ id: "wt3", text: "Rangkum catatan & baca buku", done: false }] },
      { id: "wk4", day: "Kamis", theme: "Core Study & Lab Review (60m)", badge: "Focus", tone: "violet", tasks: [] },
      { id: "wk5", day: "Jumat", theme: "Wrap-up Tasks & Weekly Goals", badge: "Shipping", tone: "emerald", tasks: [] },
      { id: "wk6", day: "Sabtu", theme: "Personal Project & Hobbies", badge: "Portfolio", tone: "amber", tasks: [] },
      { id: "wk7", day: "Minggu", theme: "Weekly Review, Scorecard & Recovery", badge: "Reset", tone: "crimson", tasks: [{ id: "wt4", text: "Evaluasi mingguan & siapkan minggu depan", done: false }] }
    ];
  }

  function defaultData() {
    const today = getTodayInfo();
    const tomorrow = new Date(today.now);
    tomorrow.setDate(today.dayNum + 1);
    const tomorrowIso = formatDateISO(tomorrow);
    return {
      lastActiveDate: today.iso,
      theme: "light", // "light" (Cherry Cream) | "dark" (Burgundy Velvet)
      mobilePreview: false,
      loggedIn: false,
      user: {
        name: "Notesy User",
        email: "",
        phone: "",
        avatar: "",
        avatarEmoji: "",
        bio: "Organizing study, daily habits & personal goals",
        focusInterests: ["Study & Exams", "Daily Habits", "Personal Finance", "Journaling"]
      },
      preferences: {
        language: "id", // "id" (Bahasa Indonesia) | "en" (English)
        reminders: true,
        autoSync: true,
        focusMode: false,
        planStart: 8,   // 08:00
        planEnd: 21     // 21:00
      },
      activeCategory: "All",
      activeNoteFilter: "All",
      selectedScheduleDay: today.iso,
      scheduleViewMonth: today.monthIdx,
      scheduleViewYear: today.year,
      weekPlan: defaultWeekPlan(),

      /* Interactive Wellness Widgets */
      water: {
        glasses: 2,
        goal: 8,
        mlPerGlass: 250
      },
      nutrition: {
        meals: [
          { id: "m1", slot: "Sarapan", time: "07:30", title: "Oatmeal, telur rebus & buah", kcal: 380, protein: 18, done: false },
          { id: "m2", slot: "Makan Siang", time: "12:30", title: "Nasi merah, ayam/tahu & sayur hijau", kcal: 540, protein: 32, done: false },
          { id: "m3", slot: "Snack Sehat", time: "16:00", title: "Yogurt / kacang almond & pisang", kcal: 190, protein: 8, done: false },
          { id: "m4", slot: "Makan Malam", time: "19:00", title: "Sup sayur hangat, ikan/tempe & buah", kcal: 440, protein: 26, done: false }
        ],
        targets: [
          { id: "nu1", label: "Protein", goal: "60g+", tip: "Telur, dada ayam, ikan, tahu/tempe", met: false },
          { id: "nu2", label: "Serat & Sayur", goal: "3 porsi", tip: "Bayam, brokoli, wortel, salad segar", met: false },
          { id: "nu3", label: "Buah & Vitamin", goal: "2 porsi", tip: "Pisang, apel, jeruk, atau beri", met: false },
          { id: "nu4", label: "Karbo Kompleks", goal: "Seimbang", tip: "Oat, nasi merah, kentang, roti gandum", met: false },
          { id: "nu5", label: "Lemak Sehat", goal: "Cukup", tip: "Alpukat, kacang-kacangan, minyak zaitun", met: false }
        ]
      },
      notifications: {
        enabled: true,
        deadlines: true,
        schedule: true,
        mealsWater: true,
        sound: true,
        customReminders: [],
        log: [],
        notifiedKeys: {}
      },
      sleep: {
        hours: 7.5,
        bedTime: "23:00",
        wakeTime: "06:30",
        checks: [
          { id: "sl1", text: "No caffeine after 2 pm", done: false },
          { id: "sl2", text: "Consistent wake-up time", done: false }
        ]
      },
      workout: {
        name: "Daily Walk & Stretch",
        minutes: 30,
        steps: 0,
        stepsGoal: 7500,
        stepsDate: today.iso,
        stepsLog: {},
        autoSteps: false,
        done: false
      },
      daysWithout: [
        { id: "dw1", title: "No late-night scrolling", days: 1, nextMedal: 7 },
        { id: "dw2", title: "Sugar-free drinks", days: 1, nextMedal: 7 }
      ],

      /* Focus Pomodoro Timer */
      pomodoro: {
        durationMin: 25,
        remainingSec: 25 * 60,
        running: false,
        sessionsDone: 0,
        sessionsGoal: 6,
        totalFocusMin: 0
      },

      /* Starter Courses & Visual Timeline Blocks */
      courses: [
        { id: "c1", day: today.iso, title: "Morning Class / Focus", room: "Room A-101 • Lecture", startHour: 9, duration: 1.5, time: "09:00 AM", period: "morning", color: "#5B000A" },
        { id: "c2", day: today.iso, title: "Study Group / Workshop", room: "Library • Discussion", startHour: 13.5, duration: 1.5, time: "01:30 PM", period: "afternoon", color: "#BF2B54" },
        { id: "c3", day: tomorrowIso, title: "Lab / Practice Session", room: "Lab B-02 • Hands-on", startHour: 10, duration: 2, time: "10:00 AM", period: "morning", color: "#687396" }
      ],
      /* Starter Tasks */
      tasks: [
        { id: "t1", text: "Review today's main notes", category: "Study", duration: 1, done: false, plannedHour: 11, color: "#DA6C81" },
        { id: "t2", text: "30-minute walk or stretch", category: "Me Time", duration: 1, done: false, plannedHour: null, color: "#9B4863" },
        { id: "t3", text: "Plan tomorrow's top 3 priorities", category: "Personal", duration: 1, done: false, plannedHour: 20, color: "#7D2337" }
      ],

      /* Student Hub (Flashcards + Target Nilai UAS Calculator) */
      study: {
        activeSubject: "Math",
        examTitle: "Upcoming Exam",
        examDaysLeft: 14,
        flashcards: [
          { id: "fc1", subject: "Math", q: "What is the derivative of f(x) = ln(x)?", a: "f'(x) = 1 / x, for all x > 0.", mastered: false },
          { id: "fc2", subject: "Math", q: "State the Chain Rule for composite functions.", a: "d/dx [f(g(x))] = f'(g(x)) · g'(x).", mastered: false },
          { id: "fc3", subject: "Logic", q: "What is the contrapositive of P → Q?", a: "¬Q → ¬P (logically equivalent to P → Q).", mastered: false },
          { id: "fc4", subject: "Statistics", q: "What does Bayes' Theorem calculate?", a: "P(A|B) = [P(B|A) · P(A)] / P(B).", mastered: false }
        ],
        grades: [
          { id: "gr1", subject: "Math", color: "#e11d62", workSoFar: 80, examWeight: 40, target: 85 },
          { id: "gr2", subject: "Logic", color: "#6366f1", workSoFar: 82, examWeight: 35, target: 85 },
          { id: "gr3", subject: "Statistics", color: "#10b981", workSoFar: 78, examWeight: 40, target: 80 }
        ]
      },

      /* Journaling */
      journal: {
        selectedDate: 29,
        mood: "Happy",
        grateful: [
          "Starting fresh with a calm and organized routine.",
          "Taking a moment to appreciate small daily wins."
        ],
        entries: {
          29: "Welcome to your journal! Write down a highlight from today, what you learned, or one thing you're grateful for."
        }
      },

      /* Financial Records */
      finance: {
        tab: "overview",
        banks: [
          { name: "MAIN ACCOUNT", balance: 1500000, pct: 60, color: "#1d4ed8" },
          { name: "SAVINGS", balance: 1000000, pct: 40, color: "#0d9488" }
        ],
        transactions: [
          { id: "tx1", title: "Monthly Allowance / Income", category: "Income", type: "income", amount: 2500000, date: "Day 1", color: "#10b981" },
          { id: "tx2", title: "Food & Drink", category: "Food & Drink", type: "expense", amount: 150000, date: "Today", color: "#e11d62" },
          { id: "tx3", title: "Transportation", category: "Transportation", type: "expense", amount: 75000, date: "Today", color: "#6366f1" }
        ]
      },

      /* Habits */
      habits: [
        { id: "h1", name: "Drink 8 glasses of water", streak: 1, days: [0, 0, 0, 0, 0, 0, 1] },
        { id: "h2", name: "Exercise for 30 minutes", streak: 0, days: [0, 0, 0, 0, 0, 0, 0] },
        { id: "h3", name: "Get 7–8 hours of sleep", streak: 1, days: [0, 0, 0, 0, 0, 0, 1] },
        { id: "h4", name: "Read for 20 minutes", streak: 0, days: [0, 0, 0, 0, 0, 0, 0] },
        { id: "h5", name: "Write daily journal", streak: 0, days: [0, 0, 0, 0, 0, 0, 0] }
      ],

      /* Notes */
      notes: [
        {
          id: "n1",
          title: "Welcome to Notesy",
          tag: "Personal",
          updated: "Just now",
          body: "Use this space for class notes, daily reflections, reading summaries, or quick checklists.",
          checklist: [
            { text: "Customize your daily schedule", done: false },
            { text: "Add your own flashcards or import a PDF/image", done: false },
            { text: "Sign in on Account to sync across devices", done: false }
          ]
        },
        {
          id: "n2",
          title: "Weekly Study Notes",
          tag: "Study",
          updated: "Today",
          body: "Summarize key concepts from lectures and list practice questions to review before exams.",
          checklist: [
            { text: "Review key definitions", done: false },
            { text: "Complete practice exercises", done: false }
          ]
        }
      ],

      /* Ask Notesy Assistant Messages */
      assistantMessages: [
        {
          from: "ai",
          text: "Hi there! I can help you auto-plan your day, add tasks, log water, switch mood check-in modes, or jump to any Notesy workspace.",
          time: "Now"
        }
      ],

      /* ================= LIFE OS PLANNER DEFAULTS ================= */
      accentPalette: "cherry",
      lightPoints: 100,

      /* Spiral Agenda & To-Do Notebook */
      notebook: {
        hours: [
          { h: 6, text: "", cat: "" },
          { h: 7, text: "Morning routine & stretch", cat: "sport" },
          { h: 8, text: "Breakfast & daily planning", cat: "other" },
          { h: 9, text: "Main focus block", cat: "work" },
          { h: 10, text: "Study / deep work", cat: "study" },
          { h: 11, text: "", cat: "" },
          { h: 12, text: "Lunch & break", cat: "friends" },
          { h: 13, text: "", cat: "" },
          { h: 14, text: "Afternoon tasks & projects", cat: "work" },
          { h: 15, text: "", cat: "" },
          { h: 16, text: "Wrap up & quick review", cat: "study" },
          { h: 17, text: "Rest / decompress", cat: "other" },
          { h: 18, text: "Dinner", cat: "other" },
          { h: 19, text: "Light exercise or hobby", cat: "sport" },
          { h: 20, text: "Reading / journaling", cat: "metime" },
          { h: 21, text: "Wind down before sleep", cat: "metime" }
        ],
        yesterdayHours: [
          { h: 7, text: "Morning walk", cat: "sport" },
          { h: 9, text: "Deep focus session", cat: "work" },
          { h: 13, text: "Lunch break", cat: "friends" },
          { h: 15, text: "Study review", cat: "study" },
          { h: 20, text: "Evening reading", cat: "metime" }
        ],
        top3: [
          { id: "nt1", text: "Complete today's #1 priority", done: false },
          { id: "nt2", text: "Log daily habits & expenses", done: false },
          { id: "nt3", text: "Dedicate 45 minutes to learning", done: false }
        ],
        extraTodos: [
          { id: "ne1", text: "Prepare tomorrow's checklist", done: false }
        ]
      },

      /* Week / Month / Year Calendar Events */
      calendar2027: {
        selectedYear: today.year,
        selectedMonth: today.monthIdx,
        selectedDay: today.dayNum,
        events: {
          [today.iso]: ["Set daily priorities & check habits"]
        }
      },

      /* 8 Physical Life Folders for Vision Board */
      visionFolders: [
        { id: "vf1", num: "01", name: "career", color: "#B52248", notes: ["Build meaningful skills & portfolio"] },
        { id: "vf2", num: "02", name: "money", color: "#5E1D44", notes: ["Save consistently every month"] },
        { id: "vf3", num: "03", name: "travel", color: "#A18E86", notes: ["Plan a refreshing weekend getaway"] },
        { id: "vf4", num: "04", name: "health", color: "#DF9FB2", notes: ["Sleep 7–8 hours & drink 8 glasses of water"] },
        { id: "vf5", num: "05", name: "home", color: "#C5B4AE", notes: ["Keep room & desk tidy"] },
        { id: "vf6", num: "06", name: "me", color: "#7B5B61", notes: ["Protect energy & enjoy quiet moments"] },
        { id: "vf7", num: "07", name: "love", color: "#E6B5BE", notes: ["Quality time with family & friends"] },
        { id: "vf8", num: "08", name: "study", color: "#6E1E44", notes: ["Stay consistent with classes & reading"] }
      ],

      /* 1. Daily Check-in & 3 Mood Modes */
      checkin: {
        mode: "good", // "good" | "bad" | "free"
        energy: 4,
        moodScore: 4,
        dayFocus: "Focus on your top priority and keep a calm, steady pace today",
        topPriorities: [
          { id: "tp1", level: "MIT", text: "Finish today's most important task", done: false },
          { id: "tp2", level: "P2", text: "Dedicated 45–60 min study or skill block", done: false },
          { id: "tp3", level: "P3", text: "Log expenses & wind down on time", done: false }
        ],
        plans: {
          good: [
            { id: "g1", time: "06.30–07.00", text: "Wake up, hydrate & morning routine", done: false },
            { id: "g2", time: "07.00–08.00", text: "Breakfast & review today's plan", done: false },
            { id: "g3", time: "09.00–12.00", text: "Morning deep work / classes", done: false },
            { id: "g4", time: "12.00–13.00", text: "Lunch & mindful break", done: false },
            { id: "g5", time: "13.00–16.30", text: "Afternoon tasks & follow-ups", done: false },
            { id: "g6", time: "17.00–18.00", text: "Decompress / light movement", done: false },
            { id: "g7", time: "18.30–19.30", text: "Dinner & rest", done: false },
            { id: "g8", time: "19.30–20.30", text: "Optional study or personal project", done: false },
            { id: "g9", time: "20.30–21.30", text: "Free time / reading / journaling", done: false },
            { id: "g10", time: "22.00", text: "Sleep on time", done: false }
          ],
          bad: [
            { id: "b1", time: "Morning", text: "Wake up gently & drink a glass of water", done: false },
            { id: "b2", time: "Morning", text: "Eat a simple breakfast", done: false },
            { id: "b3", time: "Daytime", text: "Finish only 1–2 essential tasks", done: false },
            { id: "b4", time: "Midday", text: "Take a proper lunch break", done: false },
            { id: "b5", time: "Evening", text: "Rest without guilt & disconnect early", done: false },
            { id: "b6", time: "Night", text: "Dinner & early sleep", done: false }
          ],
          free: [
            { id: "f1", time: "07.00", text: "Slow morning, hydrate & stretch", done: false },
            { id: "f2", time: "08.00–09.00", text: "Breakfast & journaling", done: false },
            { id: "f3", time: "09.00–11.30", text: "Deep work block #1 (study / skill)", done: false },
            { id: "f4", time: "12.00–13.30", text: "Lunch & rest", done: false },
            { id: "f5", time: "14.00–16.30", text: "Personal project / creative focus", done: false },
            { id: "f6", time: "17.00–19.00", text: "Exercise, shower & dinner", done: false },
            { id: "f7", time: "20.00–21.30", text: "Reading, hobby & plan tomorrow", done: false }
          ]
        },
        closingChecklist: [
          { id: "cc1", text: "Log today's expenses", done: false },
          { id: "cc2", text: "Check off completed habits & tasks", done: false },
          { id: "cc3", text: "Review tomorrow's deadlines", done: false },
          { id: "cc4", text: "Pick tomorrow's #1 priority (MIT)", done: false }
        ],
        stickers: ["✨", "🌷", "💧"],
        closeDay: {
          bestMoment: "",
          learned: "",
          tomorrowWill: "",
          closed: false
        }
      },

      /* 2. Deadlines & Task Tracker */
      deadlines: [
        { id: "dl1", title: "Complete main weekly assignment", area: "Kuliah", deadline: "2027-01-15", nextAction: "Outline key points and draft first section", priority: "P1", progress: 20, done: false },
        { id: "dl2", title: "Organize personal monthly budget", area: "Personal", deadline: "2027-01-25", nextAction: "Review spending categories & savings goal", priority: "P2", progress: 30, done: false }
      ],

      /* 3. Goals, Annual Roadmap & Vision Board */
      goals2027: {
        tab: "goals",
        themeSentence: "Building consistent habits, meaningful work, and a calm, balanced daily rhythm.",
        identity: "Focused, curious, and steady every day.",
        topOutcomes: [
          { id: "to1", text: "Complete key academic or career milestones", done: false },
          { id: "to2", text: "Build a consistent monthly savings habit", done: false },
          { id: "to3", text: "Prioritize sleep, hydration, and regular movement", done: false }
        ],
        quarters: [
          { id: "q1", label: "Q1 · Jan–Mar", focus: "Set foundations & daily routines", target: "Establish consistent weekly study & habit rhythm", done: false },
          { id: "q2", label: "Q2 · Apr–Jun", focus: "Skill growth & key projects", target: "Finish a flagship project & mid-year check-in", done: false },
          { id: "q3", label: "Q3 · Jul–Sep", focus: "Deepen expertise & experience", target: "Take on new challenges & track measurable progress", done: false },
          { id: "q4", label: "Q4 · Okt–Des", focus: "Wrap up, reflect & plan ahead", target: "Annual review & set next year's top 3 priorities", done: false }
        ],
        activeGoals: [
          { id: "ag1", title: "Learn a New Core Skill", category: "Skills", due: "Jun 2027", progress: 20, why: "Grow confidence and open new opportunities", milestones: ["Pick learning plan", "Practice 3x/week", "Build mini project", "Review progress"] },
          { id: "ag2", title: "Consistent Savings Goal", category: "Finance", due: "Des 2027", progress: 15, why: "Build financial peace of mind", milestones: ["Set monthly target", "Track expenses", "Reach 50% goal", "Hit annual target"] }
        ],
        weeklyRhythm: [
          { id: "wr1", name: "Core Study / Skill", target: "4 sessions · 4 hrs", done: 1, goal: 4 },
          { id: "wr2", name: "Personal Project", target: "2 sessions · 2 hrs", done: 0, goal: 2 },
          { id: "wr3", name: "Exercise / Movement", target: "3 sessions · 90 mins", done: 1, goal: 3 },
          { id: "wr4", name: "Weekly Review", target: "1 session · 30 mins", done: 0, goal: 1 }
        ],
        roadmap: [
          { id: "rm1", month: "Januari", focus: "Set yearly intentions, routines & baseline goals", output: "Clear Q1 priorities & weekly schedule", done: false },
          { id: "rm2", month: "Februari", focus: "Build momentum on core skills & projects", output: "First project milestone completed", done: false },
          { id: "rm3", month: "Maret", focus: "Q1 review & refine habits", output: "Q1 reflection & adjusted plan", done: false },
          { id: "rm4", month: "April", focus: "Start Q2 sprint & new challenges", output: "Key Q2 deliverable in progress", done: false },
          { id: "rm5", month: "Mei", focus: "Close skill gaps & stay consistent", output: "Visible improvement in main focus area", done: false },
          { id: "rm6", month: "Juni", focus: "Mid-year review & recharge", output: "Mid-year review & Q3 roadmap", done: false },
          { id: "rm7", month: "Juli", focus: "Fresh Q3 projects & habits", output: "Consistent mid-year rhythm", done: false },
          { id: "rm8", month: "Agustus", focus: "Deepen one key focus area", output: "Completed study or work milestone", done: false },
          { id: "rm9", month: "September", focus: "Test, share & get feedback", output: "Reviewed project or portfolio piece", done: false },
          { id: "rm10", month: "Oktober", focus: "Q4 focus & finish strong", output: "Updated resume / portfolio / notes", done: false },
          { id: "rm11", month: "November", focus: "Wrap up key exams or deliverables", output: "Major yearly goals completed", done: false },
          { id: "rm12", month: "Desember", focus: "Annual reflection & rest", output: "Year-in-review & next year's top 3 goals", done: false }
        ],
        visionBoard: [
          { id: "vb1", title: "Career Growth", caption: "Work on meaningful projects you're proud of", folder: "Career", emoji: "🚀", gradient: "linear-gradient(135deg, #F7C5CD 0%, #D96B82 100%)" },
          { id: "vb2", title: "Calm & Healthy Mind", caption: "Good sleep, hydration & daily movement", folder: "Health", emoji: "🌷", gradient: "linear-gradient(135deg, #FCE4DF 0%, #E8A49B 100%)" },
          { id: "vb3", title: "Financial Peace", caption: "Mindful budget & steady monthly savings", folder: "Money", emoji: "✨", gradient: "linear-gradient(135deg, #F5E9D0 0%, #D7B88E 100%)" },
          { id: "vb4", title: "Keep Learning", caption: "Read more books & master new skills", folder: "Academic", emoji: "📚", gradient: "linear-gradient(135deg, #E8EBF4 0%, #9FAAC8 100%)" },
          { id: "vb5", title: "Dream Getaway", caption: "Explore a new place and recharge", folder: "Travel", emoji: "✈️", gradient: "linear-gradient(135deg, #F2D3DA 0%, #B55D77 100%)" },
          { id: "vb6", title: "Warm Circle", caption: "Quality time with family & loved ones", folder: "Personal", emoji: "🍓", gradient: "linear-gradient(135deg, #FDE9EC 0%, #E47D8E 100%)" }
        ]
      },

      /* 4. Academic & Career Hub (Generic Starter Template) */
      career: {
        tab: "semester",
        learningView: "list",
        semesterCourses: [
          { id: "sc_1", name: "Core Course 1", sks: 3, status: "Aktif", studyBlock: "Mon · 60m" },
          { id: "sc_2", name: "Core Course 2", sks: 3, status: "Aktif", studyBlock: "Wed · 60m" },
          { id: "sc_3", name: "Lab / Practicum", sks: 2, status: "Praktikum", studyBlock: "Thu · 60m" },
          { id: "sc_4", name: "Elective / Seminar", sks: 2, status: "Aktif", studyBlock: "Fri · 60m" }
        ],
        electives: ["Communication", "Data Literacy", "Design Thinking", "Project Management"],
        kpChecklist: [
          { id: "kp1", text: "Define project or internship goal", done: false },
          { id: "kp2", text: "Update CV / Resume & portfolio", done: false },
          { id: "kp3", text: "Track weekly progress & key learnings", done: false },
          { id: "kp4", text: "Prepare final report / presentation", done: false }
        ],
        learningLogs: [
          { id: "ll1", date: "2027-01-01", day: "Day 1", focus: "Core Skill (45m)", topic: "Set up your learning plan and first study milestone", output: "1-page summary notes", status: "Sedang dipelajari", progress: 25, notes: "Keep each daily session small and achievable", nextStep: "Practice with a mini exercise", checks: { core: true, practice: false, toefl: false, portfolio: false } }
        ],
        pmRoadmap: [
          { id: "pm1", stage: "Step 1", title: "Foundations & Core Concepts", topics: "Learn key terminology, principles, and workflows", output: "1-page study summary", done: false },
          { id: "pm2", stage: "Step 2", title: "Research & Problem Framing", topics: "Identify real problems, users, and goals", output: "Problem statement note", done: false },
          { id: "pm3", stage: "Step 3", title: "Hands-On Practice", topics: "Build small weekly exercises or prototypes", output: "Mini prototype / exercise", done: false },
          { id: "pm4", stage: "Step 4", title: "Portfolio & Presentation", topics: "Document your work with clear outcomes", output: "Shareable case study", done: false }
        ],
        projects: [
          { id: "pr1", month: "Q1", name: "My First Portfolio Project", kind: "Personal Project", problem: "Describe the problem you want to solve", role: "Creator", stack: "Your chosen tools", status: "Planned", repo: "", proof: "Link, slides, or demo screenshot" }
        ]
      },

      /* 5. Wishlist, Monthly Budget, Savings Jars & Bills */
      wishlistBudget: {
        tab: "wishlist",
        wishlist: [
          { id: "wl1", name: "Desk Lamp / Workspace Upgrade", category: "Barang", price: 200000, saved: 50000, priority: "Med", thisMonth: true, bought: false, note: "Make study desk cozy" },
          { id: "wl2", name: "Favorite Book / Course", category: "Skill", price: 150000, saved: 50000, priority: "High", thisMonth: false, bought: false, note: "Personal growth" }
        ],
        budgetAllocations: [
          { id: "ba1", name: "Food & Dining", planned: 800000, actual: 150000, note: "Daily meals & drinks" },
          { id: "ba2", name: "Transportation", planned: 250000, actual: 75000, note: "Commute & errands" },
          { id: "ba3", name: "Study / Supplies", planned: 150000, actual: 0, note: "Books, stationery, tools" },
          { id: "ba4", name: "Personal & Treats", planned: 200000, actual: 0, note: "Self-reward & fun" },
          { id: "ba5", name: "Savings", planned: 500000, actual: 250000, note: "Set aside first" },
          { id: "ba6", name: "Emergency Buffer", planned: 100000, actual: 0, note: "Unexpected costs" }
        ],
        savingsJars: [
          { id: "sj1", name: "Emergency Fund", emoji: "🌷", saved: 500000, goal: 3000000, status: "In progress" },
          { id: "sj2", name: "Wishlist & Gear", emoji: "✨", saved: 150000, goal: 1000000, status: "In progress" },
          { id: "sj3", name: "Travel & Experiences", emoji: "✈️", saved: 200000, goal: 1500000, status: "In progress" }
        ],
        noSpendDays: [2, 6, 10],
        bills: [
          { id: "bl1", name: "Internet / Mobile Data", amount: 75000, dueDay: 5, paid: false },
          { id: "bl2", name: "Music / App Subscription", amount: 30000, dueDay: 15, paid: false }
        ]
      },

      /* 6. Weekly/Monthly/Quarterly/Yearly Review & Letters to Future Self */
      reviews: {
        tab: "review",
        period: "weekly",
        scorecard: [
          { id: "sc1", area: "Study / Work", score: 4, note: "Add your weekly reflection here" },
          { id: "sc2", area: "Career / Skills", score: 3, note: "Track small learning steps" },
          { id: "sc3", area: "Finance", score: 4, note: "Stay mindful of your budget" },
          { id: "sc4", area: "Health & Energy", score: 4, note: "Sleep, water & movement" },
          { id: "sc5", area: "Relationships", score: 4, note: "Stay connected with loved ones" },
          { id: "sc6", area: "Daily Consistency", score: 4, note: "Small steps add up" }
        ],
        monthly: {
          bestMoment: "",
          proudOf: "",
          learned: "",
          differently: "",
          oneWord: "Steady"
        },
        weeklyNotes: {
          wins: "",
          blockers: "",
          nextFocus: ""
        },
        quarterlyNotes: {
          highlight: "",
          adjustment: ""
        },
        yearlyNotes: {
          topAchievements: "",
          verifiedSkills: "",
          carryover2028: ""
        },
        systemRecords: [],
        letters: [
          {
            id: "lt1",
            recipient: "Dear future me",
            title: "A Note for My Future Self",
            body: "Thank you for showing up even on low-energy days. Celebrate how far you've come, stay kind to yourself, and keep building a life you love.",
            unlockDate: "2027-12-31",
            createdAt: "2027-01-01",
            color: "#8B1529",
            opened: false
          }
        ]
      },

      /* 7. Lifestyle Spaces: Self-Care, Yoga, Body, Travel, Books, Home & Focus Garden */
      lifestyle: {
        tab: "selfcare",
        selfCarePulled: "Take 3 slow deep breaths, drink a glass of water, and step away from your screen for 10 minutes.",
        selfCareChecks: [
          { id: "sc_c1", text: "Morning skincare & sunscreen", done: false },
          { id: "sc_c2", text: "5-minute neck & shoulder stretch", done: false },
          { id: "sc_c3", text: "Screen-free 30 mins before sleep", done: false },
          { id: "sc_c4", text: "Evening gratitude note", done: false }
        ],
        yogaPoseIdx: 0,
        mealBalance: { veggies: 1, protein: 1, carbs: 1, fruit: 1 },
        athlete: { raceName: "5K Fun Run Goal", weeklyKm: 3.0, weeklyGoalKm: 12, targetMin: 35 },
        trips: [
          {
            id: "tr1",
            from: "HOME",
            to: "DEST",
            city: "Weekend Getaway",
            dates: "Plan your next trip",
            daysLeft: 30,
            budget: 1500000,
            days: [
              { label: "Day 1", items: ["09:00 Arrive & check-in", "13:00 Explore local food & cafes", "17:00 Sunset walk"] },
              { label: "Day 2", items: ["09:00 Visit museum or park", "14:00 Relax & journal", "18:00 Return home"] }
            ],
            bookings: [
              { title: "Transport Ticket", code: "TBD", date: "Day 1" },
              { title: "Stay / Hotel", code: "TBD", date: "Day 1–2" }
            ],
            packing: [
              { text: "ID & essentials", done: false },
              { text: "Charger & powerbank", done: false },
              { text: "Toiletries & skincare", done: false },
              { text: "Comfortable outfits", done: false }
            ]
          }
        ],
        books: [
          { id: "bk1", title: "Atomic Habits", author: "James Clear", status: "reading", page: 40, totalPages: 320, rating: 5, quote: "You do not rise to the level of your goals. You fall to the level of your systems." },
          { id: "bk2", title: "Add your next favorite book", author: "Author", status: "want", page: 0, totalPages: 250, rating: 0, quote: "" }
        ],
        homeRooms: [
          { id: "hm1", name: "Bedroom", emoji: "🛏️", clean: true, lastCleaned: "Today" },
          { id: "hm2", name: "Study Desk", emoji: "💻", clean: true, lastCleaned: "Today" },
          { id: "hm3", name: "Laundry & Closet", emoji: "🧺", clean: false, lastCleaned: "3 days ago" },
          { id: "hm4", name: "Kitchen", emoji: "🍵", clean: true, lastCleaned: "Yesterday" }
        ],
        mealPlan: [
          { day: "Monday", meal: "Oats & fruit · Rice bowl · Warm soup" },
          { day: "Tuesday", meal: "Toast & eggs · Balanced lunch · Salad" },
          { day: "Wednesday", meal: "Yogurt & granola · Stir-fry veggies · Tea" }
        ],
        grocery: [
          { id: "grc1", text: "Eggs, tofu or chicken", done: false },
          { id: "grc2", text: "Fresh green vegetables", done: false },
          { id: "grc3", text: "Fruits (banana / apple)", done: false },
          { id: "grc4", text: "Oats, milk & tea", done: false }
        ],
        gardenWeeks: 1
      }
    };
  }

  function deepMergeDefaults(defaults, saved) {
    if (!saved || typeof saved !== "object") return defaults;
    const out = Object.assign({}, defaults, saved);
    out.user = Object.assign({}, defaults.user, saved.user || {});
    out.preferences = Object.assign({}, defaults.preferences, saved.preferences || {});
    out.water = Object.assign({}, defaults.water, saved.water || {});
    out.nutrition = Object.assign({}, defaults.nutrition, saved.nutrition || {});
    if (!Array.isArray(out.nutrition.meals) || !out.nutrition.meals.length) out.nutrition.meals = defaults.nutrition.meals;
    if (!Array.isArray(out.nutrition.targets) || !out.nutrition.targets.length) out.nutrition.targets = defaults.nutrition.targets;
    out.notifications = Object.assign({}, defaults.notifications, saved.notifications || {});
    if (!Array.isArray(out.notifications.customReminders)) out.notifications.customReminders = [];
    if (!Array.isArray(out.notifications.log)) out.notifications.log = [];
    if (!out.notifications.notifiedKeys || typeof out.notifications.notifiedKeys !== "object") out.notifications.notifiedKeys = {};
    out.sleep = Object.assign({}, defaults.sleep, saved.sleep || {});
    out.workout = Object.assign({}, defaults.workout, saved.workout || {});
    out.pomodoro = Object.assign({}, defaults.pomodoro, saved.pomodoro || {});
    out.study = Object.assign({}, defaults.study, saved.study || {});
    out.journal = Object.assign({}, defaults.journal, saved.journal || {});
    out.finance = Object.assign({}, defaults.finance, saved.finance || {});
    out.checkin = Object.assign({}, defaults.checkin, saved.checkin || {});
    out.checkin.plans = Object.assign({}, defaults.checkin.plans, (saved.checkin && saved.checkin.plans) || {});
    out.checkin.closeDay = Object.assign({}, defaults.checkin.closeDay, (saved.checkin && saved.checkin.closeDay) || {});
    if (!out.checkin.dailyLogs || typeof out.checkin.dailyLogs !== "object") out.checkin.dailyLogs = {};
    ensureCheckinTemplates(out.checkin);
    const todayIsoNow = getTodayISO();
    const hasLegacyProgress = Object.keys(out.checkin.dailyLogs).length === 0 && (
      ["good", "bad", "free"].some(m => (out.checkin.plans[m] || []).some(x => x.done)) ||
      (out.checkin.closeDay && (out.checkin.closeDay.closed || out.checkin.closeDay.bestMoment || out.checkin.closeDay.learned))
    );
    if (hasLegacyProgress) {
      out.checkin.dailyLogs[todayIsoNow] = {
        mode: out.checkin.mode || "good",
        energy: out.checkin.energy ?? 4,
        moodScore: out.checkin.moodScore ?? 4,
        dayFocus: out.checkin.dayFocus || "",
        plans: JSON.parse(JSON.stringify(out.checkin.plans)),
        topPriorities: JSON.parse(JSON.stringify(out.checkin.topPriorities || [])),
        closingChecklist: JSON.parse(JSON.stringify(out.checkin.closingChecklist || [])),
        stickers: Array.isArray(out.checkin.stickers) ? [...out.checkin.stickers] : [],
        closeDay: Object.assign({ bestMoment: "", learned: "", tomorrowWill: "", closed: false }, out.checkin.closeDay || {})
      };
    }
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

  function ensureCheckinTemplates(ci) {
    if (!ci.templates || !ci.templates.plans) {
      ci.templates = {
        plans: cloneUncheckedPlans(ci.plans),
        topPriorities: cloneUncheckedList(ci.topPriorities),
        closingChecklist: cloneUncheckedList(ci.closingChecklist)
      };
    }
    if (!ci.dailyLogs || typeof ci.dailyLogs !== "object") {
      ci.dailyLogs = {};
    }
    return ci.templates;
  }

  function makeFreshCheckinDay(ci) {
    const tpl = ensureCheckinTemplates(ci);
    return {
      mode: ci.mode || "good",
      energy: 4,
      moodScore: 4,
      dayFocus: "",
      plans: cloneUncheckedPlans(tpl.plans),
      topPriorities: cloneUncheckedList(tpl.topPriorities),
      closingChecklist: cloneUncheckedList(tpl.closingChecklist),
      stickers: [],
      closeDay: { bestMoment: "", learned: "", tomorrowWill: "", closed: false }
    };
  }

  function getCheckinDayView(dateKey, targetState = state) {
    const ci = targetState.checkin;
    const key = dateKey || ci.selectedDateKey || getTodayISO();
    ensureCheckinTemplates(ci);
    if (ci.dailyLogs[key]) return ci.dailyLogs[key];
    return makeFreshCheckinDay(ci);
  }

  function ensureCheckinDay(ci, dateKey) {
    const key = dateKey || ci.selectedDateKey || getTodayISO();
    ensureCheckinTemplates(ci);
    if (!ci.dailyLogs[key]) {
      ci.dailyLogs[key] = makeFreshCheckinDay(ci);
    }
    return ci.dailyLogs[key];
  }

  function getCheckinDayStats(dateKey, targetState = state) {
    const ci = targetState.checkin;
    const log = ci && ci.dailyLogs && ci.dailyLogs[dateKey];
    if (!log) return { hasData: false, done: 0, total: 0, pct: 0, closed: false, mode: "good" };
    const mode = log.mode || "good";
    const list = (log.plans && log.plans[mode]) || [];
    const done = list.filter(x => x.done).length;
    const total = list.length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    const closed = Boolean(log.closeDay && log.closeDay.closed);
    const hasActivity = done > 0 || closed || Boolean(log.dayFocus) || (log.stickers && log.stickers.length > 0) ||
      (log.topPriorities || []).some(t => t.done) || (log.closingChecklist || []).some(c => c.done);
    return { hasData: hasActivity, done, total, pct, closed, mode };
  }

  function syncToToday(target, force = false) {
    if (!target) return false;
    const t = getTodayInfo();
    const dayRolledOver = target.lastActiveDate !== t.iso;
    let changed = false;
    if (force || dayRolledOver || !/^\d{4}-\d{2}-\d{2}$/.test(target.selectedScheduleDay || "")) {
      target.selectedScheduleDay = t.iso;
      changed = true;
    }
    if (force || dayRolledOver || !target.checkin.selectedDateKey) {
      target.checkin.selectedDateKey = t.iso;
      target.checkin.viewYear = t.year;
      target.checkin.viewMonth = t.monthIdx;
      changed = true;
    }
    if (force || dayRolledOver || !target.journal.selectedDateKey) {
      target.journal.selectedDateKey = t.iso;
      target.journal.selectedDate = t.dayNum;
      target.journal.viewYear = t.year;
      target.journal.viewMonth = t.monthIdx;
      changed = true;
    }
    if (target.workout) {
      if (!target.workout.stepsLog || typeof target.workout.stepsLog !== "object") target.workout.stepsLog = {};
      if (target.workout.stepsDate && target.workout.stepsDate !== t.iso) {
        target.workout.stepsLog[target.workout.stepsDate] = Number(target.workout.steps || 0);
        target.workout.steps = Number(target.workout.stepsLog[t.iso] || 0);
        target.workout.stepsDate = t.iso;
        changed = true;
      } else if (!target.workout.stepsDate) {
        target.workout.stepsDate = t.iso;
        changed = true;
      }
    }
    if (force || dayRolledOver) {
      target.calendar2027.selectedMonth = t.monthIdx;
      target.calendar2027.selectedDay = t.dayNum;
      target.lastActiveDate = t.iso;
      changed = true;
    }
    return changed;
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const merged = deepMergeDefaults(defaultData(), parsed);
        merged.pomodoro.running = false;
        syncToToday(merged, false);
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
    const fresh = defaultData();
    ensureCheckinTemplates(fresh.checkin);
    return fresh;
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
    syncToToday(merged, false);
    state = merged;
    save({ skipCloudPush: true });
    cloudHooks.forEach(fn => { try { fn(state); } catch (_) {} });
  }

  function createFreshWorkspace({ name = "Notesy User", email = "", loggedIn = true } = {}) {
    const fresh = defaultData();
    fresh.loggedIn = loggedIn;
    fresh.mobilePreview = state.mobilePreview;
    fresh.user.name = name || "Notesy User";
    fresh.user.email = email || "";
    state = fresh;
    save({ skipCloudPush: true });
    cloudHooks.forEach(fn => { try { fn(state); } catch (_) {} });
    return state;
  }

  function reset(opts = {}) {
    state = defaultData();
    if (typeof opts.loggedIn === "boolean") state.loggedIn = opts.loggedIn;
    save({ skipCloudPush: Boolean(opts.skipCloudPush) });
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

  /* Auto-Scheduler ("Plan my day" — Smart Energy-Aware Day Planner) */
  function buildSlotOrder(start, end, style) {
    const all = [];
    for (let h = start; h <= end - 1; h++) all.push(h);
    // Keep 12:00 lunch break last as fallback unless needed
    const nonLunch = all.filter(h => h !== 12);
    const hasLunch = all.includes(12);
    if (style === "morning") {
      return hasLunch ? [...nonLunch, 12] : nonLunch;
    }
    if (style === "light") {
      // Generous spacing: every 2 hours starting mid-morning
      const spaced = [];
      for (let i = 0; i < nonLunch.length; i += 2) spaced.push(nonLunch[i]);
      for (let i = 1; i < nonLunch.length; i += 2) spaced.push(nonLunch[i]);
      return hasLunch ? [...spaced, 12] : spaced;
    }
    // "balanced": interleave morning, afternoon, evening slots so day feels sustainable
    const morning = nonLunch.filter(h => h < 12);
    const afternoon = nonLunch.filter(h => h >= 13 && h < 17);
    const evening = nonLunch.filter(h => h >= 17);
    const interleaved = [];
    const maxLen = Math.max(morning.length, afternoon.length, evening.length);
    for (let i = 0; i < maxLen; i++) {
      if (morning[i] !== undefined) interleaved.push(morning[i]);
      if (afternoon[i] !== undefined) interleaved.push(afternoon[i]);
      if (evening[i] !== undefined) interleaved.push(evening[i]);
    }
    return hasLunch ? [...interleaved, 12] : interleaved;
  }

  function smartPlanDay(opts = {}) {
    const day = state.selectedScheduleDay;
    const start = Math.max(6, Math.min(20, Number(opts.startHour ?? state.preferences.planStart ?? 8)));
    const end = Math.max(start + 2, Math.min(23, Number(opts.endHour ?? state.preferences.planEnd ?? 21)));
    const style = opts.style || "balanced";
    const rebalance = Boolean(opts.rebalance);
    const commit = opts.commit !== false;
    const selectedTaskIds = Array.isArray(opts.taskIds) ? new Set(opts.taskIds) : null;

    const occupied = new Set();
    state.courses.filter(c => c.day === day).forEach(c => {
      const sh = Math.floor(c.startHour || 9);
      const dur = Math.ceil(c.duration || 1);
      for (let h = sh; h < sh + dur; h++) occupied.add(h);
    });

    const pendingTasks = state.tasks.filter(t => !t.done);
    let targets;
    if (rebalance) {
      targets = selectedTaskIds
        ? pendingTasks.filter(t => selectedTaskIds.has(t.id))
        : pendingTasks.slice();
      if (style === "light" && !selectedTaskIds) targets = targets.slice(0, 3);
    } else {
      state.tasks.filter(t => t.plannedHour !== null && t.plannedHour !== undefined).forEach(t => {
        occupied.add(Math.floor(t.plannedHour));
      });
      targets = pendingTasks.filter(t => {
        const isUnplanned = t.plannedHour === null || t.plannedHour === undefined;
        if (!isUnplanned) return false;
        return selectedTaskIds ? selectedTaskIds.has(t.id) : true;
      });
    }

    // Keep already-done tasks' slots occupied when rebalancing
    if (rebalance) {
      state.tasks.filter(t => t.done && t.plannedHour !== null && t.plannedHour !== undefined).forEach(t => {
        occupied.add(Math.floor(t.plannedHour));
      });
    }

    const slotOrder = buildSlotOrder(start, end, style);
    const assignments = [];
    const placedIds = [];

    for (const task of targets) {
      const chosen = slotOrder.find(h => !occupied.has(h));
      if (chosen !== undefined) {
        occupied.add(chosen);
        assignments.push({ id: task.id, text: task.text, category: task.category, hour: chosen, timeLabel: formatHour(chosen) });
        placedIds.push(task.id);
      }
    }

    if (commit) {
      state.preferences.planStart = start;
      state.preferences.planEnd = end;
      if (rebalance) {
        pendingTasks.forEach(t => {
          const hit = assignments.find(a => a.id === t.id);
          t.plannedHour = hit ? hit.hour : null;
        });
      } else {
        assignments.forEach(a => {
          const task = state.tasks.find(t => t.id === a.id);
          if (task) task.plannedHour = a.hour;
        });
      }
      save();
    }

    return { count: assignments.length, assignments, placedIds, startHour: start, endHour: end, style };
  }

  function planMyDay() {
    const res = smartPlanDay({ style: "morning", rebalance: false, commit: true });
    return res.count;
  }

  function quickAddAndPlan(text, opts = {}) {
    const clean = String(text || "").trim();
    if (!clean) return null;
    const colors = ["#BF2B54", "#687396", "#7D2337", "#B57863", "#9B4863", "#DA6C81"];
    const task = {
      id: "t" + Date.now() + Math.floor(Math.random() * 100),
      text: clean,
      category: opts.category || "Quick",
      duration: opts.duration || 1,
      done: false,
      plannedHour: null,
      color: opts.color || colors[state.tasks.length % colors.length]
    };
    state.tasks.unshift(task);
    if (opts.autoSlot !== false) {
      const res = smartPlanDay({ style: "morning", rebalance: false, taskIds: [task.id], commit: true });
      const slot = res.assignments[0];
      return { task, hour: slot ? slot.hour : null, timeLabel: slot ? slot.timeLabel : null };
    }
    save();
    return { task, hour: null, timeLabel: null };
  }

  function getTimelineItems(dayOverride) {
    const todayIso = formatDateISO(new Date());
    const rawDay = dayOverride || state.selectedScheduleDay || todayIso;
    const isIso = /^\d{4}-\d{2}-\d{2}$/.test(rawDay);
    const items = [];
    state.courses.filter(c => {
      if (c.day === rawDay) return true;
      // Backward compatibility for legacy short day labels on today
      if (isIso && rawDay === todayIso && c.day && !/^\d{4}-\d{2}-\d{2}$/.test(c.day) && c.day === "Wed 29") return true;
      return false;
    }).forEach(c => {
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
    state.tasks.filter(t => t.plannedHour !== null && t.plannedHour !== undefined && (!t.date || !isIso || t.date === rawDay)).forEach(t => {
      items.push({
        id: t.id,
        kind: "task",
        title: t.text,
        subtitle: t.category,
        startHour: t.plannedHour,
        duration: t.duration || 1,
        timeLabel: formatHour(t.plannedHour),
        color: t.color || "#BF2B54",
        done: t.done
      });
    });
    items.sort((a, b) => a.startHour - b.startHour);
    return items;
  }

  return {
    get, update, reset, createFreshWorkspace, replaceFromCloud, onExternalSync,
    getTodayInfo, formatDateISO, defaultWeekPlan,
    getTodayISO, formatFullDateID, formatISODateID, formatTimeNow,
    normalizeJournalEntry, ensureCheckinTemplates, getCheckinDayView, ensureCheckinDay, getCheckinDayStats,
    syncToToday: (force = false) => {
      const changed = syncToToday(state, force);
      if (changed) save({ skipCloudPush: true });
      return changed;
    },
    formatIDR, formatShortIDR, formatHour,
    getHabitStats, getFinanceSummary,
    planMyDay, smartPlanDay, quickAddAndPlan, getTimelineItems
  };
})();
