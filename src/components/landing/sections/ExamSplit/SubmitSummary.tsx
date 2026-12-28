import styles from "./SubmitSummary.module.css";

interface Props {
  banner: string;
  rows: readonly (readonly [string, number, number, number, number, number, number])[];
  prompt: string;
  back: string;
  submit: string;
  width: number;
  height: number;
}

const HEAD = [
  "SECTION NAME",
  "NO. OF QUESTIONS",
  "ANSWERED",
  "NOT ANSWERED",
  "MARKED FOR REVIEW",
  "ANSWERED & MARKED",
  "NOT VISITED",
];

/** Copy of the test player's submit page (TestSubmissionSummary), still. */
export function SubmitSummary({ banner, rows, prompt, back, submit, width, height }: Props) {
  return (
    <div className={styles.page} style={{ width, height }}>
      <div className={styles.banner}>{banner}</div>
      <div className={styles.content}>
        <table className={styles.table}>
          <thead>
            <tr>
              {HEAD.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, ...nums]) => (
              <tr key={name}>
                <td>{name}</td>
                {nums.map((n, i) => (
                  <td key={i} className={styles.center}>
                    {n}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className={styles.actions}>
          <p className={styles.prompt}>{prompt}</p>
          <div className={styles.buttons}>
            <span className={styles.back}>{back}</span>
            <span className={styles.submit}>{submit}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
