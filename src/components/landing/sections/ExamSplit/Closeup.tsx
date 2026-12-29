"use client";

import { useEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";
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

/**
 * One panel of a screen as a floating card: the card has the region's
 * shape, as large as fits its box (CSS, from --w and --h), and the region
 * fills it exactly. Regions are cut at the panel's own edges, so no text is
 * cut through.
 */
export function Sheet({ region, children }: { region: Region; children: ReactNode }) {
  return (
    <div className={s.sheet} style={{ "--w": region.w, "--h": region.h } as CSSProperties}>
      <Crop region={region}>{children}</Crop>
    </div>
  );
}

type StillProps = Omit<ComponentProps<typeof ExamScreen>, "rootRef" | "phone" | "width" | "height"> & {
  width?: number;
  height?: number;
  /** The phone layout (draw it at 390x760). */
  phone?: boolean;
};

/** The hero's exam screen, still; by default at the hero monitor's size (1440x856). */
export function StillExam({ width = 1440, height = 856, phone = false, ...props }: StillProps) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref}>
      <ExamScreen {...props} phone={phone} width={width} height={height} rootRef={ref} />
    </div>
  );
}
