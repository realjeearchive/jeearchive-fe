import type { CSSProperties } from "react";
import { FiFileText } from "react-icons/fi";
import { startCard as c } from "../../content";
import { Button } from "../../primitives/Button/Button";
import { Section } from "../../primitives/Section/Section";
import s from "./StartCard.module.css";

// The exam's question palette, as a faint texture behind the card: its
// button shapes (the test player's StatusIcon) on a 64×56 grid, one 11×6
// block repeated (an SVG pattern), drawn at 60%.
const COLS = 11;
const ROWS = 6;

type Kind = "notVisited" | "answered" | "notAnswered" | "marked";

/** A fixed, even-looking spread of statuses (same on every render). */
function statusAt(col: number, row: number): Kind {
  const n = (col * 73 + row * 151 + col * row * 17) % 20;
  return n < 11 ? "notVisited" : n < 16 ? "answered" : n < 19 ? "notAnswered" : "marked";
}

/** The palette's pentagon (answered); upside down it is "not answered". */
const PENTAGON = "M16.8 0h14.4L48 16v24H0V16z";

function Tile({ col, row }: { col: number; row: number }) {
  const kind = statusAt(col, row);
  const x = col * 64 + 8;
  const y = row * 56 + 8;
  if (kind === "marked") return <circle className={s[kind]} cx={x + 24} cy={y + 20} r={19} />;
  if (kind === "notVisited")
    return <rect className={s[kind]} x={x + 0.75} y={y + 0.75} width={46.5} height={38.5} rx={5} />;
  return (
    <path
      className={s[kind]}
      d={PENTAGON}
      transform={kind === "notAnswered" ? `translate(${x + 48} ${y + 40}) rotate(180)` : `translate(${x} ${y})`}
    />
  );
}

function Palette() {
  const tiles = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) tiles.push(<Tile key={`${col}-${row}`} col={col} row={row} />);
  }
  return (
    <svg className={s.palette} aria-hidden="true">
      <defs>
        <pattern
          id="lpStartPalette"
          width={COLS * 64}
          height={ROWS * 56}
          patternUnits="userSpaceOnUse"
          patternTransform="scale(.6)"
        >
          {tiles}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#lpStartPalette)" />
    </svg>
  );
}

/**
 * Section 4, the Start card (sheet §3.6): Lorain's download card. Where
 * Lorain has a photo, ours has the hero's amber light over a faint question
 * palette; our logo stands in for the app icon.
 */
export function StartCard() {
  return (
    <Section id="start" labelledBy="start-title">
      <div className={s.card} data-rise="" style={{ "--i": 0 } as CSSProperties}>
        <Palette />
        <span className={s.appIcon} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo-128.webp" alt="" width={58} height={58} />
        </span>
        <h2 id="start-title" className={s.title}>
          {c.title.lead} <span className={s.quiet}>{c.title.quiet}</span>
        </h2>
        <p className={s.lede}>{c.lede}</p>
        <Button href={c.button.href} variant="light" icon={<FiFileText />} className={s.button}>
          {c.button.label}
        </Button>
        <p className={s.small}>{c.small}</p>
      </div>
    </Section>
  );
}
