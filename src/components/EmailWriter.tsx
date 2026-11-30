"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { myList, useMyList } from "@/lib/myList";
import { clearProfile, saveProfile, useProfile, type Profile } from "@/lib/profile";

export type SchoolOption = { id: string; school: string; division: string; staffPageUrl: string; questionnaireUrl: string | null };

const field =
  "mt-1 min-h-11 w-full rounded-xl border border-line bg-background px-3 text-base font-medium focus-visible:outline-2 focus-visible:outline-blue";
const lbl = "block text-[12px] font-bold text-muted uppercase tracking-wide";

const PROFILE_FIELDS: { k: keyof Profile; label: string; ph: string; wide?: boolean; req?: boolean }[] = [
  { k: "first", label: "First name", ph: "Alex", req: true },
  { k: "last", label: "Last name", ph: "Rivera", req: true },
  { k: "gradYear", label: "Grad year", ph: "2028", req: true },
  { k: "position", label: "Position", ph: "Center back", req: true },
  { k: "club", label: "Club team", ph: "Club name and age group", req: true },
  { k: "highSchool", label: "High school", ph: "Optional" },
  { k: "hometown", label: "Hometown", ph: "City, State" },
  { k: "gpa", label: "GPA", ph: "Optional" },
  { k: "video", label: "Highlight video link", ph: "https://…", wide: true, req: true },
  { k: "schedule", label: "Where coaches can see you play next", ph: "Optional, e.g. a showcase name and dates", wide: true },
];

function compose(p: Profile, school: string, coachLast: string, why: string) {
  const name = [p.first, p.last].filter(Boolean).join(" ") || "[Your name]";
  const grad = p.gradYear || "[Grad year]";
  const pos = p.position || "[Position]";
  const club = p.club || "[Club team]";
  const subject = `${grad} ${pos} | ${club} | ${name}`;
  const from = [p.club ? `I play for ${p.club}` : "", p.highSchool ? `${p.club ? "and" : "I play for"} ${p.highSchool}` : ""].filter(Boolean).join(" ");
  const lines = [
    `Coach ${coachLast.trim() || "[Last name]"},`,
    "",
    `My name is ${name}, a ${grad} ${pos.toLowerCase()}${p.hometown ? ` from ${p.hometown}` : ""}.${from ? ` ${from}.` : ""}`,
    "",
    why.trim() || `[One or two sentences on why ${school || "your program"} specifically: something about the team, how they play, or the school.]`,
    "",
    `Here is my highlight video: ${p.video || "[link]"}`,
    ...(p.gpa ? [`I have a ${p.gpa} GPA.`] : []),
    ...(p.schedule ? [`You can see me play next at ${p.schedule}.`] : []),
    "",
    `I would love to learn more about ${school || "your program"} and what you look for in a ${pos.toLowerCase()}. Thank you for your time.`,
    "",
    name,
    `${grad} · ${pos} · ${club}`,
  ];
  return { subject, body: lines.join("\n") };
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1800);
        } catch {}
      }}
      className="inline-flex items-center min-h-11 px-4 rounded-xl border border-line bg-surface font-bold text-sm hover:border-blue/50"
    >
      {done ? "Copied" : label}
    </button>
  );
}

