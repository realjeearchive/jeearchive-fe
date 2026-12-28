import { examDemo, examSplit } from "../../content";
import { Section } from "../../primitives/Section/Section";
import { SectionHead } from "../../primitives/SectionHead/SectionHead";
import type { FlowState, Status } from "../Hero/ExamDemo/useExamFlow";
import { renderTeX } from "../Hero/renderTeX";
import { Crop, StillExam, type Region } from "./Closeup";
import { FeatureList } from "./FeatureList";
import { SubmitSummary } from "./SubmitSummary";
import s from "./ExamSplit.module.css";

const LETTER: Record<string, Status> = {
  A: "answered",
  N: "notAnswered",
  V: "notVisited",
  M: "markedForReview",
  X: "answeredAndMarked",
};

/** A still frame of the exam screen from the content's letters. */
function frame(f: { statuses: string; current: number; seconds: number; pick?: number }): FlowState {
  const statuses = [...f.statuses].map((c) => LETTER[c]);
  const picks: (number | null)[] = statuses.map(() => null);
  if (f.pick != null) picks[f.current] = f.pick;
  return { current: f.current, statuses, picks, seconds: f.seconds, drawer: false, pressed: null };
}

const question = (q: { text: string; options?: readonly string[]; numeric?: string }) => ({
  text: renderTeX(q.text),
  options: (q.options ?? []).map(renderTeX),
  numeric: q.numeric,
});

const copy = {
  banner: examDemo.banner,
  title: examDemo.title,
  candidate: examDemo.candidate,
  sections: examDemo.sections,
  maxMarks: examDemo.maxMarks,
  totalQuestions: examDemo.totalQuestions,
  paletteSize: examDemo.paletteSize,
  startSeconds: examDemo.startSeconds,
};

// Where each close-up looks, in its screen's own pixels. All are 16:10, the
// window's shape, and none cuts through text at its left edge.
const AT: Record<"palette" | "numerical" | "clock" | "summary", Region> = {
  // Legend and the first four palette rows (the current question is in row 4).
  // Top just above the section tabs (118), bottom between palette rows 4
  // (ends 604) and 5 (starts 616).
  palette: { x: 643, y: 112, w: 797, h: 498 },
  // Question type down to the bottom of the keypad.
  numerical: { x: 0, y: 160, w: 832, h: 520 },
  // A 1100px-wide exam screen: its whole left column, clock at the top right.
  clock: { x: 0, y: 0, w: 780, h: 488 },
  // The submit page's left part: table, prompt and buttons.
  summary: { x: 0, y: 0, w: 800, h: 500 },
};
const CLOCK_SCREEN = { width: 1100, height: 688 };
// Wide enough for the table without wrapping (it needs 1057px).
const SUMMARY_PAGE = { width: 1105, height: 691 };

const { palette, numerical, clock, summary } = examSplit;

const scenes = [
  <Crop key="palette" region={AT.palette}>
    <StillExam copy={copy} questions={[question(palette.question)]} frozen={frame(palette)} />
  </Crop>,
  <Crop key="numerical" region={AT.numerical}>
    <StillExam
      copy={{ ...copy, maxMarks: numerical.maxMarks }}
      questions={[question(numerical.question)]}
      frozen={frame(numerical)}
      view={{ section: numerical.section, firstNumber: numerical.firstNumber, counts: numerical.counts }}
    />
  </Crop>,
  <Crop key="clock" region={AT.clock}>
    <StillExam
      {...CLOCK_SCREEN}
      copy={copy}
      questions={[question(clock.question)]}
      frozen={frame(clock)}
      view={{ section: clock.section, firstNumber: clock.firstNumber, counts: clock.counts }}
    />
  </Crop>,
  <Crop key="summary" region={AT.summary}>
    <SubmitSummary
      banner={examDemo.banner}
      rows={summary.rows}
      prompt={summary.prompt}
      back={summary.back}
      submit={summary.submit}
      {...SUMMARY_PAGE}
    />
  </Crop>,
];

/** "The exam": what the test screen does, row by row, with a close-up of each; the rows switch on their own every 7 s (sheet §3.4). */
export function ExamSplit() {
  return (
    <Section id="exam" labelledBy="exam-title" className={s.grid}>
      <SectionHead
        id="exam-title"
        className={s.head}
        eyebrow={examSplit.eyebrow}
        title={examSplit.title}
        lede={examSplit.lede}
      />
      <FeatureList id="exam-row" items={examSplit.items} scenes={scenes} />
    </Section>
  );
}
