// Every word, number and link on the landing page lives here, so copy changes
// never touch layout code. Numbers were checked against the live database on
// 28 Dec 2026; update them when they move.

import { DISCORD_URL, SUPPORT_EMAIL } from "@/config/contact";

export const stats = {
  papers: 206,
  mainYears: "2013–2026",
  advancedYears: "2012–2026",
};

export const nav = {
  brand: "JEE Archive",
  links: [
    { label: "The exam", href: "#exam" },
    { label: "Analysis", href: "#analysis" },
    { label: "Practice", href: "#practice" },
    { label: "Papers", href: "/previous-year-questions" },
    { label: "FAQ", href: "#faq" },
  ],
  signIn: { label: "Sign in", href: "/login" },
  cta: { label: "Start free", href: "/signup" },
};

export const hero = {
  /** Two lines; the second is dimmed. */
  title: { lead: "Every JEE paper,", quiet: "in the real exam screen." },
  sub: `Practise ${stats.papers} JEE Main and Advanced papers in the NTA interface, then see where every mark went.`,
  primary: { label: "Start free", href: "/signup" },
  secondary: { label: "Browse papers", href: "/previous-year-questions" },
  fine: ["Free", `${stats.papers} papers`, `JEE Main ${stats.mainYears}`, `JEE Advanced ${stats.advancedYears}`],
};

/**
 * The exam screen in the hero. Text is what the real test player shows for a
 * JEE Main paper; maths is TeX, rendered to HTML on the server with KaTeX.
 * `pick` is the option the demo chooses; `mark` means the demo uses
 * "Mark for Review & Next" without answering.
 */
export const examDemo = {
  banner: "JEE MAIN 2025 22 JANUARY 1ST SHIFT UPDATED AS PER LATEST NTA PATTERN",
  title: "JEE Main 2025",
  candidate: "Candidate",
  totalQuestions: 75,
  startSeconds: 180 * 60,
  sections: [
    "Physics - Section A (MCQ)",
    "Physics - Section B (Numerical)",
    "Chemistry - Section A (MCQ)",
    "Chemistry - Section B (Numerical)",
    "Mathematics - Section A (MCQ)",
    "Mathematics - Section B (Numerical)",
  ],
  paletteSize: 20,
  maxMarks: 80,
  questions: [
    {
      text: "A wire of resistance $R$ is stretched uniformly until its length is doubled. The new resistance of the wire is:",
      options: ["$2R$", "$4R$", "$\\frac{R}{2}$", "$\\frac{R}{4}$"],
      pick: 1,
    },
    {
      text: "A body is projected with speed $u$ at an angle $\\theta$ to the horizontal. The maximum height reached by it is:",
      options: [
        "$\\frac{u^2\\sin^2\\theta}{2g}$",
        "$\\frac{u^2\\sin 2\\theta}{g}$",
        "$\\frac{u^2\\sin^2\\theta}{g}$",
        "$\\frac{u^2\\cos^2\\theta}{2g}$",
      ],
      pick: 0,
    },
    {
      text: "The dimensional formula of Planck's constant $h$ is:",
      options: ["$[ML^2T^{-1}]$", "$[MLT^{-1}]$", "$[ML^2T^{-2}]$", "$[M^0L^0T^0]$"],
      mark: true,
    },
    {
      text: "Two resistors of $4\\,\\Omega$ and $12\\,\\Omega$ are connected in parallel. Their equivalent resistance is:",
      options: ["$3\\,\\Omega$", "$16\\,\\Omega$", "$8\\,\\Omega$", "$\\frac{1}{3}\\,\\Omega$"],
      pick: 0,
    },
    {
      text: "A ball is dropped from rest from a height $h$. Ignoring air resistance, the speed with which it hits the ground is:",
      options: ["$\\sqrt{gh}$", "$\\sqrt{2gh}$", "$2gh$", "$\\frac{gh}{2}$"],
    },
  ],
} as const;

/**
 * "The exam" section (sheet §3.4): four rows on the left, a close-up of the
 * exam screen for each on the right. Statuses are written one letter per
 * palette button: A answered, N not answered, V not visited, M marked for
 * review, X answered and marked.
 */
