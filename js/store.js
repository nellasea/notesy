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

      /* Social Chats */
      chats: [
        {
          id: "ch1", name: "Zafy", phone: "+62 1231-2244-556", online: true, unread: 2, color: "#e11d62",
          messages: [
            { from: "them", text: "Hey Nayla! Ready for our study session?", time: "9:42 AM" },
            { from: "them", text: "Which library will we visit today?", time: "9:45 AM" }
          ]
        },
        {
          id: "ch2", name: "Informatics Group", phone: "5 members", online: true, unread: 3, color: "#6366f1",
          messages: [
            { from: "them", text: "Kiky: Guys, don't forget to push the prototype link!", time: "9:40 AM" },
            { from: "me", text: "Already working on the Notesy redesign!", time: "9:44 AM" },
            { from: "them", text: "Taliya: Looks super clean, can't wait to see it!", time: "9:46 AM" }
          ]
        },
        {
          id: "ch3", name: "Taliya", phone: "+62 1021-2244-518", online: true, unread: 1, color: "#f59e0b",
          messages: [
            { from: "them", text: "Don't forget, this afternoon we have Statistics class at 3 PM!", time: "11:42 AM" }
          ]
        },
        {
          id: "ch4", name: "Noel", phone: "+62 1251-2244-590", online: false, unread: 0, color: "#0ea5e9",
          messages: [
            { from: "them", text: "What about our agenda this week?", time: "Yesterday" }
          ]
        },
        {
          id: "ch5", name: "Vany", phone: "+62 1235-7244-539", online: true, unread: 0, color: "#10b981",
          messages: [
            { from: "them", text: "I finished the Kalkulus assignment last week!", time: "Yesterday" }
          ]
        },
        {
          id: "ch6", name: "Pira", phone: "+62 1241-2244-556", online: false, unread: 0, color: "#ec4899",
          messages: [
            { from: "them", text: "Holiday together plan looks awesome!", time: "Mon" }
          ]
        }
      ],

      /* Ask Notesy Assistant Messages (Contoh 6) */
      assistantMessages: [
        {
          from: "ai",
          text: "Hi Nayla! I can auto-plan your day, reschedule classes, log water or expenses, and tell you what to focus on next.",
          time: "Now"
        }
      ]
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

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  function get() { return state; }

  function update(mutator) {
    mutator(state);
    save();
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
    get, update, reset,
    formatIDR, formatShortIDR, formatHour,
    getHabitStats, getFinanceSummary,
    planMyDay, getTimelineItems
  };
})();
