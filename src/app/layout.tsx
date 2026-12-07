import type { Metadata } from "next";
import { Battambang, Inter, Playfair_Display } from "next/font/google";
import Script from "next/script";
import { AppearanceRuntime } from "@/components/appearance/AppearanceRuntime";
import { GlobalArrowKeyNavigation } from "@/components/GlobalArrowKeyNavigation";
import { APPEARANCE_INIT_SCRIPT } from "@/lib/appearance-settings";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-playfair",
  display: "swap",
});

const battambang = Battambang({
  subsets: ["khmer", "latin"],
  weight: ["400", "700"],
  variable: "--font-battambang",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "Personal developer portfolio of Sovannita Touch — Turning Ideas Into Software (Web & Mobile Apps).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} ${battambang.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased">
        {children}
        <GlobalArrowKeyNavigation />
        <AppearanceRuntime />
        <Script id="appearance-init" strategy="beforeInteractive">
          {APPEARANCE_INIT_SCRIPT}
        </Script>
      </body>
    </html>
  );
}
