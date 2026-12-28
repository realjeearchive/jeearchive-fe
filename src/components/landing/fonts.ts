import { Instrument_Sans } from "next/font/google";

// Landing page only. Variable weight 400–700, self-hosted by next/font at build
// time (no request to Google from the visitor's browser). The app keeps Satoshi.
export const instrumentSans = Instrument_Sans({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-landing",
});
