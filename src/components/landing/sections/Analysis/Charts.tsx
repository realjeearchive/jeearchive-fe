import type { CSSProperties } from "react";
import s from "./Analysis.module.css";

/* Still copies of the app's analytics charts, drawn as plain SVG and HTML on
   the server (the app draws them with nivo in the browser). Colours and
   shapes are the app's: amber #F59E0B line and radar, #1E1D1B dots. */

type Cell = "right" | "wrong" | "left";

interface SubjectRow {
  short: string;
  name: string;
  right: number;
  wrong: number;
  left: number;
  score: number;
}

/** A subject's questions as squares: right, then wrong, then left. */
export function Squares({ subjects }: { subjects: readonly SubjectRow[] }) {
  const label = subjects
    .map((x) => `${x.name}: ${x.right} right, ${x.wrong} wrong, ${x.left} left, ${x.score} marks`)
    .join(". ");
  return (
    <div className={s.squares} role="img" aria-label={label}>
      {subjects.map((x, row) => {
        const n = x.right + x.wrong + x.left;
        const cells: Cell[] = Array.from({ length: n }, (_, i) =>
          i < x.right ? "right" : i < x.right + x.wrong ? "wrong" : "left"
        );
        return (
          <div key={x.name} className={s.sqRow}>
            <span className={s.sqName}>{x.short}</span>
            <div className={s.cells}>
              {cells.map((k, i) => (
                <i key={i} className={s.cell} data-k={k} style={{ "--d": i + row * 2 } as CSSProperties} />
              ))}
            </div>
            <span className={s.sqScore}>{x.score}</span>
          </div>
        );
      })}
    </div>
  );
}

/* Subject balance, as the app's radar: circular grid of 4 dashed levels,
   first subject on top and the rest clockwise, max 100. */
const W = 400;
const H = 340;
const CX = 200;
const CY = 178;
const R = 112;
const at = (i: number, n: number, r: number) => {
  const a = (i / n) * Math.PI * 2 - Math.PI / 2;
  return { x: CX + Math.cos(a) * r, y: CY + Math.sin(a) * r };
};
const f = (v: number) => v.toFixed(1);

export function Radar({ points }: { points: readonly { subject: string; accuracy: number }[] }) {
  const n = points.length;
  const shape = points
    .map((p, i) => {
      const { x, y } = at(i, n, (p.accuracy / 100) * R);
      return `${i ? "L" : "M"}${f(x)} ${f(y)}`;
    })
    .join(" ");
  return (
    <div
      className={s.radar}
      role="img"
      aria-label={`Accuracy by subject: ${points.map((p) => `${p.subject} ${p.accuracy}%`).join(", ")}`}
    >
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <g fill="none" stroke="rgba(255,255,255,0.12)" strokeDasharray="5 5">
          {[1, 2, 3, 4].map((l) => (
            <circle key={l} cx={CX} cy={CY} r={(R * l) / 4} />
          ))}
          {points.map((p, i) => {
            const e = at(i, n, R);
            return <line key={p.subject} x1={CX} y1={CY} x2={f(e.x)} y2={f(e.y)} />;
          })}
        </g>
        <path d={`${shape} Z`} fill="rgba(245,158,11,0.12)" stroke="#F59E0B" strokeWidth="2" strokeLinejoin="round" />
        {points.map((p, i) => {
          const { x, y } = at(i, n, (p.accuracy / 100) * R);
          return (
            <circle key={p.subject} cx={f(x)} cy={f(y)} r="3.5" fill="#1E1D1B" stroke="#F59E0B" strokeWidth="2" />
          );
        })}
        {points.map((p, i) => {
          const { x, y } = at(i, n, R + 18);
          const top = y < CY - 1;
          const side = Math.abs(x - CX) < 1 ? "middle" : x > CX ? "start" : "end";
          return (
            <text key={p.subject} x={f(x)} y={f(top ? y - 22 : y + 4)} textAnchor={side} className={s.radarLabel}>
              <tspan x={f(x)}>{p.subject}</tspan>
              <tspan x={f(x)} dy="1.25em" className={s.radarValue}>
                {p.accuracy}%
              </tspan>
            </text>
          );
        })}
      </svg>
    </div>
  );
}

/* Performance trend, as the app's line: amber, monotone-looking curve, area
   fading to nothing, faint horizontal grid. The line keeps to the upper half
   so the words at the bottom of the tile stay clear of it. */
const TW = 600;
const TH = 270;

export function Trend({ scores }: { scores: readonly number[] }) {
  const min = Math.min(...scores);
  const max = Math.max(...scores);
  const pts = scores.map((v, i) => ({
    x: 40 + (i * (TW - 80)) / (scores.length - 1),
    y: 118 - ((v - min) / (max - min || 1)) * 74,
    v,
  }));
  // Horizontal-tangent curve between points: smooth, never overshoots.
  const line = pts
    .map((p, i) => {
      if (!i) return `M${f(p.x)} ${f(p.y)}`;
      const q = pts[i - 1];
      const m = (q.x + p.x) / 2;
      return `C${f(m)} ${f(q.y)} ${f(m)} ${f(p.y)} ${f(p.x)} ${f(p.y)}`;
    })
    .join(" ");
  const first = pts[0];
  const last = pts[pts.length - 1];
  // The fill runs on to both edges and fades out there, so it has no hard ends.
  const area = `M0 ${f(first.y)} L${f(first.x)} ${f(first.y)} ${line.slice(line.indexOf("C"))} L${TW} ${f(last.y)} L${TW} ${TH} L0 ${TH} Z`;
  const pos = (p: { x: number; y: number }) =>
    ({ left: `${(p.x / TW) * 100}%`, top: `${(p.y / TH) * 100}%` }) as CSSProperties;

  return (
    <div className={s.trendArt} aria-hidden="true">
      <svg viewBox={`0 0 ${TW} ${TH}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="lpTrendArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F59E0B" stopOpacity="0.32" />
            <stop offset="1" stopColor="#F59E0B" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="lpTrendEdges" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.1" stopColor="#fff" />
            <stop offset="0.9" stopColor="#fff" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="lpTrendFade" maskContentUnits="userSpaceOnUse">
            <rect width={TW} height={TH} fill="url(#lpTrendEdges)" />
          </mask>
        </defs>
        <g stroke="rgba(255,255,255,0.05)" vectorEffect="non-scaling-stroke">
          {[44, 92, 140, 188].map((y) => (
            <line key={y} x1="0" x2={TW} y1={y} y2={y} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
        <path d={area} fill="url(#lpTrendArea)" mask="url(#lpTrendFade)" />
        <path d={line} fill="none" stroke="#F59E0B" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      </svg>
      {pts.map((p, i) => (
        <i key={i} className={s.dot} data-last={i === pts.length - 1 ? "" : undefined} style={pos(p)} />
      ))}
      <span className={s.dotLabel} style={pos(first)}>
        {first.v}
      </span>
      <span className={s.dotLabel} data-last="" style={pos(last)}>
        {last.v}
      </span>
    </div>
  );
}
