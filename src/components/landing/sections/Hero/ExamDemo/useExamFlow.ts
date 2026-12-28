"use client";

import { useEffect, useMemo, useState, type RefObject } from "react";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

export type Status = "notVisited" | "notAnswered" | "answered" | "markedForReview" | "answeredAndMarked";

/** One question's turn in the demo: pick an option (or not), then save or mark. */
export interface DemoStep {
  pick?: number;
  mark?: boolean;
}

export interface FlowState {
  current: number;
  statuses: Status[];
  picks: (number | null)[];
  seconds: number;
  /** Phone layout: the palette drawer is open. */
  drawer: boolean;
  /** `data-t` key of the control being pressed right now. */
  pressed: string | null;
}

const fresh = (size: number, seconds: number): FlowState => ({
  current: 0,
  statuses: Array.from({ length: size }, (_, i) => (i === 0 ? "notAnswered" : "notVisited")),
  picks: Array(size).fill(null),
  seconds,
  drawer: false,
  pressed: null,
});

const choose = (s: FlowState, option: number): FlowState => {
  const picks = [...s.picks];
  picks[s.current] = option;
  return { ...s, picks };
};

/** The test player's own rules for Save & Next and Mark for Review & Next. */
const next = (s: FlowState, mark: boolean): FlowState => {
  const statuses = [...s.statuses];
  const answered = s.picks[s.current] != null;
  statuses[s.current] = mark
    ? answered
      ? "answeredAndMarked"
      : "markedForReview"
    : answered
      ? "answered"
      : "notAnswered";
  const to = Math.min(s.current + 1, statuses.length - 1);
  if (statuses[to] === "notVisited") statuses[to] = "notAnswered";
  return { ...s, statuses, current: to };
};

/** Where the demo ends up; shown as a still frame when motion is reduced. */
const finished = (size: number, seconds: number, steps: DemoStep[]): FlowState =>
  steps.reduce((s, step) => next(step.pick != null ? choose(s, step.pick) : s, !!step.mark), fresh(size, seconds));

const EASE = "cubic-bezier(.45,.05,.25,1)";

interface Options {
  steps: DemoStep[];
  /** A fixed frame to show instead of playing (the feature close-ups). */
  frozen?: FlowState;
  size: number;
  startSeconds: number;
  phone: boolean;
  /** The element whose visibility starts and stops the demo. */
  rootRef: RefObject<HTMLElement | null>;
  /** The exam screen at its own size (before scaling). */
  screenRef: RefObject<HTMLElement | null>;
  pointerRef: RefObject<HTMLElement | null>;
  rippleRef: RefObject<HTMLElement | null>;
}

/**
 * Plays the exam flow on the replica: the pointer moves to an option and
 * clicks it, moves to Save & Next and clicks, and the palette and counts
 * update the way the real test player does. Runs only while at least 35% of
 * the screen is visible and the tab is in front; starts over each time it
 * comes back into view. With reduced motion it shows the end state, still.
 */
