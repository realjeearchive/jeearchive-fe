"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import s from "./Practice.module.css";

export interface Step {
  id: string;
  label: string;
  note: string;
  /** "r, g, b" of the card's light. */
  tint: string;
  /** The sentence under the bar while this card is open. */
  line: string;
  icon: ReactNode;
  /** The picture, drawn on the server. */
  scene: ReactNode;
}

/** Lorain's cards move on every 3–4 s (measured 29 Dec 2026). */
const EVERY = 4000;

/**
 * Lorain's expanding cards and the day bar under them. The open card takes
 * most of the row (at 860 and below the row is a column and the open card
 * unfolds downwards). In the bar each step has a segment; the playhead
 * crosses the open step's segment in 4 s, then the next card opens. It
 * waits while the row is off screen, the tab is hidden or the mouse is over
 * the cards, and stops with the round button. A card, a segment, a drag
 * along the bar or the arrow keys open a step and restart its 4 s. With
 * reduced motion it starts stopped; the button still plays it.
 */
export function StepCards({ steps }: { steps: Step[] }) {
  const [open, setOpen] = useState(0);
  // Bumped on every pick, so the playhead restarts even on the open step.
  const [run, setRun] = useState(0);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [choice, setChoice] = useState<boolean | null>(null);
  const reduced = usePrefersReducedMotion();
  const rowRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef(false);

  const playing = choice ?? !reduced;
  const running = playing && seen && !held && !hidden;
  const n = steps.length;

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    io.observe(row);
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const pick = (i: number) => {
    setOpen(((i % n) + n) % n);
    setRun((r) => r + 1);
  };

  const stepAt = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return Math.min(n - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * n)));
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const to =
      e.key === "ArrowRight" || e.key === "ArrowUp"
        ? open + 1
        : e.key === "ArrowLeft" || e.key === "ArrowDown"
          ? open - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? n - 1
              : null;
    if (to === null) return;
    e.preventDefault();
    pick(Math.min(n - 1, Math.max(0, to)));
  };

  const now = steps[open];

  return (
    <>
      <div
        ref={rowRef}
        className={s.row}
        data-rise=""
        style={{ "--i": 3 } as CSSProperties}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
        onPointerLeave={() => setHeld(false)}
      >
        {steps.map((step, i) => (
          <button
            key={step.id}
            type="button"
            className={s.card}
            aria-pressed={i === open}
            aria-label={`${step.label}: ${step.note}`}
            onClick={() => pick(i)}
            style={{ "--tint": step.tint } as CSSProperties}
          >
            <span className={s.light} aria-hidden="true" />
            <span className={s.body} aria-hidden="true">
              {step.scene}
            </span>
            <span className={s.mark} aria-hidden="true">
              {step.icon}
            </span>
            <span className={s.cap} aria-hidden="true">
              <span className={s.capIcon}>{step.icon}</span>
              <b>{step.label}</b>
              <span className={s.num}>{step.note}</span>
            </span>
          </button>
        ))}
      </div>

      <div className={s.bar} data-rise="" style={{ "--i": 4 } as CSSProperties}>
        <button
          type="button"
          className={s.play}
          aria-label={playing ? "Pause the cards" : "Play the cards"}
          onClick={() => setChoice(!playing)}
        >
          <svg viewBox="0 0 12 12" aria-hidden="true">
            {playing ? <path d="M2 1.5h3v9H2zM7 1.5h3v9H7z" /> : <path d="M3 1.2v9.6L10.6 6z" />}
          </svg>
        </button>
        <div className={s.grow}>
          <div
            className={s.strip}
            role="slider"
            tabIndex={0}
            aria-label="Step"
            aria-valuemin={1}
            aria-valuemax={n}
            aria-valuenow={open + 1}
            aria-valuetext={`${open + 1} of ${n}, ${now.label}`}
            onKeyDown={onKey}
            onPointerDown={(e) => {
              dragRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              pick(stepAt(e));
            }}
            onPointerMove={(e) => {
              if (!dragRef.current) return;
              const i = stepAt(e);
              if (i !== open) pick(i);
            }}
            onPointerUp={() => (dragRef.current = false)}
            onPointerCancel={() => (dragRef.current = false)}
          >
            {steps.map((step, i) => (
              <span
                key={step.id}
                className={s.seg}
                data-on={i === open ? "" : undefined}
                style={{ "--tint": step.tint } as CSSProperties}
                aria-hidden="true"
              >
                {step.icon}
              </span>
            ))}
            <span
              className={s.head}
              style={{ "--at": open, "--n": n, "--tint": now.tint, "--every": `${EVERY}ms` } as CSSProperties}
              aria-hidden="true"
            >
              <i
                key={`run-${run}-${open}`}
                data-paused={running ? undefined : ""}
                onAnimationEnd={() => pick(open + 1)}
              />
            </span>
          </div>
          <div className={s.ticks} aria-hidden="true">
            {steps.map((step, i) => (
              <span key={step.id} data-on={i === open ? "" : undefined}>
                {step.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <p className={s.line} data-rise="" style={{ "--i": 5 } as CSSProperties}>
        {now.line}
      </p>
    </>
  );
}
