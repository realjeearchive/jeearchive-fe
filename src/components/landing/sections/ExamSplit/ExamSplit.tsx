import { examDemo, examSplit } from "../../content";
import { Section } from "../../primitives/Section/Section";
import { SectionHead } from "../../primitives/SectionHead/SectionHead";
import type { FlowState, Status } from "../Hero/ExamDemo/useExamFlow";
import { renderTeX } from "../Hero/renderTeX";
import { Sheet, StillExam, type Region } from "./Closeup";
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
export function frame(f: { statuses: string; current: number; seconds: number; pick?: number }): FlowState {
  const statuses = [...f.statuses].map((c) => LETTER[c]);
  const picks: (number | null)[] = statuses.map(() => null);
  if (f.pick != null) picks[f.current] = f.pick;
  return { current: f.current, statuses, picks, seconds: f.seconds, drawer: false, pressed: null };
}

export const question = (q: { text: string; options?: readonly string[]; numeric?: string }) => ({
  text: renderTeX(q.text),
  options: (q.options ?? []).map(renderTeX),
  numeric: q.numeric,
});

export const copy = {
  banner: examDemo.banner,
  title: examDemo.title,
  candidate: examDemo.candidate,
  sections: examDemo.sections,
  maxMarks: examDemo.maxMarks,
  totalQuestions: examDemo.totalQuestions,
  paletteSize: examDemo.paletteSize,
  startSeconds: examDemo.startSeconds,
};

// Each close-up is one whole panel of a screen, in that screen's own pixels,
// cut at the panel's edges (measured in the browser) so no text is cut.
const AT: Record<"palette" | "numerical" | "clock" | "summary", Region> = {
  // The side panel from the legend down to palette row 4 (rows 4 and 5 are
  // 12px apart; the cut falls between them).
  palette: { x: 1121, y: 133, w: 319, h: 477 },
  // A 1100px-wide screen's left column, from "Question Type" to under the
  // keypad.
  numerical: { x: 0, y: 162, w: 780, h: 506 },
  // A 1100px-wide screen's left column, from the top to under the question.
  clock: { x: 0, y: 0, w: 780, h: 474 },
  // The submit page from its banner to under the two buttons.
  summary: { x: 0, y: 0, w: 1105, h: 503 },
};
const CLOCK_SCREEN = { width: 1100, height: 688 };
const NUMERICAL_SCREEN = { width: 1100, height: 860 };
// Wide enough for the table without wrapping (it needs 1057px).
const SUMMARY_PAGE = { width: 1105, height: 691 };

const { palette, numerical, clock, summary } = examSplit;

const scenes = [
  <Sheet key="palette" region={AT.palette}>
    <StillExam copy={copy} questions={[question(palette.question)]} frozen={frame(palette)} />
  </Sheet>,
  <Sheet key="numerical" region={AT.numerical}>
    <StillExam
      {...NUMERICAL_SCREEN}
      copy={{ ...copy, maxMarks: numerical.maxMarks }}
      questions={[question(numerical.question)]}
      frozen={frame(numerical)}
      view={{ section: numerical.section, firstNumber: numerical.firstNumber, counts: numerical.counts }}
    />
  </Sheet>,
  <Sheet key="clock" region={AT.clock}>
    <StillExam
      {...CLOCK_SCREEN}
      copy={copy}
      questions={[question(clock.question)]}
      frozen={frame(clock)}
      view={{ section: clock.section, firstNumber: clock.firstNumber, counts: clock.counts }}
    />
  </Sheet>,
  <Sheet key="summary" region={AT.summary}>
    <SubmitSummary
      banner={examDemo.banner}
      rows={summary.rows}
      prompt={summary.prompt}
      back={summary.back}
      submit={summary.submit}
      {...SUMMARY_PAGE}
    />
  </Sheet>,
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