export const examSplit = {
  eyebrow: "The exam",
  title: { lead: "Exam day,", quiet: "before exam day." },
  lede: "Every button works the way it does in the NTA's test, so the real paper feels like one more practice run.",
  items: [
    {
      title: "The question palette",
      text: "Answered, Not Answered, Not Visited, Marked for Review: the same five shapes and colours as the NTA's, changing as you move.",
    },
    {
      title: "Numerical answers on the keypad",
      text: "Section B answers go in through the on-screen keypad, the way the NTA takes them. No typing.",
    },
    {
      title: "Sections and the clock",
      text: "Switch subjects from the section tabs. The clock turns red in the last five minutes, and the paper submits itself at zero.",
    },
    {
      title: "The submit summary",
      text: "Before you submit, see what you answered, skipped and marked in every section, then confirm.",
    },
  ],
  palette: {
    statuses: "AANAMAXANAAMNVVVVVVV",
    current: 12,
    seconds: 9667,
    question: {
      text: "Two resistors of $4\\,\\Omega$ and $12\\,\\Omega$ are connected in parallel. Their equivalent resistance is:",
      options: ["$3\\,\\Omega$", "$16\\,\\Omega$", "$8\\,\\Omega$", "$\\frac{1}{3}\\,\\Omega$"],
    },
  },
  numerical: {
    section: 1,
    firstNumber: 21,
    statuses: "AANVV",
    current: 2,
    seconds: 7960,
    maxMarks: 20,
    counts: { answered: 22, notAnswered: 2, notVisited: 49, markedForReview: 1, answeredAndMarked: 1 },
    question: {
      text: "A body of mass $2\\,\\text{kg}$ moves with a speed of $3\\,\\text{m\\,s}^{-1}$. Its kinetic energy, in joules, is:",
      numeric: "9",
    },
  },
  clock: {
    section: 2,
    firstNumber: 26,
    statuses: "AAAMAAAAXAAAAAAAAANA",
    current: 15,
    pick: 2,
    seconds: 252,
    counts: { answered: 61, notAnswered: 4, notVisited: 3, markedForReview: 4, answeredAndMarked: 3 },
    question: {
      text: "Which of the following elements has the highest first ionisation enthalpy?",
      options: ["B", "C", "N", "O"],
    },
  },
  summary: {
    prompt: "Are you sure you wish to submit this test for marking?",
    back: "No! Go Back to Paper",
    submit: "Yes! Submit the Test",
    // name, questions, answered, not answered, marked, answered & marked, not visited
    rows: [
      ["Physics - Section A (MCQ)", 20, 17, 1, 1, 1, 0],
      ["Physics - Section B (Numerical)", 5, 4, 1, 0, 0, 0],
      ["Chemistry - Section A (MCQ)", 20, 16, 2, 1, 0, 1],
      ["Chemistry - Section B (Numerical)", 5, 3, 1, 1, 0, 0],
      ["Mathematics - Section A (MCQ)", 20, 14, 3, 1, 1, 1],
      ["Mathematics - Section B (Numerical)", 5, 2, 1, 0, 0, 2],
    ],
  },
} as const;

/**
 * "Analysis" bento (sheet §3.5). Every tile is a part of the analysis the app
 * shows today (score card, predicted percentile, key stats, subject balance,
 * performance trend, format efficiency, threat matrix, exam filter); time per
 * question, question-wise and leaderboards are still "Coming soon" in the app,
 * so they are left out. The numbers are one consistent sample attempt of
 * JEE Main 2025 on a test account (+4 / −1, 25 questions a subject):
 *   Physics   18 right, 3 wrong, 4 left → 69
 *   Chemistry 20 right, 2 wrong, 3 left → 78
 *   Maths     12 right, 5 wrong, 8 left → 43
 * 190 / 300, 50 of 60 attempted right (83%), +200 / −10. The percentile is
 * what the app's own predictor returned for 190 (General) on 29 Dec 2026.
 */
