"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMyList } from "@/lib/myList";

export function NavLinks() {
  const path = usePathname();
  const list = useMyList();
  const items = [
    { href: "/", label: "Programs", on: path === "/" || path.startsWith("/programs") },
    { href: "/email", label: "Email writer", on: path.startsWith("/email") },
    { href: "/timeline", label: "Timeline", on: path.startsWith("/timeline") },
    { href: "/my-list", label: "My list", on: path.startsWith("/my-list") },
  ];
  return (
    <nav className="flex gap-1 text-sm font-semibold overflow-x-auto" aria-label="Main">
      {items.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          aria-current={i.on ? "page" : undefined}
          className={`inline-flex items-center gap-2 px-3.5 min-h-10 rounded-full transition-colors ${
            i.on ? "bg-white text-ink" : "text-white/80 hover:text-white hover:bg-white/10"
          }`}
        >
          {i.label}
          {i.href === "/my-list" && list && list.length > 0 && (
            <span className="min-w-5 h-5 px-1.5 rounded-full bg-blue text-white text-[12px] leading-5 text-center">{list.length}</span>
          )}
        </Link>
      ))}
    </nav>
  );
}

export function NavFallback() {
  return (
    <nav className="flex gap-1 text-sm font-semibold overflow-x-auto" aria-label="Main">
      <Link href="/" className="px-3.5 min-h-10 inline-flex items-center rounded-full text-white/80">Programs</Link>
      <Link href="/email" className="px-3.5 min-h-10 inline-flex items-center rounded-full text-white/80">Email writer</Link>
      <Link href="/timeline" className="px-3.5 min-h-10 inline-flex items-center rounded-full text-white/80">Timeline</Link>
      <Link href="/my-list" className="px-3.5 min-h-10 inline-flex items-center rounded-full text-white/80">My list</Link>
    </nav>
  );
}
