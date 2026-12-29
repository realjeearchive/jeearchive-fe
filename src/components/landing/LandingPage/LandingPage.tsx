import { instrumentSans } from "../fonts";
import { Nav } from "../sections/Nav/Nav";
import { Hero } from "../sections/Hero/Hero";
import { ExamSplit } from "../sections/ExamSplit/ExamSplit";
import { Analysis } from "../sections/Analysis/Analysis";
import { Practice } from "../sections/Practice/Practice";
import { StartCard } from "../sections/StartCard/StartCard";
import { Free } from "../sections/Free/Free";
import { Faq } from "../sections/Faq/Faq";
import { Footer } from "../sections/Footer/Footer";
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
        <Analysis />
        <StartCard />
        <Practice />
        <Free />
        <Faq />
      </div>
      <Footer />
      <RevealScript />
    </div>
  );
}
