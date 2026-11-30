import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { FreshnessBadge } from "@/components/FreshnessBadge";
import { ListButton } from "@/components/ListButton";
import { DivisionPill, Initials, Monogram } from "@/components/ui";
import { getProgram, getPrograms } from "@/lib/data";

export async function generateStaticParams() {
  const programs = await getPrograms();
  return programs.map((p) => ({ id: p.id }));
}

export async function generateMetadata(props: PageProps<"/programs/[id]">): Promise<Metadata> {
  const { id } = await props.params;
  const p = await getProgram(id);
  return { title: p ? `${p.school} men's soccer · VarsityOffer` : "VarsityOffer" };
}

const emailNote = {
  team_inbox: "Shared team inbox",
  check: "Unusual address, double-check",
  personal_work: "",
  not_published: "",
} as const;

function ExtLink({ href, label, sub }: { href: string; label: string; sub: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-between gap-3 rounded-xl border border-line px-4 py-3 hover:border-blue/50 hover:bg-blue-soft/40 transition-colors"
    >
      <span>
        <span className="block font-bold text-[15px]">{label}</span>
        <span className="block text-[12.5px] text-muted">{sub}</span>
      </span>
      <svg viewBox="0 0 16 16" className="size-4 text-muted shrink-0" aria-hidden="true">
        <path d="M6 3h7v7M13 3 4 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}

const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
};

export default async function ProgramPage(props: PageProps<"/programs/[id]">) {
  const { id } = await props.params;
  const p = await getProgram(id);
  if (!p) notFound();
  const withEmail = p.coaches.filter((c) => c.email).length;

  return (
    <article>
      <section className="bg-ink text-white">
        <div className="max-w-[1240px] mx-auto px-[max(4vw,16px)] pt-8 pb-10">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-white/70 hover:text-white min-h-11">
            <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            All programs
          </Link>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
            <div className="flex items-center gap-4">
              <Monogram name={p.school} size="lg" />
              <div>
                <div className="flex items-center gap-2"><DivisionPill division={p.division} onDark /><span className="text-white/70 text-sm">Men&apos;s soccer</span></div>
                <h1 className="mt-1.5 text-[clamp(30px,4.5vw,48px)] leading-[1.05] font-extrabold tracking-[-0.02em] text-balance">{p.school}</h1>
                <p className="text-white/70 mt-1">{p.conference} · {p.city}, {p.state}</p>
              </div>
            </div>
            <ListButton programId={p.id} onDark />
          </div>
          <dl className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/10 rounded-2xl overflow-hidden border border-white/10">
            {[
              [p.record ?? "–", "2026 overall"],
              [p.conferenceRecord ?? "–", "2026 conference"],
              [String(p.coaches.length), "coaching staff"],
              [String(withEmail), "with published email"],
            ].map(([v, l]) => (
              <div key={l} className="bg-ink px-5 py-4">
                <dd className="text-2xl font-extrabold tabular-nums">{v}</dd>
                <dt className="text-[13px] text-white/60">{l}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="max-w-[1240px] mx-auto px-[max(4vw,16px)] mt-8 grid gap-6 lg:grid-cols-[1fr_360px] items-start">
        <section className="bg-surface border border-line rounded-2xl shadow-card overflow-hidden">
          <header className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 border-b border-line">
            <h2 className="text-lg font-extrabold">Coaching staff</h2>
            <FreshnessBadge lastChecked={p.lastChecked} verifiedBy={p.verifiedBy} />
          </header>
          <ul className="divide-y divide-line">
            {p.coaches.map((c) => (
              <li key={c.name} className="px-5 py-4 flex gap-3.5 items-start">
                <Initials name={c.name} />
                <div className="min-w-0 flex-1 grid gap-1 sm:grid-cols-[1fr_1.2fr] sm:gap-4">
                  <div>
                    <p className="font-bold flex flex-wrap items-center gap-2">
                      {c.name}
                      {c.isRecruitingContact && (
                        <span className="text-[11.5px] font-bold px-2 py-0.5 rounded-full bg-blue text-white">Start here</span>
                      )}
                    </p>
                    <p className="text-sm text-muted">{c.role}</p>
                  </div>
                  <div className="text-sm">
                    {c.email ? (
                      <p className="font-semibold break-all">{c.email}</p>
                    ) : (
                      <p className="text-muted italic">Email not published</p>
                    )}
                    {emailNote[c.emailType] && <p className="text-[12.5px] text-amber-700 dark:text-amber-400">{emailNote[c.emailType]}</p>}
                    {c.phone && <p className="text-muted tabular-nums">{c.phone}</p>}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <aside className="grid gap-6">
          <section className="bg-surface border border-line rounded-2xl shadow-card p-5">
            <h2 className="text-lg font-extrabold mb-3">How to reach this program</h2>
            <div className="grid gap-2.5">
              <ExtLink href={p.staffPageUrl} label="Official staff page" sub={host(p.staffPageUrl)} />
              {p.questionnaireUrl && <ExtLink href={p.questionnaireUrl} label="Recruiting questionnaire" sub={host(p.questionnaireUrl)} />}
              {p.campUrl && <ExtLink href={p.campUrl} label="Camps and ID clinics" sub={host(p.campUrl)} />}
              {p.recordSourceUrl && <ExtLink href={p.recordSourceUrl} label="Conference standings" sub={host(p.recordSourceUrl)} />}
            </div>
          </section>

          {p.staffChanges.length > 0 && (
            <section className="bg-surface border border-line rounded-2xl shadow-card p-5">
              <h2 className="text-lg font-extrabold mb-3">Recent staff changes</h2>
              <ol className="relative border-l-2 border-blue/30 ml-1.5 grid gap-4">
                {p.staffChanges.map((s) => (
                  <li key={s.date + s.summary} className="pl-4 relative">
                    <span className="absolute -left-[7px] top-1.5 size-3 rounded-full bg-blue ring-4 ring-surface" aria-hidden="true" />
                    <p className="text-[12.5px] font-bold text-blue">{s.date}</p>
                    <p className="text-sm mt-0.5">{s.summary}</p>
                    <a className="text-[12.5px] text-muted underline" href={s.sourceUrl} target="_blank" rel="noopener noreferrer">Source</a>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {p.notes && (
            <section className="rounded-2xl border border-amber-300/60 bg-amber-50 dark:bg-amber-950/30 p-5">
              <h2 className="font-extrabold text-sm">Data note</h2>
              <p className="text-sm mt-1 text-muted">{p.notes}</p>
            </section>
          )}
        </aside>
      </div>
    </article>
  );
}
