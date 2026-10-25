import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/dashboard", "/analytics", "/solutions", "/profile", "/bookmarks", "/onboarding", "/settings", "/api/", "/*/attempt"] }],
    sitemap: "https://jeearchive.com/sitemap.xml",
  };
}
