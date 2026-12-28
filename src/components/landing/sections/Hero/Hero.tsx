import { Button } from "../../primitives/Button/Button";
import { examDemo, hero } from "../../content";
import { ExamDemo } from "./ExamDemo/ExamDemo";
import { renderTeX } from "./renderTeX";
import styles from "./Hero.module.css";

// Rendered once on the server; the browser only gets HTML.
const questions = examDemo.questions.map((q) => ({
  text: renderTeX(q.text),
  options: q.options.map(renderTeX),
}));
const steps = examDemo.questions
  .filter((q) => "pick" in q || "mark" in q)
  .map((q) => ({ pick: "pick" in q ? q.pick : undefined, mark: "mark" in q ? q.mark : undefined }));

/**
 * First screen. Layout follows getnotchnook.com's hero (glow from the top,
 * two-tone headline, buttons, then the product on a big screen); the product
 * here is our exam screen on an exam-centre monitor, answering on its own.
 */
export function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.ground} aria-hidden="true" />

      <div className={styles.copy}>
        <h1 className={styles.title}>
          <span>{hero.title.lead}</span> <span className={styles.quiet}>{hero.title.quiet}</span>
        </h1>
        <p className={styles.sub}>{hero.sub}</p>

        <div className={styles.cta}>
          <Button href={hero.primary.href} variant="bigSolid">
            {hero.primary.label}
          </Button>
          <Button href={hero.secondary.href} variant="bigLine">
            {hero.secondary.label}
          </Button>
        </div>

        <p className={styles.fine}>{hero.fine.join(" · ")}</p>
      </div>

      <div className={styles.screen}>
        <ExamDemo
          copy={{
            banner: examDemo.banner,
            title: examDemo.title,
            candidate: examDemo.candidate,
            sections: examDemo.sections,
            maxMarks: examDemo.maxMarks,
            totalQuestions: examDemo.totalQuestions,
            paletteSize: examDemo.paletteSize,
            startSeconds: examDemo.startSeconds,
          }}
          questions={questions}
          steps={steps}
        />
      </div>
    </section>
  );
}
