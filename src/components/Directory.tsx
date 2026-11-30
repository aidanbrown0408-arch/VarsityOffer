"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Program } from "@/lib/types";
import { FreshnessBadge } from "./FreshnessBadge";
import { ListButton } from "./ListButton";

type Filter = "all" | "D1" | "D2";

export function Directory({ programs }: { programs: Program[] }) {
  const [q, setQ] = useState("");
  const [div, setDiv] = useState<Filter>("all");
  const [state, setState] = useState("all");
  const [emailOnly, setEmailOnly] = useState(false);

  const states = useMemo(() => [...new Set(programs.map((p) => p.state))].sort(), [programs]);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return programs.filter((p) => {
      if (div !== "all" && p.division !== div) return false;
      if (state !== "all" && p.state !== state) return false;
      if (emailOnly && !p.coaches.some((c) => c.email)) return false;
      if (!t) return true;
      return [p.school, p.city, p.conference, ...p.coaches.map((c) => `${c.name} ${c.role}`)]
        .join(" ")
        .toLowerCase()
        .includes(t);
    });
  }, [programs, q, div, state, emailOnly]);

  const chip = (on: boolean) =>
    `min-h-11 px-4 rounded-full border-[1.5px] text-sm font-semibold ${
      on ? "bg-blue border-blue text-white" : "border-line bg-background"
    }`;

  return (
    <div>
      <div className="flex flex-wrap gap-2.5 items-center">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search school, coach, city or conference"
          aria-label="Search programs"
          className="flex-[1_1_260px] text-base px-3.5 min-h-11 border-[1.5px] border-line rounded-[10px] bg-background focus-visible:outline-3 focus-visible:outline-blue"
        />
        {(["all", "D1", "D2"] as const).map((f) => (
          <button key={f} className={chip(div === f)} aria-pressed={div === f} onClick={() => setDiv(f)}>
            {f === "all" ? "All divisions" : f}
          </button>
        ))}
        <select
          value={state}
          onChange={(e) => setState(e.target.value)}
          aria-label="State"
          className="min-h-11 px-3 rounded-[10px] border-[1.5px] border-line bg-background text-base"
        >
          <option value="all">All states</option>
          {states.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button className={chip(emailOnly)} aria-pressed={emailOnly} onClick={() => setEmailOnly(!emailOnly)}>
          Has coach email
        </button>
      </div>

      <p className="text-muted text-sm mt-3">
        {list.length} of {programs.length} programs
      </p>

      {list.length === 0 ? (
        <p className="text-muted py-10">No programs match. Try a school, city or coach name.</p>
      ) : (
        <div className="grid gap-4 mt-3 grid-cols-[repeat(auto-fill,minmax(min(100%,340px),1fr))]">
          {list.map((p) => {
            const contact = p.coaches.find((c) => c.isRecruitingContact && c.email) ?? p.coaches.find((c) => c.email);
            return (
              <article key={p.id} className="relative bg-card border border-line rounded-[14px] p-4 hover:border-blue flex flex-col">
                <h2 className="text-xl font-extrabold leading-tight">
                  <Link href={`/programs/${p.id}`} className="after:absolute after:inset-0 focus-visible:outline-3 focus-visible:outline-blue">
                    {p.school}
                  </Link>
                </h2>
                <p className="text-muted text-sm">
                  {p.city}, {p.state} · {p.conference}
                </p>
                <div className="flex flex-wrap gap-1.5 my-2.5">
                  <span className="text-[13px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-soft">{p.division}</span>
                  {p.record && (
                    <span className="text-[13px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-soft whitespace-nowrap">
                      2026: {p.record}
                    </span>
                  )}
                  <FreshnessBadge lastChecked={p.lastChecked} verifiedBy={p.verifiedBy} />
                </div>
                <p className="text-sm">
                  {contact ? (
                    <>
                      <span className="font-semibold">{contact.name}</span>
                      <span className="text-muted"> · {contact.role}</span>
                    </>
                  ) : (
                    <span className="text-muted italic">No coach email published{p.questionnaireUrl ? ", use the questionnaire" : ""}</span>
                  )}
                </p>
                <p className="text-sm text-muted mt-1">
                  {p.coaches.length} staff · {p.coaches.filter((c) => c.email).length} with email
                  {p.staffChanges.length ? " · recent staff change" : ""}
                </p>
                <div className="relative z-10 mt-3">
                  <ListButton programId={p.id} compact />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
