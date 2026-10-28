import "./globals.css";
import { Toaster } from "sonner";
import { GoogleAnalytics } from "@next/third-parties/google";
import { ClarityScript } from "@/components/analytics/ClarityScript";
import { OfflineBanner } from "@/components/ui/OfflineBanner/OfflineBanner";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { QueryProvider } from "@/components/providers/QueryProvider";

import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://jeearchive.com"),

  title: "JEE Mock Test Platform - JEEArchive",
  description:
    "Practice JEE Main & Advanced with Chapter-wise PYQs, Mock Tests, Previous Year Papers and detailed performance analytics.",

  openGraph: {
    title: "JEE Mock Test Platform - JEEArchive",
    description:
      "Practice JEE Main & Advanced with Chapter-wise PYQs, Mock Tests, Previous Year Papers and detailed performance analytics.",
    url: "https://jeearchive.com",
    siteName: "JEEArchive",
    type: "website",
    images: [
      {
        url: "/og-image.jpeg",
        width: 1200,
        height: 630,
        alt: "JEEArchive",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "JEE Mock Test Platform - JEEArchive",
    description:
      "Practice JEE Main & Advanced with Chapter-wise PYQs, Mock Tests, Previous Year Papers and detailed performance analytics.",
    images: ["/og-image.jpeg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        style={{
          backgroundColor: "var(--bg-main)",
          color: "var(--text-primary)",
          margin: 0,
        }}
      >
        <OfflineBanner />

        <QueryProvider>
          <MotionProvider>{children}</MotionProvider>
        </QueryProvider>

        <Toaster
          position="top-center"
          richColors
          closeButton
          toastOptions={{
            style: { fontSize: 14 },
          }}
        />

        <ClarityScript />
      </body>

      {/* Google Analytics */}
      <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID!} />
    </html>
  );
}