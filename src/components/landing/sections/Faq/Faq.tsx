import type { CSSProperties } from "react";
import { faq as c } from "../../content";
import { Section } from "../../primitives/Section/Section";
import { SectionHead } from "../../primitives/SectionHead/SectionHead";
import s from "./Faq.module.css";

/**
 * Section 7, "FAQ" (sheet §3.10): Lorain's question list. Native <details>
 * rows, so it opens and closes without JavaScript; the first starts open.
 */
export function Faq() {
  const lede = (
    <>
      {c.lede.text}{" "}
      <a className={s.mail} href={`mailto:${c.lede.email}`}>
        {c.lede.email}
      </a>
      .
    </>
  );
  return (
    <Section id="faq" labelledBy="faq-title" className={s.wrap}>
      <SectionHead id="faq-title" align="center" eyebrow={c.eyebrow} title={c.title} lede={lede} />
      <div className={s.list} data-rise="" style={{ "--i": 3 } as CSSProperties}>
        {c.items.map((item, i) => (
          <details key={item.q} className={s.qa} open={i === 0}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
