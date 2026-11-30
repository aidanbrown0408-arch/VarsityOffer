"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import type { Program } from "@/lib/types";
import { myList, STAGES, TIERS, useMyList, type ListEntry, type Stage, type Tier } from "@/lib/myList";

const noop = () => () => {};
const todayISO = () => new Date().toISOString().slice(0, 10);

const field =
  "mt-1 min-h-11 w-full rounded-xl border border-line bg-background px-3 text-base font-medium focus-visible:outline-2 focus-visible:outline-blue";

function toCsv(rows: { entry: ListEntry; program: Program }[]) {
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const head = ["School", "Division", "Conference", "State", "Tier", "Stage", "Coach", "Coach email", "Follow-up", "Notes", "Source"];
  const body = rows.map(({ entry, program }) => {
    return [program.school, program.division, program.conference, program.state, entry.tier ?? "", entry.stage, entry.coachName ?? "", entry.coachEmail ?? "", entry.followUp ?? "", entry.notes, program.staffPageUrl]
      .map((v) => esc(String(v)))
      .join(",");
  });
  return [head.join(","), ...body].join("\n");
}

function Card({ entry, program, today }: { entry: ListEntry; program: Program; today: string | null }) {
  const due = !!(today && entry.followUp && entry.followUp <= today && entry.stage !== "Closed");
  const id = program.id;
  return (
    <li className={`bg-surface border rounded-2xl p-4 shadow-card ${due ? "border-amber-500 ring-2 ring-amber-500/20" : "border-line"}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <Link href={`/programs/${id}`} className="font-extrabold text-[17px] leading-tight hover:text-blue">
            {program.school}
          </Link>
          <p className="text-muted text-[13px]">
            {program.division} · {program.conference} · {program.state}
          </p>
        </div>
        <button
          type="button"
          onClick={() => myList.remove(id)}
          className="text-[13px] text-muted underline min-h-11 px-1"
          aria-label={`Remove ${program.school} from my list`}
        >
          Remove
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 mt-3">
        <label className="text-[12px] font-bold text-muted uppercase tracking-wide">
          Coach
          <input
            className={field}
            defaultValue={entry.coachName ?? ""}
            placeholder="From staff page"
            onBlur={(e) => e.target.value !== (entry.coachName ?? "") && myList.update(id, { coachName: e.target.value.trim() })}
          />
        </label>
        <label className="text-[12px] font-bold text-muted uppercase tracking-wide">
          Coach email
          <input
            type="email"
            className={field}
            defaultValue={entry.coachEmail ?? ""}
            placeholder="name@school.edu"
            onBlur={(e) => e.target.value !== (entry.coachEmail ?? "") && myList.update(id, { coachEmail: e.target.value.trim() })}
          />
        </label>
      </div>
      <div className="flex flex-wrap gap-x-4 text-[13px] font-semibold mt-1">
        <a className="text-blue underline min-h-9 inline-flex items-center" href={program.staffPageUrl} target="_blank" rel="noopener noreferrer">
          Staff page ↗
        </a>
        {program.questionnaireUrl && (
          <a className="text-blue underline min-h-9 inline-flex items-center" href={program.questionnaireUrl} target="_blank" rel="noopener noreferrer">
            Questionnaire ↗
          </a>
        )}
        <Link className="text-blue underline min-h-9 inline-flex items-center" href={`/email?school=${id}`}>
          Write email
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-2 mt-3">
        <label className="text-[12px] font-bold text-muted uppercase tracking-wide">
          Tier
          <select className={field} value={entry.tier ?? ""} onChange={(e) => myList.update(id, { tier: (e.target.value || null) as Tier | null })}>
            <option value="">Not set</option>
            {TIERS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="text-[12px] font-bold text-muted uppercase tracking-wide">
          Stage
          <select className={field} value={entry.stage} onChange={(e) => myList.update(id, { stage: e.target.value as Stage })}>
            {STAGES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="text-[12px] font-bold text-muted uppercase tracking-wide col-span-2">
          Follow up on {due && <span className="text-amber-700">· due</span>}
          <input type="date" className={field} value={entry.followUp ?? ""} onChange={(e) => myList.update(id, { followUp: e.target.value || null })} />
        </label>
        <label className="text-[12px] font-bold text-muted uppercase tracking-wide col-span-2">
          Notes
          <textarea
            className={`${field} py-2 min-h-20`}
            defaultValue={entry.notes}
            onBlur={(e) => e.target.value !== entry.notes && myList.update(id, { notes: e.target.value })}
            placeholder="What you sent, what they said, camp dates…"
          />
        </label>
      </div>
    </li>
  );
}

export function MyListBoard({ programs }: { programs: Program[] }) {
  const list = useMyList();
  const today = useSyncExternalStore(noop, todayISO, () => null);
  const [view, setView] = useState<"board" | "list">("board");
  const [msg, setMsg] = useState("");
  const byId = useMemo(() => new Map(programs.map((p) => [p.id, p])), [programs]);

  if (list === null) return <p className="text-muted">Loading your list…</p>;

  const rows = list.flatMap((entry) => {
    const program = byId.get(entry.programId);
    return program ? [{ entry, program }] : [];
  });

  if (rows.length === 0)
    return (
      <div className="bg-surface shadow-card border border-line rounded-2xl p-10 text-center">
        <p className="font-extrabold text-lg">Your list is empty</p>
        <p className="text-muted mt-1">
          Go to <Link href="/" className="text-blue underline">Programs</Link> and tap “Add to my list” on schools you want to target. Aim for 10 to 15, mixed across Reach, Target and Likely.
        </p>
      </div>
    );

  const dueCount = rows.filter(({ entry }) => today && entry.followUp && entry.followUp <= today && entry.stage !== "Closed").length;
  const tierCount = (t: Tier) => rows.filter(({ entry }) => entry.tier === t).length;
  const chip = (on: boolean) =>
    `min-h-10 px-4 rounded-lg text-sm font-semibold transition-colors ${on ? "bg-ink text-white dark:bg-white dark:text-ink" : "text-muted hover:text-foreground"}`;

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
        {[
          ["Programs", rows.length],
          ["Reach", tierCount("Reach")],
          ["Target", tierCount("Target")],
          ["Likely", tierCount("Likely")],
          ["Follow-ups due", dueCount],
        ].map(([label, n]) => (
          <div key={label} className="bg-surface shadow-card border border-line rounded-2xl px-4 py-3">
            <div className={`text-3xl font-extrabold tabular-nums ${label === "Follow-ups due" && Number(n) > 0 ? "text-amber-600" : ""}`}>{n}</div>
            <div className="text-[13px] text-muted font-semibold">{label}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 items-center mb-4">
        <div className="flex p-1 rounded-xl bg-surface border border-line" role="group" aria-label="View">
          <button className={chip(view === "board")} aria-pressed={view === "board"} onClick={() => setView("board")}>Board</button>
          <button className={chip(view === "list")} aria-pressed={view === "list"} onClick={() => setView("list")}>List</button>
        </div>
        <button
          className="min-h-11 px-4 rounded-xl border border-line bg-surface text-sm font-bold hover:border-blue/50"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(toCsv(rows));
              setMsg(`Copied ${rows.length} rows as CSV. Paste into Sheets or Excel.`);
            } catch {
              setMsg("Copy was blocked by the browser.");
            }
          }}
        >
          Copy as CSV
        </button>
        <span className="text-sm text-muted" role="status">{msg}</span>
      </div>

      {view === "list" ? (
        <ul className="grid gap-3 grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))]">
          {rows.map(({ entry, program }) => (
            <Card key={program.id} entry={entry} program={program} today={today} />
          ))}
        </ul>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-3 snap-x items-start">
          {STAGES.map((stage) => {
            const col = rows.filter(({ entry }) => entry.stage === stage);
            return (
              <section key={stage} className="snap-start shrink-0 w-[300px] rounded-2xl bg-ink/[0.03] dark:bg-white/[0.03] border border-line p-2.5">
                <h2 className="font-extrabold text-sm px-1.5 py-1 mb-2 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2">
                    <span className={`size-2 rounded-full ${stage === "Offer" ? "bg-emerald-500" : stage === "Closed" ? "bg-slate-400" : stage === "Saved" ? "bg-slate-300" : "bg-blue"}`} aria-hidden="true" />
                    {stage}
                  </span>
                  <span className="text-muted font-bold text-[12px] bg-surface border border-line rounded-full px-2 py-0.5">{col.length}</span>
                </h2>
                {col.length === 0 ? (
                  <p className="text-[13px] text-muted border border-dashed border-line rounded-xl p-4 text-center">Nothing here yet</p>
                ) : (
                  <ul className="space-y-3">
                    {col.map(({ entry, program }) => (
                      <Card key={program.id} entry={entry} program={program} today={today} />
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}

      <p className="text-[13px] text-muted mt-6 max-w-[70ch]">
        Email coaches one at a time from your own email. Before you reach out, check the current NCAA contact rules for
        your sport and grad year on ncaa.org; this list doesn&apos;t track them yet.
      </p>
    </div>
  );
}
