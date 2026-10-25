import type { MetadataRoute } from "next";
import { MAIN_YEARS, ADV_YEARS } from "@/config/pyq";
const BASE = "https://jeearchive.com";
export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = ["", "/login", "/signup", "/about-us", "/contact-us", "/privacy-policy", "/terms-of-service", "/previous-year-questions", "/chapter-wise-questions"];
  return [
    ...staticPaths.map((p) => ({ url: `${BASE}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...MAIN_YEARS.map((y) => ({ url: `${BASE}/previous-year-questions/jee-mains/${y}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...ADV_YEARS.map((y) => ({ url: `${BASE}/previous-year-questions/jee-advanced/${y}`, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