export function useExamFlow({ steps, frozen, size, startSeconds, phone, rootRef, screenRef, pointerRef, rippleRef }: Options) {
  const [state, setState] = useState(() => fresh(size, startSeconds));
  const reduced = usePrefersReducedMotion();
  const still = useMemo(() => finished(size, startSeconds, steps), [size, startSeconds, steps]);

  useEffect(() => {
    const root = rootRef.current;
    const screen = screenRef.current;
    const pointer = pointerRef.current;
    const ripple = rippleRef.current;
    if (!root || !screen || !pointer || !ripple || reduced || frozen) return;

    let run: AbortController | null = null;
    let clock: ReturnType<typeof setInterval> | null = null;
    let inView = false;
    let pos = { x: 0, y: 0 };

    const sleep = (ms: number, signal: AbortSignal) =>
      new Promise<void>((resolve, reject) => {
        const t = setTimeout(resolve, ms);
        signal.addEventListener(
          "abort",
          () => {
            clearTimeout(t);
            reject(signal.reason);
          },
          { once: true }
        );
      });

    const play = (a: Animation, signal: AbortSignal) =>
      new Promise<void>((resolve, reject) => {
        a.finished.then(() => resolve(), () => resolve());
        signal.addEventListener(
          "abort",
          () => {
            a.cancel();
            reject(signal.reason);
          },
          { once: true }
        );
      });

    /** Centre of a control, in the screen's own (unscaled) pixels. */
    const point = (key: string, fx = 0.5, fy = 0.5) => {
      const el = screen.querySelector<HTMLElement>(`[data-t="${key}"]`);
      if (!el) return pos;
      const r = el.getBoundingClientRect();
      const s = screen.getBoundingClientRect();
      const k = s.width / screen.offsetWidth || 1;
      return { x: (r.left - s.left + r.width * fx) / k, y: (r.top - s.top + r.height * fy) / k };
    };

    const at = (p: { x: number; y: number }) => `translate(${p.x}px, ${p.y}px)`;

    const moveTo = async (key: string, signal: AbortSignal, fx?: number, fy?: number) => {
      const to = point(key, fx, fy);
      if (phone) {
        // A finger doesn't travel: the touch mark just lands on the control.
        pointer.style.transform = at(to);
        pos = to;
        await sleep(420, signal);
        return;
      }
      const dist = Math.hypot(to.x - pos.x, to.y - pos.y);
      const ms = Math.round(Math.min(900, Math.max(420, 300 + dist * 0.9)));
      const a = pointer.animate([{ transform: at(pos) }, { transform: at(to) }], {
        duration: ms,
        easing: EASE,
        fill: "forwards",
      });
      pos = to;
      await play(a, signal);
      pointer.style.transform = at(to);
      a.cancel();
    };

    const press = async (key: string, signal: AbortSignal) => {
      setState((s) => ({ ...s, pressed: key }));
      const inner = pointer.firstElementChild as HTMLElement | null;
      if (phone) {
        pointer.animate(
          [
            { opacity: 0, transform: `${at(pos)} scale(.6)` },
            { opacity: 1, transform: `${at(pos)} scale(1)`, offset: 0.35 },
            { opacity: 0, transform: `${at(pos)} scale(1.15)` },
          ],
          { duration: 520, easing: "ease-out" }
        );
      } else {
        inner?.animate([{ transform: "scale(1)" }, { transform: "scale(.82)" }, { transform: "scale(1)" }], {
          duration: 240,
          easing: "ease-out",
        });
      }
      ripple.animate(
        [
          { opacity: 0.5, transform: `${at(pos)} scale(.2)` },
          { opacity: 0, transform: `${at(pos)} scale(1)` },
        ],
        { duration: 480, easing: "ease-out" }
      );
      await sleep(150, signal);
      setState((s) => ({ ...s, pressed: null }));
    };

    const show = (on: boolean) => {
      if (phone) return; // the touch mark only shows while tapping
      const a = pointer.animate([{ opacity: on ? 0 : 1 }, { opacity: on ? 1 : 0 }], {
        duration: 250,
        fill: "forwards",
      });
      a.finished.then(
        () => {
          a.commitStyles();
          a.cancel();
        },
        () => {}
      );
    };

    const loop = async (signal: AbortSignal) => {
      for (;;) {
        setState((s) => ({ ...fresh(size, s.seconds) }));
        await sleep(phone ? 900 : 700, signal);

        pos = phone ? point("save") : { x: screen.offsetWidth * 0.62, y: screen.offsetHeight * 0.78 };
        pointer.style.transform = at(pos);
        show(true);
        await sleep(250, signal);

        for (const step of steps) {
          if (step.pick != null) {
            await moveTo(`opt-${step.pick}`, signal);
            await press(`opt-${step.pick}`, signal);
            setState((s) => choose(s, step.pick!));
            await sleep(420, signal);
          }
          const key = step.mark ? "mark" : "save";
          await moveTo(key, signal);
          await press(key, signal);
          setState((s) => next(s, !!step.mark));
          await sleep(650, signal);
        }

        if (phone) {
          // The palette lives in a drawer on phones: open it to show the
          // statuses the answers above produced, then close it again.
          await moveTo("open", signal);
          await press("open", signal);
          setState((s) => ({ ...s, drawer: true }));
          await sleep(3600, signal);
          await moveTo("close", signal);
          await press("close", signal);
          setState((s) => ({ ...s, drawer: false }));
          await sleep(900, signal);
        } else {
          // Rest beside the palette so the eye lands on the updated colours.
          await moveTo(`pb-${steps.length}`, signal, 1.25, 1.05);
          await sleep(3400, signal);
          show(false);
          await sleep(500, signal);
        }
      }
    };

    const start = () => {
      if (run || !inView || document.hidden) return;
      run = new AbortController();
      loop(run.signal).catch(() => {});
      clock = setInterval(() => setState((s) => ({ ...s, seconds: Math.max(0, s.seconds - 1) })), 1000);
    };

    const stop = () => {
      run?.abort();
      run = null;
      if (clock) clearInterval(clock);
      clock = null;
      pointer.getAnimations().forEach((a) => a.cancel());
      pointer.style.opacity = phone ? "" : "0";
      setState((s) => fresh(size, s.seconds));
    };

    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting;
        if (inView) start();
        else stop();
      },
      { threshold: 0.35 }
    );
    io.observe(root);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      run?.abort();
      if (clock) clearInterval(clock);
    };
  }, [steps, frozen, size, startSeconds, phone, rootRef, screenRef, pointerRef, rippleRef, reduced]);

  return frozen ?? (reduced ? still : state);
}
