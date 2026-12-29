import s from "./Analysis.module.css";

/* The bento's 64-unit tile icons, drawn for us (sheet §3.5: a 60 px icon at
   the top left of a small tile). Each one echoes the app card it stands for. */

const f = (v: number) => v.toFixed(2);

/** A ring sector from angle a0 to a1 (degrees, clockwise from 12 o'clock). */
function sector(r0: number, r1: number, a0: number, a1: number, c = 32) {
  const p = (r: number, a: number) => {
    const t = ((a - 90) * Math.PI) / 180;
    return `${f(c + Math.cos(t) * r)} ${f(c + Math.sin(t) * r)}`;
  };
  const big = a1 - a0 > 180 ? 1 : 0;
  return `M${p(r0, a0)} L${p(r1, a0)} A${r1} ${r1} 0 ${big} 1 ${p(r1, a1)} L${p(r0, a1)} A${r0} ${r0} 0 ${big} 0 ${p(r0, a0)} Z`;
}

/** Format efficiency: the app's rose chart, one petal per question type. */
export function FormatsIcon() {
  return (
    <svg className={s.ico} viewBox="0 0 64 64" aria-hidden="true">
      <g stroke="#151517" strokeWidth="2.5" strokeLinejoin="round">
        <path d={sector(5, 27, 0, 120)} fill="#3B82F6" />
        <path d={sector(5, 19, 120, 240)} fill="#10B981" />
        <path d={sector(5, 23, 240, 360)} fill="#F59E0B" />
      </g>
    </svg>
  );
}

/** Threat matrix: a target, red to orange like its critical and weak dots. */
export function TargetIcon() {
  return (
    <svg className={s.ico} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="lpAnTarget" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fb923c" />
          <stop offset="1" stopColor="#ef4444" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#lpAnTarget)" strokeWidth="5">
        <circle cx="32" cy="32" r="24" opacity=".45" />
        <circle cx="32" cy="32" r="14" opacity=".75" />
      </g>
      <circle cx="32" cy="32" r="5" fill="url(#lpAnTarget)" />
    </svg>
  );
}

/** Negative marks: two coins, the front one with a minus. */
export function MinusIcon() {
  return (
    <svg className={s.ico} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="lpAnMinus" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fca5a5" />
          <stop offset="1" stopColor="#ef4444" />
        </linearGradient>
      </defs>
      <circle cx="40" cy="38" r="19" fill="#ef4444" opacity=".3" />
      <circle cx="27" cy="28" r="19" fill="url(#lpAnMinus)" />
      <rect x="17" y="25.5" width="20" height="5" rx="2.5" fill="#fff" />
    </svg>
  );
}

/** Exam filter: a two-way switch, set to the first choice. */
export function FilterIcon() {
  return (
    <svg className={s.ico} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="lpAnFilter" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fcd34d" />
          <stop offset="1" stopColor="#ea580c" />
        </linearGradient>
      </defs>
      <rect x="3" y="16" width="58" height="32" rx="16" fill="rgba(255,255,255,0.1)" />
      <rect x="7" y="20" width="30" height="24" rx="12" fill="url(#lpAnFilter)" />
      <rect x="43" y="30" width="11" height="4" rx="2" fill="rgba(255,255,255,0.35)" />
    </svg>
  );
}
