import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { FreshnessBadge } from "@/components/FreshnessBadge";
import { ListButton } from "@/components/ListButton";
import { DivisionPill, Monogram } from "@/components/ui";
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
              [p.questionnaireUrl ? "Yes" : "–", "online questionnaire"],
              [p.campUrl ? "Yes" : "–", "camps listed"],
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
            <h2 className="text-lg font-extrabold">How to reach the coaches</h2>
            <FreshnessBadge lastChecked={p.lastChecked} verifiedBy={p.verifiedBy} />
          </header>
          <ol className="divide-y divide-line">
            {[
              {
                t: "Open the official staff page",
                d: "Coach names and emails are kept up to date by the school. Look for the head coach or the recruiting coordinator.",
                a: <a href={p.staffPageUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-11 px-4 rounded-xl bg-ink text-white dark:bg-white dark:text-ink font-bold text-sm">Open staff page ↗</a>,
              },
              {
                t: p.questionnaireUrl ? "Fill out the recruiting questionnaire" : "Save the coach to your list",
                d: p.questionnaireUrl
                  ? "Coaches use it to keep track of interested players. Do it before you email."
                  : "Add this school to My list and type in the coach you picked. It stays on your device.",
                a: p.questionnaireUrl ? (
                  <a href={p.questionnaireUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-11 px-4 rounded-xl border border-line font-bold text-sm hover:border-blue/50">Open questionnaire ↗</a>
                ) : (
                  <ListButton programId={p.id} />
                ),
              },
              {
                t: "Write a personal email",
                d: "Our email writer builds a short, specific first email. You copy it and send it from your own email, one coach at a time.",
                a: <Link href={`/email?school=${p.id}`} className="inline-flex items-center min-h-11 px-4 rounded-xl bg-blue text-white font-bold text-sm">Write email</Link>,
              },
            ].map((s, i) => (
              <li key={s.t} className="px-5 py-5 flex gap-4 items-start">
                <span aria-hidden="true" className="shrink-0 grid place-items-center size-9 rounded-full bg-blue-soft text-blue font-extrabold">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold">{s.t}</p>
                  <p className="text-sm text-muted mt-0.5 max-w-[60ch]">{s.d}</p>
                  <div className="mt-3">{s.a}</div>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <aside className="grid gap-6">
          <section className="bg-surface border border-line rounded-2xl shadow-card p-5">
            <h2 className="text-lg font-extrabold mb-3">Official links</h2>
            <div className="grid gap-2.5">
              <ExtLink href={p.staffPageUrl} label="Official staff page" sub={host(p.staffPageUrl)} />
              {p.questionnaireUrl && <ExtLink href={p.questionnaireUrl} label="Recruiting questionnaire" sub={host(p.questionnaireUrl)} />}
              {p.campUrl && <ExtLink href={p.campUrl} label="Camps and ID clinics" sub={host(p.campUrl)} />}
              {p.recordSourceUrl && <ExtLink href={p.recordSourceUrl} label="Conference standings" sub={host(p.recordSourceUrl)} />}
            </div>
          </section>

          {p.notes && (
            <section className="rounded-2xl border border-amber-300/60 bg-amber-50 dark:bg-amber-950/30 p-5">
              <h2 className="font-extrabold text-sm">Note</h2>
              <p className="text-sm mt-1 text-muted">{p.notes}</p>
            </section>
          )}
        </aside>
      </div>
    </article>
  );
}
