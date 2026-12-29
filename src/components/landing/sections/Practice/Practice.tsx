import type { CSSProperties } from "react";
import { CircleCheck, Clock, FileText, Layers, ListFilter, MousePointerClick } from "lucide-react";
import { practice as c } from "../../content";
import { Section } from "../../primitives/Section/Section";
import { SectionHead } from "../../primitives/SectionHead/SectionHead";
import { scenes } from "./Scenes";
import { StepCards, type Step } from "./StepCards";
import s from "./Practice.module.css";

const ICONS = {
  chapters: <Layers />,
  filters: <ListFilter />,
  answer: <MousePointerClick />,
  check: <CircleCheck />,
  solution: <FileText />,
  history: <Clock />,
};

const steps: Step[] = c.steps.map((step) => ({
  ...step,
  icon: ICONS[step.id],
  scene: scenes[step.id],
}));

/**
 * Section 5, "Practice" (sheet §3.7): Lorain's expanding cards, one per
 * step of chapter-wise practice, and her day bar under them.
 */
export function Practice() {
  return (
    <Section id="practice" labelledBy="practice-title" className={s.wrap}>
      <SectionHead id="practice-title" align="center" eyebrow={c.eyebrow} title={c.title} lede={c.lede} />
      <StepCards steps={steps} />
      <p className={s.fine} data-rise="" style={{ "--i": 6 } as CSSProperties}>
        {c.fine}
      </p>
    </Section>
  );
}
