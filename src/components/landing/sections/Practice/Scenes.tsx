import type { CSSProperties, ReactNode } from "react";
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Check,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Filter,
  Menu,
  Minus,
  PauseCircle,
  Play,
  Search,
  Sun,
  Tag,
  X,
} from "lucide-react";
import { TbAtom } from "react-icons/tb";
import { practice } from "../../content";
import { renderTeX } from "../Hero/renderTeX";
import s from "./Scenes.module.css";

/*
 * The six pictures in the Practice cards: the app's chapter-wise screens,
 * redrawn small. Spans only, as they sit inside the card buttons. 1em is
 * one pixel of the design (a 640 × 400 card); Practice.module.css sets it.
 */

const d = practice.demo;
const LETTERS = ["A", "B", "C", "D"];
const subject = { "--c": d.subjectColor } as CSSProperties;

// Maths rendered once, on the server.
const qText = renderTeX(d.question.text);
const qOptions = d.question.options.map(renderTeX);
const solution = d.solution.map(renderTeX);

/**
 * The pointer, for the scenes that show a click; px/py place it in the
 * narrower phone window.
 */
function Pointer({ x, y, px = x, py = y }: { x: number; y: number; px?: number; py?: number }) {
  const at = { "--x": `${x}em`, "--y": `${y}em`, "--px": `${px}em`, "--py": `${py}em` } as CSSProperties;
  return (
    <svg className={s.pointer} style={at} viewBox="0 0 16 22" aria-hidden="true">
      <path d="M1 1v17l4.4-4.1 2.9 6.6 3-1.3-2.9-6.5H15z" fill="#fff" stroke="#000" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}

function SubjectIcon() {
  return (
    <span className={s.subjIcon}>
      <TbAtom />
    </span>
  );
}

/* ——— Shared practice-screen parts (SolutionHeader, BottomBar) ——— */

type Tab = "question" | "solution" | "history";

function PracticeHead({ tab, checked, timer }: { tab: Tab; checked: boolean; timer: string }) {
  return (
    <>
      <span className={s.top}>
        <span className={s.back}>
          <ArrowLeft />
        </span>
        <span className={s.tt}>
          <b>Chapter Practice</b>
          <small>{d.chapter}</small>
        </span>
        <span className={s.panelBtn}>
          <Menu />
          <span>Question Panel</span>
        </span>
      </span>
      <span className={s.tabs} data-line={tab === "question" ? "subject" : "info"}>
        <span className={tab === "question" ? `${s.tab} ${s.tabOn}` : s.tab}>
          <TbAtom />
          <span>{d.subject}</span>
        </span>
        {checked && (
          <>
            <span className={tab === "solution" ? `${s.tab} ${s.tabOn} ${s.tabInfo}` : s.tab}>
              <FileText />
              <span>Solutions</span>
            </span>
            <span className={tab === "history" ? `${s.tab} ${s.tabOn} ${s.tabInfo}` : s.tab}>
              <Clock />
              <span>History</span>
            </span>
          </>
        )}
        <span className={s.tools}>
          <span className={s.timer}>
            <span>{timer}</span>
            <PauseCircle />
          </span>
          <i className={s.vdiv} />
          <span className={s.marks}>
            <span className={s.pos}>+4</span> / <span className={s.neg}>-1</span>
          </span>
          <span className={s.bookmark}>
            <Bookmark />
            <span>Bookmark</span>
          </span>
        </span>
      </span>
    </>
  );
}

function Bar({ main, wait }: { main: "check" | "back"; wait?: boolean }) {
  return (
    <span className={s.bar}>
      <span className={s.nav}>
        <ChevronLeft />
        <span>Previous</span>
      </span>
      <span className={wait ? `${s.mainBtn} ${s.mainWait}` : s.mainBtn}>
        {main === "check" ? <CheckCircle /> : <ArrowLeft />}
        <span>{main === "check" ? "Check Answer" : "Back to Question"}</span>
      </span>
      <span className={s.nav}>
        <span>Next</span>
        <ChevronRight />
      </span>
    </span>
  );
}

/**
 * QuestionHeader, QuestionText and OptionsList. In chapter practice the
 * options are never marked right or wrong: Check floats the marks and
 * opens the Solutions tab. "pick": option B is picked as the card opens.
 */
function Question({ state, solved = false }: { state: "pick" | "picked"; solved?: boolean }) {
  const b = d.question.answer;
  return (
    <>
      <span className={s.qh}>
        <span className={s.qNo}>Q{d.question.number}</span>
        <span className={s.qPill}>{d.question.type}</span>
        {solved && (
          <span className={s.solved}>
            Solved <CheckCircle />
          </span>
        )}
      </span>
      <span className={s.qText} dangerouslySetInnerHTML={{ __html: qText }} />
      <span className={s.opts}>
        {qOptions.map((opt, i) => (
          <span
            key={LETTERS[i]}
            className={i !== b ? s.opt : state === "pick" ? `${s.opt} ${s.optPick}` : `${s.opt} ${s.optSel}`}
          >
            <span className={s.letter}>{LETTERS[i]}</span>
            <span className={s.optText} dangerouslySetInnerHTML={{ __html: opt }} />
          </span>
        ))}
      </span>
    </>
  );
}

/* ——— 1. Chapters: ChapterWiseQuestionsClient ——— */

function Chapters() {
  return (
    <span className={s.win} style={subject}>
      <span className={s.split}>
        <span className={s.side}>
          <span className={s.subj}>
            <SubjectIcon />
            <span className={s.subjText}>
              <b>{d.subject}</b>
              <small>JEE Archive • 4 Divisions</small>
            </span>
          </span>
          <span className={s.seg}>
            <span className={s.segOn}>Physics</span>
            <span>Chemistry</span>
            <span>Math</span>
          </span>
          <span className={s.label}>Divisions</span>
          <span className={s.divs}>
            {d.divisions.map((div, i) => (
              <span key={div.name} className={i === 0 ? `${s.div} ${s.divOn}` : s.div}>
                <b>{div.name}</b>
                <small>{div.meta}</small>
              </span>
            ))}
          </span>
        </span>
        <span className={s.list}>
          <span className={s.label}>Mechanics — Chapters</span>
          {d.chapters.map((ch) => (
            <span key={ch} className={ch === d.chapter ? `${s.chRow} ${s.chRowOn}` : s.chRow}>
              <i className={s.dot} />
              <span className={s.chText}>
                <b>{ch}</b>
                <small>Practice Questions</small>
              </span>
              <ChevronRight />
            </span>
          ))}
        </span>
      </span>
      <Pointer x={420} y={226} px={250} />
    </span>
  );
}

/* ——— 2. Filters: ChapterDashboard with the filter open ——— */

const FILTER_ICONS = [Calendar, Clock, Tag, Sun];

function Filters() {
  return (
    <span className={s.win} style={subject}>
      <span className={s.split}>
        <span className={`${s.side} ${s.dCard}`}>
          <SubjectIcon />
          <span className={s.dTitle}>{d.chapter}</span>
          <span className={s.label}>Included in:</span>
          <span className={s.badges}>
            <span className={s.bMain}>
              <Check strokeWidth={3} /> JEE Main
            </span>
            <span className={s.bAdv}>
              <Check strokeWidth={3} /> JEE Advanced
            </span>
          </span>
          <span className={s.practiceBtn}>
            <Play fill="currentColor" strokeWidth={1} />
            <span>Practice Main</span>
          </span>
          <span className={s.label}>Search</span>
          <span className={s.search}>
            <Search />
            <span>Search questions...</span>
          </span>
        </span>
        <span className={s.list}>
          <span className={s.dHead}>
            <span className={s.fBtn}>
              <Filter />
              <i />
            </span>
            <span className={s.seg}>
              <span className={s.segOn}>Main</span>
              <span>Advanced</span>
            </span>
          </span>
          {d.list.map((q, i) => (
            <span key={q.text} className={q.solved ? s.qRow : `${s.qRow} ${s.qRowOpen}`}>
              <span className={s.status}>{q.solved ? <Check strokeWidth={3} /> : <i />}</span>
              <span className={s.qRowText}>
                {i + 1}. {q.text}
              </span>
              <span className={s.year}>{q.year}</span>
              <span className={s.tag}>{q.type}</span>
            </span>
          ))}
          <span className={s.pop}>
            {d.filters.map((f, i) => {
              const Icon = FILTER_ICONS[i];
              return (
                <span key={f.name} className={s.pRow}>
                  <span className={s.pName}>
                    <Icon />
                    <span>{f.name}</span>
                  </span>
                  <span className={f.value ? s.pVal : `${s.pVal} ${s.pEmpty}`}>
                    <span>{f.value || `Select ${f.name.toLowerCase()}...`}</span>
                  </span>
                  {f.value ? <X className={s.pX} /> : <Minus className={s.pX} style={{ opacity: 0 }} />}
                </span>
              );
            })}
            <span className={s.pFoot}>
              <span>Reset</span>
            </span>
          </span>
        </span>
      </span>
      <Pointer x={470} y={128} px={240} />
    </span>
  );
}

/* ——— 3–6. The practice screen ——— */

function Answer() {
  return (
    <span className={s.win} style={subject}>
      <PracticeHead tab="question" checked={false} timer="01:24" />
      <span className={s.main}>
        <Question state="pick" />
      </span>
      <Bar main="check" wait />
      <Pointer x={430} y={190} px={255} py={205} />
    </span>
  );
}

function Checked() {
  return (
    <span className={s.win} style={subject}>
      <PracticeHead tab="question" checked={false} timer="01:31" />
      <span className={s.main}>
        <Question state="picked" />
      </span>
      <Bar main="check" />
      <span className={s.score}>+4</span>
      <Pointer x={300} y={322} px={180} py={342} />
    </span>
  );
}

/** Solutions tab, scrolled to the answer and the solution. */
function Solution() {
  return (
    <span className={s.win} style={subject}>
      <PracticeHead tab="solution" checked timer="01:31" />
      <span className={s.main}>
        <span className={s.qh}>
          <span className={s.qNo}>Q{d.question.number}</span>
          <span className={s.qPill}>{d.question.type}</span>
          <span className={s.solved}>
            Solved <CheckCircle />
          </span>
        </span>
        <span className={s.ans}>
          <span className={s.ansItem}>
            <span className={s.ansLabel}>Your Answer:</span>
            <span className={s.ansVal}>
              <Check strokeWidth={3} />
              <span>Option {LETTERS[d.question.answer]}</span>
            </span>
          </span>
          <span className={s.ansItem}>
            <span className={s.ansLabel}>Correct Answer:</span>
            <span className={s.ansVal}>
              <Check strokeWidth={3} />
              <span>Option {LETTERS[d.question.answer]}</span>
            </span>
          </span>
        </span>
        <span className={s.h}>Detailed Solution</span>
        <span className={s.steps}>
          {solution.map((line, i) => (
            <span key={i} className={s.step}>
              <i>{i + 1}</i>
              <span dangerouslySetInnerHTML={{ __html: line }} />
            </span>
          ))}
        </span>
      </span>
      <Bar main="back" />
    </span>
  );
}

function History() {
  return (
    <span className={s.win} style={subject}>
      <PracticeHead tab="history" checked timer="01:31" />
      <span className={s.main}>
        <span className={s.h}>Attempt History</span>
        {d.history.map((a) => (
          <span key={a.when} className={s.hRow}>
            <span className={s.hLeft}>
              <span className={s.hWhen}>
                {a.when} • {a.source}
              </span>
              <span className={s.hLine}>
                <span className={a.correct ? s.hOk : s.hBad}>{a.correct ? "Correct" : "Incorrect"}</span>
                <span className={s.hStat}>Marks: {a.marks}</span>
                <span className={s.hStat}>Time: {a.time}</span>
              </span>
            </span>
            <span className={s.hAns}>Answer: {a.answer}</span>
          </span>
        ))}
      </span>
      <Bar main="back" />
    </span>
  );
}

/** One picture per step, in the order of `practice.steps`. */
export const scenes: Record<(typeof practice.steps)[number]["id"], ReactNode> = {
  chapters: <Chapters />,
  filters: <Filters />,
  answer: <Answer />,
  check: <Checked />,
  solution: <Solution />,
  history: <History />,
};