export const analysis = {
  eyebrow: "Analysis",
  title: { lead: "Every mark,", quiet: "accounted for." },
  lede: "Submit a paper and see your score, a predicted percentile, and exactly where you gained and lost marks.",
  percentile: {
    label: "Predicted Percentile",
    value: "99.00",
    unit: "%ile",
    text: "predicted for 190 out of 300, from the paper's difficulty and past cutoff data.",
  },
  score: {
    value: 190,
    total: 300,
    legend: [
      { key: "right", label: "Right" },
      { key: "wrong", label: "Wrong" },
      { key: "left", label: "Left" },
    ],
    subjects: [
      { short: "Phys", name: "Physics", right: 18, wrong: 3, left: 4, score: 69 },
      { short: "Chem", name: "Chemistry", right: 20, wrong: 2, left: 3, score: 78 },
      { short: "Maths", name: "Mathematics", right: 12, wrong: 5, left: 8, score: 43 },
    ],
    text: "The paper's 75 questions as 75 squares: what you got right, got wrong and left, subject by subject.",
  },
  balance: {
    bold: "Subject balance.",
    text: "Your accuracy in Physics, Chemistry and Maths, across every paper you take.",
    // Same order and scale as the app's radar (Physics on top, clockwise).
    points: [
      { subject: "Physics", accuracy: 86 },
      { subject: "Chemistry", accuracy: 91 },
      { subject: "Mathematics", accuracy: 71 },
    ],
  },
  formats: {
    bold: "By question type.",
    text: "How often you're right on single-correct, multi-correct and numerical questions.",
  },
  accuracy: { value: "83%", unit: "accuracy", text: "50 right out of the 60 you attempted, and for each subject too." },
  weak: { bold: "Weak chapters first.", text: "Chapters ranked by the marks at stake and how often you miss them." },
  time: { value: "139", unit: "sec", text: "on each question, on average, across your papers." },
  trend: {
    value: "+64",
    unit: "marks",
    text: "from your first paper to your fifth, on one line.",
    // Scores of five papers, oldest first.
    scores: [126, 148, 141, 172, 190],
  },
  negative: { bold: "−10 marks", text: "lost to wrong answers, kept apart from the +200 you earned." },
  exams: { bold: "Main and Advanced, apart.", text: "Filter by exam and by time range, or see it all together." },
  fine: "Sample numbers from a JEE Main 2025 attempt on a test account. Percentiles are estimates, not NTA results.",
} as const;

/**
 * Section 4, the Start card (sheet §3.6): Lorain's download card with our
 * logo as the app icon. The button goes to /signup, which offers Google
 * and email (the Google button there needs Google's own script, so the
 * landing page links to it rather than loading it).
 */
export const startCard = {
  title: { lead: "Start your first paper.", quiet: "It's free." },
  lede: "Sign up with Google or email and pick any paper. No card, no trial.",
  button: { label: "Start free", href: "/signup" },
  small: "Works in your browser, on a laptop or a phone. Nothing to install.",
} as const;

/**
 * Section 5, Practice (sheet §3.7): Lorain's expanding cards. Each card is
 * one step of chapter-wise practice, drawn as the app's own screen
 * (ChapterWiseQuestionsClient, ChapterDashboard, ChapterWiseInterface).
 * Tints are the app's colours: --subject-physics, --subject-chemistry,
 * --subject-maths, the brand amber, success green and the info blue of the
 * Solutions tab. The bar under the cards is Lorain's day bar: one segment per step. The
 * questions, attempts and dates in the pictures are samples written for
 * this page (answers checked); the line under the cards says so.
 */
