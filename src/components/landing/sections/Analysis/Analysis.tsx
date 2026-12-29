import type { CSSProperties, ReactNode } from "react";
import { FiTrendingUp } from "react-icons/fi";
import { analysis as c } from "../../content";
import { Section } from "../../primitives/Section/Section";
import { SectionHead } from "../../primitives/SectionHead/SectionHead";
import { Radar, Squares, Trend } from "./Charts";
import { FilterIcon, FormatsIcon, MinusIcon, TargetIcon } from "./Icons";
import s from "./Analysis.module.css";

function Tile({ className, children }: { className: string; children: ReactNode }) {
  return <article className={`${s.tile} ${className}`}>{children}</article>;
}

function Cap({ bold, children }: { bold?: string; children: ReactNode }) {
  return (
    <p className={s.cap}>
      {bold && <b>{bold} </b>}
      {children}
    </p>
  );
}

/**
 * Section 3, "Analysis" (sheet §3.5): Lorain's bento of stat tiles, filled
 * with the parts of our analysis page, drawn still on the server.
 */
export function Analysis() {
  return (
    <Section id="analysis" labelledBy="analysis-title" className={s.wrap}>
      <SectionHead id="analysis-title" align="center" eyebrow={c.eyebrow} title={c.title} lede={c.lede} />

      <div className={s.grid} data-rise="" style={{ "--i": 3 } as CSSProperties}>
        <Tile className={s.pct}>
          <p className={s.cardHead}>
            <span className={s.cardIcon} aria-hidden="true">
              <FiTrendingUp size={15} />
            </span>
            {c.percentile.label}
          </p>
          <p className={`${s.big} ${s.gAmber}`}>
            {c.percentile.value}
            <span> {c.percentile.unit}</span>
          </p>
          <Cap>{c.percentile.text}</Cap>
        </Tile>

        <Tile className={s.score}>
          <div className={s.top}>
            <p className={s.mid}>
              {c.score.value}
              <span>/{c.score.total}</span>
            </p>
            <ul className={s.legend}>
              {c.score.legend.map((l) => (
                <li key={l.key} data-k={l.key}>
                  {l.label}
                </li>
              ))}
            </ul>
          </div>
          <Squares subjects={c.score.subjects} />
          <Cap>{c.score.text}</Cap>
        </Tile>

        <Tile className={s.fmt}>
          <FormatsIcon />
          <Cap bold={c.formats.bold}>{c.formats.text}</Cap>
        </Tile>

        <Tile className={s.bal}>
          <Radar points={c.balance.points} />
          <Cap bold={c.balance.bold}>{c.balance.text}</Cap>
        </Tile>

        <Tile className={`${s.acc} ${s.small}`}>
          <p className={`${s.big} ${s.gGreen}`}>
            {c.accuracy.value}
            <span> {c.accuracy.unit}</span>
          </p>
          <Cap>{c.accuracy.text}</Cap>
        </Tile>

        <Tile className={s.weak}>
          <TargetIcon />
          <Cap bold={c.weak.bold}>{c.weak.text}</Cap>
        </Tile>

        <Tile className={`${s.time} ${s.small}`}>
          <p className={`${s.big} ${s.gViolet}`}>
            {c.time.value}
            <span> {c.time.unit}</span>
          </p>
          <Cap>{c.time.text}</Cap>
        </Tile>

        <Tile className={s.trend}>
          <Trend scores={c.trend.scores} />
          <div className={s.over}>
            <p className={s.big}>
              {c.trend.value}
              <span> {c.trend.unit}</span>
            </p>
            <Cap>{c.trend.text}</Cap>
          </div>
        </Tile>

        <Tile className={s.neg}>
          <MinusIcon />
          <Cap bold={c.negative.bold}>{c.negative.text}</Cap>
        </Tile>

        <Tile className={s.exam}>
          <FilterIcon />
          <Cap bold={c.exams.bold}>{c.exams.text}</Cap>
        </Tile>
      </div>

      <p className={s.fine} data-rise="" style={{ "--i": 4 } as CSSProperties}>
        {c.fine}
      </p>
    </Section>
  );
}
