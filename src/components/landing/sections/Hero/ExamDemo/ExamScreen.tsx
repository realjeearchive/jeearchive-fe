"use client";

import { useRef, type CSSProperties } from "react";
import { IoAccessibility } from "react-icons/io5";
import { HiOutlineMagnifyingGlassPlus } from "react-icons/hi2";
import { BsInfoCircleFill } from "react-icons/bs";
import { FaArrowDownLong } from "react-icons/fa6";
import { MdOutlineKeyboardArrowDown } from "react-icons/md";
import { FiCheck, FiDelete } from "react-icons/fi";
import StatusIcon from "@/components/testPlayer/StatusIcon/StatusIcon";
import placeholder from "@/assets/image/placeholder.png";
import { useExamFlow, type DemoStep, type FlowState } from "./useExamFlow";
import s from "./ExamScreen.module.css";
import d from "./ExamDemo.module.css";

export interface DemoQuestion {
  /** HTML, maths already rendered by KaTeX on the server. */
  text: string;
  options: string[];
  /** A numerical question: the value typed on the keypad (no options). */
  numeric?: string;
}

type Counts = Record<"answered" | "notAnswered" | "notVisited" | "markedForReview" | "answeredAndMarked", number>;

/** What a still close-up shows, where it differs from the hero's opening frame. */
export interface ExamView {
  /** Active section tab. */
  section?: number;
  /** Number of the first palette button (21 for Physics Section B). */
  firstNumber?: number;
  /** Legend totals for the whole paper. */
  counts?: Counts;
}

export interface ExamCopy {
  banner: string;
  title: string;
  candidate: string;
  sections: readonly string[];
  maxMarks: number;
  totalQuestions: number;
  paletteSize: number;
  startSeconds: number;
}

interface Props {
  copy: ExamCopy;
  questions: DemoQuestion[];
  steps?: DemoStep[];
  /** Show this frame, still, instead of playing the demo. */
  frozen?: FlowState;
  view?: ExamView;
  phone: boolean;
  /** Width and height the screen is drawn at before scaling. */
  width: number;
  height: number;
  rootRef: React.RefObject<HTMLElement | null>;
}

