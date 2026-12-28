// Every word, number and link on the landing page lives here, so copy changes
// never touch layout code. Numbers were checked against the live database on
// 28 Dec 2026; update them when they move.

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
    { label: "Papers", href: "#papers" },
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