export function EmailWriter({ schools }: { schools: SchoolOption[] }) {
  const params = useSearchParams();
  const profile = useProfile();
  const list = useMyList();
  const [schoolId, setSchoolId] = useState(() => {
    const s = params.get("school");
    return s && schools.some((x) => x.id === s) ? s : "";
  });
  const entry = list?.find((e) => e.programId === schoolId);
  const [coachLast, setCoachLast] = useState<string | null>(null);
  const [coachEmail, setCoachEmail] = useState<string | null>(null);
  const [why, setWhy] = useState("");

  const school = schools.find((s) => s.id === schoolId);
  // Pre-fill from My list until the athlete types their own value.
  const lastFromList = entry?.coachName ? entry.coachName.trim().split(/\s+/).slice(-1)[0] : "";
  const coachLastVal = coachLast ?? lastFromList;
  const coachEmailVal = coachEmail ?? entry?.coachEmail ?? "";

  const p = profile ?? ({} as Profile);
  const { subject, body } = compose(p, school?.school ?? "", coachLastVal, why);
  const missing = PROFILE_FIELDS.filter((f) => f.req && !p[f.k]).map((f) => f.label.toLowerCase());
  if (!school) missing.unshift("school");
  if (!coachLastVal.trim()) missing.push("coach's last name");
  if (!why.trim()) missing.push("why this school");
  const mailto = `mailto:${encodeURIComponent(coachEmailVal.trim())}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.05fr] items-start">
      <div className="grid gap-6">
        <section className="bg-surface border border-line rounded-2xl shadow-card p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold">1. About you</h2>
            <button type="button" onClick={clearProfile} className="text-[13px] text-muted underline min-h-11 px-1">
              Clear
            </button>
          </div>
          <p className="text-[13px] text-muted mt-0.5">Saved only on this device, so you fill it in once.</p>
          <div className="grid sm:grid-cols-2 gap-3 mt-4">
            {PROFILE_FIELDS.map((f) => (
              <label key={f.k} className={`${lbl} ${f.wide ? "sm:col-span-2" : ""}`}>
                {f.label}
                <input
                  className={field}
                  placeholder={f.ph}
                  value={profile?.[f.k] ?? ""}
                  disabled={profile === null}
                  onChange={(e) => saveProfile({ [f.k]: e.target.value })}
                />
              </label>
            ))}
          </div>
        </section>

        <section className="bg-surface border border-line rounded-2xl shadow-card p-5">
          <h2 className="text-lg font-extrabold">2. The school and coach</h2>
          <div className="grid sm:grid-cols-2 gap-3 mt-4">
            <label className={`${lbl} sm:col-span-2`}>
              School
              <select
                className={field}
                value={schoolId}
                onChange={(e) => {
                  setSchoolId(e.target.value);
                  setCoachLast(null);
                  setCoachEmail(null);
                }}
              >
                <option value="">Pick a school</option>
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.school} ({s.division})
                  </option>
                ))}
              </select>
            </label>
            {school && (
              <p className="sm:col-span-2 text-sm bg-blue-soft/60 rounded-xl px-4 py-3">
                Find the head coach or recruiting coordinator on the{" "}
                <a className="font-bold text-blue underline" href={school.staffPageUrl} target="_blank" rel="noopener noreferrer">
                  official staff page ↗
                </a>
                {school.questionnaireUrl && (
                  <>
                    , and fill out the{" "}
                    <a className="font-bold text-blue underline" href={school.questionnaireUrl} target="_blank" rel="noopener noreferrer">
                      recruiting questionnaire ↗
                    </a>
                  </>
                )}
                .
              </p>
            )}
            <label className={lbl}>
              Coach&apos;s last name
              <input className={field} placeholder="From the staff page" value={coachLastVal} onChange={(e) => setCoachLast(e.target.value)} />
            </label>
            <label className={lbl}>
              Coach&apos;s email
              <input
                type="email"
                className={field}
                placeholder="name@school.edu"
                value={coachEmailVal}
                onChange={(e) => setCoachEmail(e.target.value)}
              />
            </label>
            <label className={`${lbl} sm:col-span-2`}>
              Why this school?
              <textarea
                className={`${field} min-h-24 py-2`}
                placeholder="Be specific: a game you watched, how they play, a major you want, the coach's style."
                value={why}
                onChange={(e) => setWhy(e.target.value)}
              />
            </label>
          </div>
        </section>
      </div>

      <section className="bg-surface border border-line rounded-2xl shadow-card overflow-hidden lg:sticky lg:top-20">
        <header className="px-5 py-4 border-b border-line">
          <h2 className="text-lg font-extrabold">3. Your email</h2>
          {missing.length > 0 ? (
            <p className="text-[13px] text-amber-700 dark:text-amber-400 mt-0.5">Still to fill in: {missing.join(", ")}.</p>
          ) : (
            <p className="text-[13px] text-emerald-700 dark:text-emerald-400 mt-0.5">Ready. Read it once more, then send it yourself.</p>
          )}
        </header>
        <div className="p-5">
          <p className={lbl}>Subject</p>
          <p className="mt-1 font-semibold break-words">{subject}</p>
          <p className={`${lbl} mt-4`}>Message</p>
          <pre className="mt-1 whitespace-pre-wrap font-sans text-[15px] leading-relaxed bg-background border border-line rounded-xl p-4">{body}</pre>
          <div className="flex flex-wrap gap-2 mt-4">
            <a href={mailto} className="inline-flex items-center min-h-11 px-4 rounded-xl bg-blue text-white font-bold text-sm">
              Open in my email app
            </a>
            <CopyButton text={subject} label="Copy subject" />
            <CopyButton text={body} label="Copy message" />
            {school && list && (
              <button
                type="button"
                className="inline-flex items-center min-h-11 px-4 rounded-xl border border-line bg-surface font-bold text-sm hover:border-blue/50"
                onClick={() => {
                  myList.add(school.id);
                  myList.update(school.id, {
                    stage: "Contacted",
                    coachName: entry?.coachName || (coachLastVal.trim() ? `Coach ${coachLastVal.trim()}` : undefined),
                    coachEmail: coachEmailVal.trim() || entry?.coachEmail,
                  });
                }}
              >
                {entry?.stage === "Contacted" ? "Marked as contacted" : "Mark as contacted in My list"}
              </button>
            )}
          </div>
          <ul className="mt-5 text-[13px] text-muted grid gap-1.5 list-disc pl-5">
            <li>Send it from your own email, to one coach at a time. Coaches can tell when an email went to fifty schools.</li>
            <li>Copy the coach&apos;s name and email straight from the school&apos;s staff page so they&apos;re spelled right.</li>
            <li>
              Coaches may be limited in when they can reply. Check the{" "}
              <a className="underline" href="https://www.ncaa.org/sports/2018/5/8/division-i-and-ii-recruiting-calendars.aspx" target="_blank" rel="noopener noreferrer">
                NCAA recruiting calendars
              </a>{" "}
              for your sport.
            </li>
          </ul>
          <p className="mt-4 text-[13px]">
            <Link href="/my-list" className="text-blue underline">Go to My list</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