// As the test player writes it: minutes padded to two digits.
const clockText = (sec: number) =>
  `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

const NO_STEPS: DemoStep[] = [];

function counts(state: FlowState, total: number): Counts {
  const c = { answered: 0, notAnswered: 0, notVisited: total - state.statuses.length, markedForReview: 0, answeredAndMarked: 0 };
  for (const st of state.statuses) c[st] += 1;
  return c;
}

/** The test player's numerical answer box and on-screen keypad (QuestionBlock + VirtualNumpad). */
function Keypad({ value }: { value: string }) {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "+/-"];
  return (
    <div className={s.numerical}>
      <div className={s.answerRow}>
        <span className={s.answerLabel}>Enter Answer:</span>
        <span className={s.answerInput}>{value}</span>
      </div>
      <div className={s.numpad}>
        <div className={s.numpadScreen}>{value}</div>
        <div className={s.numpadKeys}>
          {keys.map((k) => (
            <span key={k} className={s.key}>
              {k}
            </span>
          ))}
          <span className={`${s.key} ${s.keyBack}`}>
            <FiDelete />
          </span>
          <span className={`${s.key} ${s.keyEnter}`}>
            <FiCheck size={20} />
          </span>
        </div>
      </div>
    </div>
  );
}

export function ExamScreen({ copy, questions, steps = NO_STEPS, frozen, view, phone, width, height, rootRef }: Props) {
  const screenRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<HTMLDivElement>(null);
  const rippleRef = useRef<HTMLDivElement>(null);

  const state = useExamFlow({
    steps,
    frozen,
    size: copy.paletteSize,
    startSeconds: copy.startSeconds,
    phone,
    rootRef,
    screenRef,
    pointerRef,
    rippleRef,
  });

  const q = questions[Math.min(state.current, questions.length - 1)];
  const n = view?.counts ?? counts(state, copy.totalQuestions);
  const section = view?.section ?? 0;
  const first = view?.firstNumber ?? 1;
  const btn = (key: string, extra = "") =>
    [s.examButton, extra, state.pressed === key ? s.pressed : ""].filter(Boolean).join(" ");

  const legend = [
    [
      ["answered", n.answered, "Answered"],
      ["notAnswered", n.notAnswered, "Not Answered"],
    ],
    [
      ["notVisited", n.notVisited, "Not Visited"],
      ["markedForReview", n.markedForReview, "Marked for Review"],
    ],
  ] as const;

  return (
    <div
      ref={screenRef}
      className={[s.screen, phone ? s.phone : ""].join(" ")}
      style={{ width, height } as CSSProperties}
    >
      <header className={s.strip}>
        <div className={s.banner}>{copy.banner}</div>
        <div className={s.utilities}>
          <span className={s.utilButton}>
            <span className={`${s.utilIcon} ${s.accessibility}`}>
              <IoAccessibility />
            </span>
            Accessibility
          </span>
          <span className={s.utilButton}>
            <span className={`${s.utilIcon} ${s.magnifier}`}>
              <HiOutlineMagnifyingGlassPlus />
            </span>
            Screen Magnifier
          </span>
        </div>
      </header>

      <div className={s.mainGrid}>
        <div className={s.left}>
          <div className={s.titleBar}>
            <span className={s.badge}>{copy.title}</span>
          </div>
          <div className={s.timeBar}>
            <span>Sections</span>
            <span className={state.seconds < 300 ? s.critical : undefined}>Time Left : {clockText(state.seconds)}</span>
          </div>
          <div className={s.tabs}>
            {copy.sections.map((label, i) => (
              <span key={label} className={[s.tab, i === section ? s.tabActive : ""].join(" ")}>
                <span>{label}</span>
                <span className={s.infoIcon}>
                  <BsInfoCircleFill size={16} />
                </span>
              </span>
            ))}
          </div>
          <div className={s.marksBar}>
            <span>
              Question Type: <strong>{q.numeric != null ? "Numerical Value" : "Multiple Choice"}</strong>
            </span>
            <span>
              Marks for correct answer: <strong className={s.positive}>+4</strong> | Negative Marks:{" "}
              <strong className={s.negative}>-1</strong>
            </span>
          </div>

          <div className={s.scrollArea}>
            <div className={s.metaBar}>
              <span className={s.questionNo}>Question No. {first + state.current}</span>
              <span className={s.scrollBtn}>
                <FaArrowDownLong />
              </span>
            </div>
            <div className={s.main}>
              <section className={s.questionArea}>
                <div className={s.instrBox}>
                  <div className={s.instrHeader}>
                    <span>
                      {copy.sections[section]} (Maximum Marks: {copy.maxMarks})
                    </span>
                    <span className={s.instrIcon}>
                      <MdOutlineKeyboardArrowDown size={22} />
                    </span>
                  </div>
                </div>
                <div className={s.question}>
                  <div className={s.questionText}>
                    <div dangerouslySetInnerHTML={{ __html: q.text }} />
                  </div>
                  {q.numeric != null && <Keypad value={q.numeric} />}
                  <div className={s.optionsList}>
                    {q.options.map((html, i) => (
                      <div key={`${state.current}-${i}`} className={s.optionRow}>
                        <div className={s.inputWrapper} data-t={`opt-${i}`}>
                          <input
                            type="radio"
                            className={s.optionInput}
                            checked={state.picks[state.current] === i}
                            readOnly
                            tabIndex={-1}
                          />
                        </div>
                        <div className={s.optionContent}>
                          <div className={s.optionText} dangerouslySetInnerHTML={{ __html: html }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          </div>

          <footer className={s.bottomBar}>
            <div className={s.bottomGroup}>
              <span className={btn("mark")} data-t="mark">
                Mark for Review &amp; Next
              </span>
              <span className={btn("clear")}>Clear Response</span>
            </div>
            <div className={s.bottomGroup}>
              <span className={btn("save")} data-t="save">
                Save &amp; Next
              </span>
            </div>
          </footer>
        </div>

        <aside className={[s.sidebar, state.drawer ? s.sidebarOpen : ""].join(" ")}>
          <span className={`${s.arrowTab} ${s.closeArrow}`} data-t="close">
            ›
          </span>
          <div className={s.sidebarInner}>
            <div className={s.studentProfile}>
              <div className={s.profile}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={placeholder.src} alt="" width={80} height={80} />
              </div>
              <div className={s.studentName}>{copy.candidate}</div>
            </div>
            <div className={s.legend}>
              <div className={s.legendGrid}>
                {legend.map((row, r) => (
                  <div key={r} className={s.legendRow}>
                    {row.map(([type, value, label]) => (
                      <div key={type} className={s.legendItem}>
                        <StatusIcon type={type} value={value} width={30} height={30} decorative />
                        <span className={s.legendLabel}>{label}</span>
                      </div>
                    ))}
                  </div>
                ))}
                <div className={s.legendWide}>
                  <div className={s.legendItem}>
                    <StatusIcon type="answeredAndMarked" value={n.answeredAndMarked} width={30} height={30} decorative />
                    <span className={s.legendLabel}>Answered &amp; Marked for Review (will be evaluated)</span>
                  </div>
                </div>
              </div>
            </div>
            <div className={s.sectionHeader}>{copy.sections[section]}</div>
            <div className={s.paletteSection}>
              <p className={s.choose}>Choose a Question</p>
              <div className={s.palette}>
                {state.statuses.map((status, i) => (
                  <span key={i} data-t={`pb-${i}`} style={{ display: "inline-flex" }}>
                    <StatusIcon type={status} value={first + i} isCurrent={i === state.current} decorative />
                  </span>
                ))}
              </div>
            </div>
            <div className={s.submitSection}>
              <span className={`${s.examButton} ${s.primaryButton}`}>Submit</span>
            </div>
          </div>
        </aside>
      </div>

      {phone && !state.drawer && (
        <span className={`${s.arrowTab} ${s.openArrow}`} data-t="open">
          ‹
        </span>
      )}

      {!frozen && <div ref={rippleRef} className={d.ripple} />}
      <div ref={pointerRef} className={phone ? d.touch : d.pointer} hidden={!!frozen}>
        {phone ? (
          <span />
        ) : (
          <svg viewBox="0 0 24 24" width="24" height="24">
            <path
              d="M5.5 3.2v15.6l4.1-3.9 2.6 6 2.7-1.2-2.6-5.9h5.6z"
              fill="#111"
              stroke="#fff"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
    </div>
  );
}
