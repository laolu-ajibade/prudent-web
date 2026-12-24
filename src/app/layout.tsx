import { QueryProvider } from "@/components/shared/query-provider";
import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const isPreview = process.env.VERCEL_ENV === "preview";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/icon.svg",
  },
  title: {
    default: "Prudent Monitoring | Portfolio Intelligence",
    template: "%s | Prudent Monitoring",
  },
  description:
    "Independent transaction monitoring, capital exposure tracking, and commodity market intelligence for institutional investors and investees.",
  openGraph: {
    type: "website",
    siteName: "Prudent Monitoring",
    title: "Prudent Monitoring | Portfolio Intelligence",
    description:
      "Independent transaction monitoring, capital exposure tracking, and commodity market intelligence.",
    url: "/",
  },
  twitter: {
    card: "summary",
    title: "Prudent Monitoring | Portfolio Intelligence",
    description:
      "Independent transaction monitoring, capital exposure tracking, and commodity market intelligence.",
  },
  robots: isPreview
    ? { index: false, follow: false }
    : { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-dvh bg-surface font-sans text-on-surface antialiased"
      >
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
