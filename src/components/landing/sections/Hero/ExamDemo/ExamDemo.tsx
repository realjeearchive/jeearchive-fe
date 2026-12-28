"use client";

import "katex/dist/katex.min.css";
import { useEffect, useRef, useState } from "react";
import { ExamScreen, type DemoQuestion, type ExamCopy } from "./ExamScreen";
import type { DemoStep } from "./useExamFlow";
import d from "./ExamDemo.module.css";

/** Height of the browser's title bar inside the desktop screen. */
const BAR = 44;
// The desktop screen is a 1440x900 Mac display: a browser window with the
// exam below its title bar. The phone screen is the exam alone.
const DESKTOP = { width: 1440, height: 900, bar: BAR };
const PHONE = { width: 390, height: 760, bar: 0 };

interface Props {
  copy: ExamCopy;
  questions: DemoQuestion[];
  steps: DemoStep[];
}

/** A Mac browser title bar: traffic lights, back/forward, the address. */
function BrowserBar() {
  return (
    <div className={d.bar} style={{ height: BAR }}>
      <span className={d.lights}>
        <i />
        <i />
        <i />
      </span>
      <span className={d.nav}>
        <svg viewBox="0 0 24 24">
          <path d="M15 5l-7 7 7 7" />
        </svg>
        <svg viewBox="0 0 24 24">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </span>
      <span className={d.url}>
        <svg viewBox="0 0 24 24">
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
        jeearchive.com
      </span>
    </div>
  );
}

/** Draws the screen at its own size and scales it to the frame's width. */
function Scaled({ size, phone, ...rest }: Props & { size: typeof DESKTOP; phone: boolean }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const measure = () => {
      const w = frame.clientWidth;
      if (w > 0) setScale(w / size.width);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(frame);
    return () => ro.disconnect();
  }, [size.width]);

  return (
    <div
      ref={frameRef}
      className={d.frame}
      style={{ aspectRatio: `${size.width} / ${size.height}` }}
      data-ready={scale ? "" : undefined}
    >
      <div
        className={d.canvas}
        style={{ width: size.width, height: size.height, transform: scale ? `scale(${scale})` : undefined }}
      >
        {size.bar > 0 && <BrowserBar />}
        <ExamScreen
          copy={rest.copy}
          questions={rest.questions}
          steps={rest.steps}
          phone={phone}
          width={size.width}
          height={size.height - size.bar}
          rootRef={frameRef}
        />
      </div>
    </div>
  );
}

/**
 * The hero's exam screen: a copy of the real NTA test player that answers a
 * few questions on its own, in a browser on a desktop monitor (a phone below
 * 900px). Decorative, so it is inert and hidden from screen readers; a
 * sentence describes it instead.
 */
export function ExamDemo(props: Props) {
  return (
    <>
      <p className={d.srOnly}>
        A short animation of the JEE Archive exam screen, the same layout as the NTA test: an option is
        picked, Save &amp; Next is pressed, and the question palette turns green.
      </p>
      <div className={d.desktop} inert aria-hidden="true">
        <div className={d.monitor}>
          <div className={d.body}>
            <div className={d.glass}>
              <Scaled {...props} size={DESKTOP} phone={false} />
              <span className={d.glare} />
            </div>
          </div>
          <div className={d.neck} />
          <div className={d.foot} />
        </div>
      </div>
      <div className={d.phoneOnly} inert aria-hidden="true">
        <div className={d.phone}>
          <Scaled {...props} size={PHONE} phone />
        </div>
      </div>
    </>
  );
}
