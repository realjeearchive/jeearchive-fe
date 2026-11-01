"use client";

import React, { useEffect, useRef, useState } from "react";
import { arc } from "d3-shape";
import styles from "./EfficiencyMatrix.module.css";

export interface RoseDatum {
  name: string;
  value: number;
  color: string;
}

// A lightweight SVG re-creation of the ECharts "rose" (Nightingale) pie this
// card originally used (roseType: "area"), without shipping the ~363 KB-gzip
// ECharts bundle (PERF-002). Mirrors the original options: equal-angle slices
// whose radius encodes the value, radius 30%-70% (25%-65% for >3 slices) of
// the container's shorter half-side, centre at (50%, 45%), 4px rounded
// corners, a 2px #1a1917 border, a bottom legend, a dark tooltip, and a 6px
// grow plus an outside name label on hover.
const BORDER = "#1a1917";
const HOVER_GROW = 6;

export function RoseChart({ data }: { data: RoseDatum[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [hovered, setHovered] = useState<number | null>(null);
  const [tooltip, setTooltip] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { width, height } = size;
  const half = Math.min(width, height) / 2;
  const [innerPct, outerPct] = data.length > 3 ? [0.25, 0.65] : [0.3, 0.7];
  const r0 = half * innerPct;
  const r1 = half * outerPct;
  const cx = width / 2;
  const cy = height * 0.45;
  const max = Math.max(...data.map((d) => d.value), 0);
  const step = data.length ? (2 * Math.PI) / data.length : 0;

  const radiusFor = (value: number) => (max > 0 ? r0 + (r1 - r0) * (value / max) : r0);
  const sectorPath = arc<null>().cornerRadius(4);

  const slices = data.map((d, i) => {
    const startAngle = i * step;
    const endAngle = startAngle + step;
    const outer = radiusFor(d.value) + (hovered === i ? HOVER_GROW : 0);
    const path = sectorPath({ innerRadius: r0, outerRadius: outer, startAngle, endAngle } as never) ?? "";
    // d3 angles start at 12 o'clock and run clockwise, same as ECharts' default (startAngle 90).
    const mid = (startAngle + endAngle) / 2;
    return { d, i, path, mid, outer };
  });

  const active = hovered !== null ? slices[hovered] : null;

  return (
    <div
      ref={containerRef}
      className={styles.roseRoot}
      onMouseLeave={() => {
        setHovered(null);
        setTooltip(null);
      }}
    >
      {width > 0 && height > 0 && (
        <svg width={width} height={height} aria-hidden="true">
          <g transform={`translate(${cx},${cy})`}>
            {slices.map(({ d, i, path }) => (
              <path
                key={d.name}
                d={path}
                fill={d.color}
                stroke={BORDER}
                strokeWidth={2}
                onMouseMove={(e) => {
                  const box = containerRef.current?.getBoundingClientRect();
                  if (!box) return;
                  setHovered(i);
                  setTooltip({ x: e.clientX - box.left, y: e.clientY - box.top });
                }}
              />
            ))}
            {active && (() => {
              const sin = Math.sin(active.mid);
              const cos = -Math.cos(active.mid);
              const start = { x: sin * active.outer, y: cos * active.outer };
              const elbow = { x: sin * (active.outer + 12), y: cos * (active.outer + 12) };
              const right = sin >= 0;
              const end = { x: elbow.x + (right ? 10 : -10), y: elbow.y };
              return (
                <g pointerEvents="none">
                  <polyline
                    points={`${start.x},${start.y} ${elbow.x},${elbow.y} ${end.x},${end.y}`}
                    fill="none"
                    stroke={active.d.color}
                  />
                  <text
                    x={end.x + (right ? 4 : -4)}
                    y={end.y}
                    dominantBaseline="middle"
                    textAnchor={right ? "start" : "end"}
                    fontSize={11}
                    fontWeight="bold"
                    fill="#fff"
                  >
                    {active.d.name}
                  </text>
                </g>
              );
            })()}
          </g>
        </svg>
      )}

      <div className={styles.roseLegend} aria-hidden="true">
        {data.map((d) => (
          <span key={d.name} className={styles.roseLegendItem}>
            <span className={styles.roseLegendIcon} style={{ background: d.color }} />
            {d.name}
          </span>
        ))}
      </div>

      {active && tooltip && (
        <div
          className={styles.roseTooltip}
          style={{ left: tooltip.x + 12, top: tooltip.y + 12 }}
        >
          <strong>{active.d.name}</strong>
          <br />
          Accuracy: {active.d.value}%
        </div>
      )}
    </div>
  );
}
