"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import s from "./ExamSplit.module.css";

interface Props {
  /** Prefix for the row ids. */
  id: string;
  items: readonly { title: string; text: string }[];
  /** One close-up per row, shown in the window while that row is open. */
  scenes: ReactNode[];
}

/**
 * The switching list, as on lorain.app: the open row's top line fills over
 * 7 s, then the next row opens (after the last, the first). A click jumps to
 * that row and the cycle carries on from there. The line waits while less
 * than 30% of the window is on screen. With reduced motion the line shows
 * full and nothing moves on its own.
 */
export function FeatureList({ id, items, scenes }: Props) {
  const [active, setActive] = useState(0);
  // Bumped on every click, so clicking restarts the line even on the open row.
  const [run, setRun] = useState(0);
  const [away, setAway] = useState(true);
  const windowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = windowRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const open = (i: number) => {
    setActive(i);
    setRun((r) => r + 1);
  };

  return (
    <>
      <ul className={s.list} data-away={away ? "" : undefined} data-rise="" style={{ "--i": 3 } as CSSProperties}>
        {items.map((item, i) => {
          const on = i === active;
          return (
            <li key={item.title} className={s.row} data-on={on ? "" : undefined}>
              <i
                key={on ? `run-${run}` : "idle"}
                className={s.progress}
                aria-hidden="true"
                onAnimationEnd={on ? () => setActive((i + 1) % items.length) : undefined}
              />
              <button
                type="button"
                className={s.rowButton}
                aria-expanded={on}
                aria-controls={`${id}-${i}`}
                onClick={() => open(i)}
              >
                {item.title}
              </button>
              <div id={`${id}-${i}`} className={s.rowBody} inert={!on}>
                <div>
                  <p>{item.text}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div
        ref={windowRef}
        className={s.window}
        data-rise=""
        style={{ "--i": 2 } as CSSProperties}
        inert
        aria-hidden="true"
      >
        {scenes.map((scene, i) => (
          <div key={i} className={s.scene} data-on={i === active ? "" : undefined}>
            {scene}
          </div>
        ))}
      </div>
    </>
  );
}
