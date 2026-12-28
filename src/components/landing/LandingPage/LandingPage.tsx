import { instrumentSans } from "../fonts";
import { Nav } from "../sections/Nav/Nav";
import { Hero } from "../sections/Hero/Hero";
import { ExamSplit } from "../sections/ExamSplit/ExamSplit";
import { RevealScript } from "../RevealScript/RevealScript";
import { revealInline } from "../RevealScript/inline";
import styles from "./LandingPage.module.css";

/** jeearchive.com for signed-out visitors. Sections are added one by one (sheet §7). */
export function LandingPage() {
  return (
    <div className={`${styles.landing} ${instrumentSans.variable}`} data-landing="">
      <script dangerouslySetInnerHTML={{ __html: revealInline }} />
      <Nav />
      <div className={styles.page}>
        <Hero />
        <ExamSplit />
      </div>
      <RevealScript />
    </div>
  );
}
