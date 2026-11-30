import type { Metadata } from "next";
import Link from "next/link";
import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], weight: ["400", "600", "800"] });

export const metadata: Metadata = {
  title: "VarsityOffer",
  description: "Find the right programs. Reach the right coaches. Own your recruiting.",
};

function Mark() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
      <rect x="1" y="1" width="11" height="11" rx="2" fill="#fff" />
      <rect x="14" y="1" width="11" height="11" rx="2" fill="#fff" />
      <rect x="1" y="14" width="11" height="11" rx="2" fill="#fff" />
      <rect x="14.75" y="14.75" width="9.5" height="9.5" rx="2" fill="none" stroke="#2563EB" strokeWidth="1.5" />
    </svg>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <header className="bg-[#111111] text-white px-[max(5vw,16px)] py-3 flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="inline-flex items-center gap-2.5 font-extrabold text-lg min-h-11">
            <Mark />
            VarsityOffer
          </Link>
          <nav className="flex gap-1 text-sm font-semibold">
            <Link href="/" className="px-3 py-2.5 rounded-lg hover:bg-white/10">Programs</Link>
            <Link href="/my-list" className="px-3 py-2.5 rounded-lg hover:bg-white/10">My list</Link>
          </nav>
        </header>
        <main className="flex-1 w-full max-w-[1240px] mx-auto px-[max(5vw,16px)] py-6">{children}</main>
        <footer className="text-muted text-[13px] px-[max(5vw,16px)] py-6 max-w-[1240px] mx-auto w-full">
          Coach contacts come from each program&apos;s official athletics site and are shown with the date they were last
          checked. Re-open the source link before emailing. Personal email addresses are never stored.
        </footer>
      </body>
    </html>
  );
}
