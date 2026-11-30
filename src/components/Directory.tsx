"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Program } from "@/lib/types";
import { FreshnessBadge } from "./FreshnessBadge";
import { ListButton } from "./ListButton";
import { DivisionPill, Monogram } from "./ui";

type Filter = "all" | "D1" | "D2";
type Sort = "name" | "record";

const winPct = (r: string | null) => {
  if (!r) return -1;
  const [w, l, t = 0] = r.split("-").map(Number);
  const g = w + l + t;
  return g ? (w + t / 2) / g : -1;
};

export function Directory({ programs }: { programs: Program[] }) {
  const [q, setQ] = useState("");
  const [div, setDiv] = useState<Filter>("all");
  const [state, setState] = useState("all");
  const [emailOnly, setEmailOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("name");

  const states = useMemo(() => [...new Set(programs.map((p) => p.state))].sort(), [programs]);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    const out = programs.filter((p) => {
      if (div !== "all" && p.division !== div) return false;
      if (state !== "all" && p.state !== state) return false;
      if (emailOnly && !p.coaches.some((c) => c.email)) return false;
      if (!t) return true;
      return [p.school, p.city, p.conference, ...p.coaches.map((c) => `${c.name} ${c.role}`)].join(" ").toLowerCase().includes(t);
    });
    return sort === "record" ? [...out].sort((a, b) => winPct(b.record) - winPct(a.record)) : out;
  }, [programs, q, div, state, emailOnly, sort]);

  const seg = (on: boolean) =>
    `min-h-10 px-3.5 rounded-lg text-sm font-semibold transition-colors ${on ? "bg-ink text-white dark:bg-white dark:text-ink" : "text-muted hover:text-foreground"}`;
  const select = "min-h-11 px-3 rounded-xl border border-line bg-surface text-[15px] font-semibold focus-visible:outline-2 focus-visible:outline-blue";

  return (
    <div>
      <div className="bg-surface rounded-2xl shadow-card border border-line p-3 sm:p-4 flex flex-wrap gap-3 items-center">
        <label className="relative flex-[1_1_280px]">
          <span className="sr-only">Search programs</span>
          <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 size-5 text-muted" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.8" />
            <path d="m13.5 13.5 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search school, coach, city or conference"
            className="w-full min-h-12 pl-11 pr-4 rounded-xl border border-line bg-background text-base focus-visible:outline-2 focus-visible:outline-blue"
          />
        </label>
        <div className="flex p-1 rounded-xl bg-background border border-line" role="group" aria-label="Division">
          {(["all", "D1", "D2"] as const).map((f) => (
            <button key={f} className={seg(div === f)} aria-pressed={div === f} onClick={() => setDiv(f)}>
              {f === "all" ? "All" : f}
            </button>
          ))}
        </div>
        <select value={state} onChange={(e) => setState(e.target.value)} aria-label="State" className={select}>
          <option value="all">All states</option>
          {states.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <label className="inline-flex items-center gap-2 min-h-11 px-1 text-sm font-semibold cursor-pointer select-none">
          <input type="checkbox" checked={emailOnly} onChange={(e) => setEmailOnly(e.target.checked)} className="size-4 accent-blue" />
          Has coach email
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 mt-6 mb-3">
        <p className="text-sm text-muted" role="status">
          <span className="font-bold text-foreground">{list.length}</span> of {programs.length} programs
        </p>
        <label className="text-sm text-muted inline-flex items-center gap-2">
          Sort by
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={`${select} min-h-10`}>
            <option value="name">School name</option>
            <option value="record">2026 win rate</option>
          </select>
        </label>
      </div>

      {list.length === 0 ? (
        <div className="bg-surface border border-dashed border-line rounded-2xl py-16 text-center">
          <p className="font-bold">No programs match.</p>
          <p className="text-muted mt-1">Try a school, city or coach name, or clear a filter.</p>
        </div>
      ) : (
        <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,350px),1fr))]">
          {list.map((p) => {
            const contact = p.coaches.find((c) => c.isRecruitingContact && c.email) ?? p.coaches.find((c) => c.email);
            const withEmail = p.coaches.filter((c) => c.email).length;
            return (
              <article
                key={p.id}
                className="group relative bg-surface border border-line rounded-2xl p-5 shadow-card hover:shadow-lift hover:-translate-y-0.5 hover:border-blue/40 transition flex flex-col"
              >
                <div className="flex gap-3.5 items-start">
                  <Monogram name={p.school} />
                  <div className="min-w-0 flex-1">
                    <h2 className="text-[18px] font-extrabold leading-tight tracking-[-0.01em]">
                      <Link href={`/programs/${p.id}`} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none group-focus-within:underline">
                        {p.school}
                      </Link>
                    </h2>
                    <p className="text-muted text-[13.5px] mt-0.5 truncate">
                      {p.city}, {p.state} · {p.conference}
                    </p>
                  </div>
                  <DivisionPill division={p.division} />
                </div>

                <dl className="grid grid-cols-3 gap-2 mt-4 text-center">
                  {[
                    [p.record ?? "–", "2026 record"],
                    [String(p.coaches.length), "staff"],
                    [String(withEmail), "with email"],
                  ].map(([v, l]) => (
                    <div key={l} className="rounded-xl bg-background py-2">
                      <dd className="font-extrabold tabular-nums">{v}</dd>
                      <dt className="text-[11.5px] text-muted">{l}</dt>
                    </div>
                  ))}
                </dl>

                <div className="mt-4 text-sm min-h-10">
                  {contact ? (
                    <p>
                      <span className="text-muted text-[12px] font-semibold uppercase tracking-wide block">Start with</span>
                      <span className="font-semibold">{contact.name}</span>
                      <span className="text-muted"> · {contact.role}</span>
                    </p>
                  ) : (
                    <p className="text-muted">
                      <span className="text-[12px] font-semibold uppercase tracking-wide block">No coach emails published</span>
                      {p.questionnaireUrl ? "Use the recruiting questionnaire" : "Use the official staff page"}
                    </p>
                  )}
                </div>

                <div className="mt-auto pt-4 border-t border-line flex items-center justify-between gap-2">
                  <div className="flex flex-col gap-0.5">
                    <FreshnessBadge lastChecked={p.lastChecked} verifiedBy={p.verifiedBy} />
                    {p.staffChanges.length > 0 && <span className="text-[12px] font-semibold text-blue">Recent staff change</span>}
                  </div>
                  <div className="relative z-10">
                    <ListButton programId={p.id} compact />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
