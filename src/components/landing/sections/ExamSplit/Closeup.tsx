"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { ExamScreen } from "../Hero/ExamDemo/ExamScreen";
import s from "./ExamSplit.module.css";

/** A part of a screen, in that screen's own pixels. */
export interface Region {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Fills its box with one region of a larger screen: the screen is drawn at
 * its own size, then moved and scaled so the region fits the box's width.
 */
export function Crop({ region, children }: { region: Region; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      if (el.clientWidth > 0) setScale(el.clientWidth / region.w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [region.w]);

  return (
    <div ref={ref} className={s.crop} data-ready={scale ? "" : undefined}>
      <div
        className={s.cropInner}
        style={{ transform: scale ? `scale(${scale}) translate(${-region.x}px, ${-region.y}px)` : undefined }}
      >
        {children}
      </div>
    </div>
  );
}

type StillProps = Omit<ComponentProps<typeof ExamScreen>, "rootRef" | "phone" | "width" | "height"> & {
  width?: number;
  height?: number;
};

/** The hero's exam screen, still; by default at the hero monitor's size (1440x856). */
export function StillExam({ width = 1440, height = 856, ...props }: StillProps) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref}>
      <ExamScreen {...props} phone={false} width={width} height={height} rootRef={ref} />
    </div>
  );
}
