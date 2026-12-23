import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} | HR, Recruitment & Business Consulting`, template: `%s | ${SITE.name}` },
  description: "Human resource management, recruitment, staffing, training and business consultancy for organisations in Ikare-Akoko, Ondo State and across Nigeria.",
  openGraph: { siteName: SITE.name, type: "website", locale: "en_NG" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">{children}</body>
    </html>
  );
}
