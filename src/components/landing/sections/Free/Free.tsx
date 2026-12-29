import type { CSSProperties } from "react";
import { Check } from "lucide-react";
import { free as c } from "../../content";
import { Button } from "../../primitives/Button/Button";
import { Section } from "../../primitives/Section/Section";
import { SectionHead } from "../../primitives/SectionHead/SectionHead";
import { Crop, StillExam } from "../ExamSplit/Closeup";
import { copy, frame, question } from "../ExamSplit/ExamSplit";
import s from "./Free.module.css";

const rise = (i: number) => ({ "--i": i }) as CSSProperties;

/** The phone layout of the exam screen, as drawn before scaling. */
const PHONE = { w: 390, h: 760 };

/** Light card: everything that's included, at ₹0. */
function PriceCard() {
  const p = c.card;
  return (
    <article className={s.card} data-rise="" style={rise(3)}>
      <div className={s.top}>
        <span className={s.name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo-128.webp" alt="" width={40} height={40} />
          {p.name}
        </span>
        <span className={s.chip}>{p.chip}</span>
      </div>
      <p className={s.price}>
        <b>{p.price}</b>
        <span>{p.unit}</span>
      </p>
      <p className={s.note}>{p.note}</p>
      <ul className={s.feats}>
        {p.features.map((f) => (
          <li key={f}>
            <Check aria-hidden="true" />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <div className={s.cta}>
        <Button href={p.button.href} variant="primary" className={s.wide}>
          {p.button.label}
        </Button>
        <a href={p.alt.href} className={s.alt}>
          {p.alt.label}
        </a>
      </div>
    </article>
  );
}

/** Dark card: the exam screen, still, on a phone. */
function PhoneCard() {
  const p = c.phone;
  return (
    <article className={s.try} data-rise="" style={rise(4)}>
      <span className={s.glassChip}>{p.chip}</span>
      <div className={s.shot} inert aria-hidden="true">
        <div className={s.phone}>
          <div className={s.screen}>
            <Crop region={{ x: 0, y: 0, w: PHONE.w, h: PHONE.h }}>
              <StillExam
                phone
                width={PHONE.w}
                height={PHONE.h}
                copy={copy}
                questions={[question(p.question)]}
                frozen={frame(p.frame)}
              />
            </Crop>
          </div>
        </div>
      </div>
      <div className={s.body}>
        <h3>{p.title}</h3>
        <p>{p.text}</p>
        <ul className={s.tags}>
          {p.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <Button href={p.button.href} variant="light">
          {p.button.label}
        </Button>
      </div>
    </article>
  );
}

/**
 * Section 6, "Free" (sheet §3.9): Lorain's two pricing cards. A light card
 * with everything that's included, and a dark one with the exam on a phone.
 */
export function Free() {
  return (
    <Section id="free" labelledBy="free-title" className={s.wrap}>
      <SectionHead id="free-title" align="center" eyebrow={c.eyebrow} title={c.title} lede={c.lede} />
      <div className={s.grid}>
        <PriceCard />
        <PhoneCard />
      </div>
      <p className={s.fine} data-rise="" style={rise(5)}>
        {c.fine}
      </p>
    </Section>
  );
}