export const practice = {
  eyebrow: "Practice",
  title: { lead: "Every past question,", quiet: "sorted by chapter." },
  lede: "95 chapters of Physics, Chemistry and Maths. Pick one, filter by exam, year or shift, answer, check and read the solution.",
  fine: "Questions and attempts in the pictures are samples. In the app, every question comes from a past JEE paper.",
  /** `line` is the sentence under the bar while that card is open. */
  steps: [
    {
      id: "chapters",
      label: "Chapters",
      note: "95 across three subjects",
      tint: "232, 193, 160",
      line: "Pick a subject, then a division, then a chapter.",
    },
    {
      id: "filters",
      label: "Filters",
      note: "Main or Advanced, year, session, shift",
      tint: "244, 117, 96",
      line: "Narrow a chapter down to one exam, one year or one shift.",
    },
    {
      id: "answer",
      label: "Answer",
      note: "Timed, marked +4 / −1",
      tint: "245, 158, 11",
      line: "A timer runs while you work on each question.",
    },
    {
      id: "check",
      label: "Check",
      note: "Right or wrong, at once",
      tint: "34, 197, 94",
      line: "Check your answer and see the marks it gets.",
    },
    {
      id: "solution",
      label: "Solution",
      note: "Read how it’s solved",
      tint: "14, 165, 233",
      line: "Your answer, the right one, then the full solution.",
    },
    {
      id: "history",
      label: "History",
      note: "Every try, in practice and in mock tests",
      tint: "241, 225, 91",
      line: "Every attempt at a question stays, from practice and from mock tests.",
    },
  ],
  /** What the six pictures show. */
  demo: {
    subject: "Physics",
    subjectColor: "#e8c1a0",
    divisions: [
      { name: "Mechanics", meta: "15 Chapters" },
      { name: "Electricity", meta: "9 Chapters" },
      { name: "Optics", meta: "2 Chapters" },
      { name: "Modern Physics", meta: "4 Chapters" },
    ],
    /** Mechanics chapters, in the app's order, from Laws of Motion on. */
    chapters: [
      "Laws of Motion",
      "Impulse and Momentum",
      "Work, Power and Energy",
      "Center of Mass",
      "Rotational Motion",
      "Gravitation",
      "Properties of Matter",
    ],
    chapter: "Rotational Motion",
    filters: [
      { name: "Year", value: "2025, 2024" },
      { name: "Session", value: "January" },
      { name: "Date", value: "" },
      { name: "Shift", value: "Shift 1" },
    ],
    list: [
      { text: "A solid sphere rolls without slipping on a level floor. What fraction of its kinetic energy is rotational?", year: 2025, type: "Single Choice", solved: true },
      { text: "A uniform rod of length L is pivoted at one end and released from rest in a horizontal position.", year: 2025, type: "Single Choice", solved: true },
      { text: "A disc rotating at 600 rpm comes to rest in 10 s with uniform retardation. How many turns does it make?", year: 2025, type: "Numerical", solved: false },
      { text: "The moment of inertia of a thin ring about a tangent in its own plane is", year: 2024, type: "Single Choice", solved: false },
      { text: "A cylinder rolls down an incline of angle θ without slipping. Its acceleration is", year: 2024, type: "Single Choice", solved: true },
      { text: "Two discs with moments of inertia I₁ and I₂ rotate about a common axis and are brought together.", year: 2024, type: "Numerical", solved: false },
      { text: "A wheel of radius R rolls on a level road. The speed of the topmost point is", year: 2024, type: "Single Choice", solved: false },
    ],
    question: {
      number: 4,
      type: "Single Correct",
      text: "A solid sphere rolls without slipping on a level floor. What fraction of its kinetic energy is rotational?",
      options: ["$\\dfrac{2}{5}$", "$\\dfrac{2}{7}$", "$\\dfrac{5}{7}$", "$\\dfrac{1}{2}$"],
      answer: 1,
    },
    solution: [
      "Rolling without slipping, so $v = \\omega R$. For a solid sphere $I = \\tfrac{2}{5}MR^2$.",
      "$K_{\\text{rot}} = \\tfrac{1}{2}I\\omega^2 = \\tfrac{1}{5}Mv^2$ and $K_{\\text{trans}} = \\tfrac{1}{2}Mv^2$.",
      "$\\dfrac{K_{\\text{rot}}}{K} = \\dfrac{1/5}{1/2 + 1/5} = \\dfrac{2}{7}$, option (B).",
    ],
    history: [
      { when: "29 Dec 2026, 9:41 pm", source: "Chapter Practice", correct: true, marks: "4", time: "1m 24s", answer: "B" },
      { when: "14 Dec 2026, 6:05 pm", source: "Mock Test", correct: false, marks: "-1", time: "2m 10s", answer: "A" },
      { when: "2 Nov 2026, 8:32 pm", source: "Chapter Practice", correct: false, marks: "-1", time: "58s", answer: "C" },
    ],
  },
} as const;

/**
 * Section 6, Free (sheet §3.9): Lorain's two pricing cards. The light card
 * lists what's included at ₹0; the dark one shows the exam on a phone. Only
 * things the app does today are listed (nothing "Coming soon").
 */
export const free = {
  eyebrow: "Free",
  title: { lead: "Every paper, every feature.", quiet: "Nothing to pay." },
  lede: "There are no plans to pick and nothing locked. Sign up and the whole archive is open to you.",
  card: {
    name: "JEE Archive",
    chip: "No card",
    price: "₹0",
    unit: "for everything",
    note: "No plans, no trial, no card.",
    features: [
      `${stats.papers} JEE Main and Advanced papers`,
      "The NTA exam screen, timer and palette",
      "Score, accuracy and time for every paper",
      "95 chapters of past questions to practise",
      "Solutions after you check or submit",
      "Bookmarks and every attempt kept",
      "In your browser, on a laptop or a phone",
    ],
    button: { label: "Start free", href: "/signup" },
    alt: { label: "Have an account? Sign in", href: "/login" },
  },
  phone: {
    chip: "On your phone",
    title: "The same exam on your phone.",
    text: "The exam screen works in your phone's browser too, so a paper goes wherever you do.",
    tags: ["No install", "Any browser", "Laptop or phone"],
    button: { label: "Browse papers", href: "/previous-year-questions" },
    // The still phone screen: question 13 of the palette, option B picked.
    question: examDemo.questions[0],
    frame: { statuses: "AANAMAXANAAMNVVVVVVV", current: 12, seconds: 7342, pick: 1 },
  },
  fine: "We never ask for a card, because there's nothing to pay for.",
} as const;

