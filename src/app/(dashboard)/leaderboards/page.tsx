import type { Metadata } from "next";
import Leaderboard from "@/components/leaderboard/leaderboard";

export const metadata: Metadata = {
  title: "Leaderboard - JEE Archive",
  description:
    "JEE Main & Advanced leaderboard. Compare your scores, percentile, and rank with other JEE aspirants across India.",
  openGraph: {
    title: "JEE Archive Leaderboard - Compare Your JEE Scores",
    description:
      "See where you stand among thousands of JEE aspirants. Real-time rankings, percentile comparisons, and score leaderboards.",
  },
  robots: {
    index: false, // Not real yet; flip to true once it's a real feature
    follow: true,
  },
};

const Leaderboards = () => {
  return (
    <section className="overflow-hidden h-[94vh]" aria-label="Leaderboard">
      <Leaderboard />
    </section>
  );
};

export default Leaderboards;