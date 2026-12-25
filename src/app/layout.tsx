import { QueryProvider } from "@/components/shared/query-provider";
import { ToastProvider } from "@/components/shared/toast-provider";
import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Montserrat, Poppins } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-montserrat",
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
      className={`${inter.variable} ${poppins.variable} ${montserrat.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-dvh overflow-x-clip bg-surface font-sans text-on-surface antialiased"
      >
        <ToastProvider>
          <QueryProvider>{children}</QueryProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