/**
 * Section 7, FAQ (sheet §3.10): native <details> rows, the first one open.
 * Answers were checked against the app on 29 Dec 2026 (test player, paper
 * list, chapter practice, analytics); keep them to what it does today.
 */
export const faq = {
  eyebrow: "FAQ",
  title: { lead: "Before you start,", quiet: "a few answers." },
  lede: { text: "Anything else? Write to", email: SUPPORT_EMAIL },
  items: [
    {
      q: "What is JEE Archive?",
      a: "A free website for practising past JEE papers. You take JEE Main and Advanced papers in an exam screen laid out like the NTA's, then see your score, accuracy and time for each one. You can also practise past questions chapter by chapter.",
    },
    {
      q: "Is it really free?",
      a: "Yes. Every paper and every feature is free, and we never ask for a card. You only need an account, with Google or email, so your attempts are saved.",
    },
    {
      q: "Which papers are there?",
      a: `${stats.papers} papers: JEE Main from ${stats.mainYears} and JEE Advanced from ${stats.advancedYears}. That's over 16,000 questions across Physics, Chemistry and Maths.`,
    },
    {
      q: "Is it the same as the real exam screen?",
      a: "It's built to look and work like the NTA's computer-based test: the same question palette and colours, Save & Next, Mark for Review, section tabs, a countdown timer and the on-screen keypad for numerical answers. JEE Advanced papers open in the same screen.",
    },
    {
      q: "Does it work on a phone?",
      a: "Yes. Open jeearchive.com in your phone's browser and the exam screen fits the smaller screen. There's nothing to install.",
    },
    {
      q: "Can I stop a paper and finish it later?",
      a: "Yes. A paper you leave halfway shows a Resume Test button in its list, so you carry on where you stopped. You can also start a paper again from the beginning.",
    },
    {
      q: "How is a paper marked?",
      a: "The way the exam marked it. Each question keeps its paper's marks and negative marks, shown above the question, and an unanswered question gets 0.",
    },
    {
      q: "When do I see the answers and solutions?",
      a: "After you submit a paper, its Solutions page shows your answer, the correct one and the solution for each question. In chapter practice, Check Answer shows them one question at a time.",
    },
    {
      q: "What does the analysis show?",
      a: "Every question of the paper as right, wrong or left, how often you're right on each question type, the time you spend per question, how your subjects compare and how your scores move from paper to paper.",
    },
  ],
} as const;

/**
 * Footer (sheet §3.11): Lorain's brand block, link columns and base row,
 * without her picture scene and badges (owner: a normal footer). Links with
 * `external` open in a new tab and get a small ↗.
 */
export const footer = {
  brand: "JEE Archive",
  tag: "JEE Main & Advanced",
  text: "Past JEE papers in the real exam screen, with the analysis to match. Free for every aspirant.",
  button: { label: "Start free", href: "/signup" },
  columns: [
    {
      title: "Product",
      links: [
        { label: "The exam", href: "#exam" },
        { label: "Analysis", href: "#analysis" },
        { label: "Practice", href: "#practice" },
        { label: "Free", href: "#free" },
        { label: "FAQ", href: "#faq" },
      ],
    },
    {
      title: "Papers",
      links: [
        { label: "Past papers", href: "/previous-year-questions" },
        { label: "Chapter practice", href: "/chapter-wise-questions" },
      ],
    },
    {
      title: "Help",
      links: [
        { label: "Sign in", href: "/login" },
        { label: "Create an account", href: "/signup" },
        { label: "About us", href: "/about-us" },
        { label: "Contact us", href: "/contact-us" },
        { label: "Discord", href: DISCORD_URL, external: true },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Terms", href: "/terms-of-service" },
        { label: "Privacy", href: "/privacy-policy" },
      ],
    },
  ],
  copyright: "JEE Archive · All rights reserved.",
  note: "Not affiliated with the NTA or the IITs.",
  top: "Back to top",
} as const;
