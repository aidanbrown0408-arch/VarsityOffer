import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Manrope } from "next/font/google";
import { Wordmark } from "@/components/Logo";
import { NavFallback, NavLinks } from "@/components/NavLinks";
import "./globals.css";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "VarsityOffer · Find the right programs. Write to coaches the right way.",
  description: "Find the right programs. Write to coaches the right way. Own your recruiting.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} h-full`}>
      <body className="min-h-full flex flex-col font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:text-ink focus:px-3 focus:py-2 focus:rounded-lg">
          Skip to content
        </a>
        <header className="sticky top-0 z-40 bg-ink/95 backdrop-blur text-white border-b border-white/10">
          <div className="max-w-[1240px] mx-auto px-[max(4vw,16px)] h-16 flex items-center justify-between gap-3">
            <Link href="/" className="min-h-11 inline-flex items-center" aria-label="VarsityOffer home">
              <Wordmark />
            </Link>
            <Suspense fallback={<NavFallback />}>
              <NavLinks />
            </Suspense>
          </div>
        </header>
        <main id="main" className="flex-1 w-full">{children}</main>
        <footer className="bg-ink text-white/70 mt-16">
          <div className="max-w-[1240px] mx-auto px-[max(4vw,16px)] py-10 grid gap-6 sm:grid-cols-[1fr_auto] items-start">
            <div>
              <div className="text-white"><Wordmark /></div>
              <p className="mt-3 text-sm max-w-[56ch]">
                Find the right programs. Write to coaches the right way. Own your recruiting.
              </p>
            </div>
            <p className="text-[13px] max-w-[52ch] sm:text-right">
              VarsityOffer links to each school&apos;s official athletics site and does not keep a coach contact
              list. Your list and drafts stay on your device. Not affiliated with the NCAA or any school.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
