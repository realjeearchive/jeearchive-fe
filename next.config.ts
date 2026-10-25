import type { NextConfig } from "next";

const apiOrigin = (() => { try { return new URL(process.env.NEXT_PUBLIC_API_URL || "").origin; } catch { return ""; } })();
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.clarity.ms https://scripts.clarity.ms https://accounts.google.com",
  "style-src 'self' 'unsafe-inline' https://accounts.google.com",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' ${apiOrigin} https://www.google-analytics.com https://*.google-analytics.com https://*.clarity.ms https://accounts.google.com`,
  "frame-src https://accounts.google.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Content-Security-Policy-Report-Only", value: csp },
];

const nextConfig: NextConfig = {
  reactStrictMode: false, // <-- Add this right here
  poweredByHeader: false,
  compiler: { removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error"] } : false },
  images: { formats: ["image/avif", "image/webp"] },
  experimental: {
    optimizePackageImports: ["@nivo/core", "@nivo/bar", "@nivo/line", "@nivo/pie", "@nivo/radar", "@nivo/scatterplot", "react-icons", "lucide-react"],
  },
  async headers() { return [{ source: "/:path*", headers: securityHeaders }]; },
};

export default nextConfig;
