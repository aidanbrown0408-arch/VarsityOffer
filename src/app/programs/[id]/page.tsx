import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { FreshnessBadge } from "@/components/FreshnessBadge";
import { ListButton } from "@/components/ListButton";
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
  team_inbox: "Team inbox",
  check: "Check this address",
  personal_work: "",
  not_published: "",
} as const;

export default async function ProgramPage(props: PageProps<"/programs/[id]">) {
  const { id } = await props.params;
  const p = await getProgram(id);
  if (!p) notFound();

  return (
    <article>
      <Link href="/" className="text-blue text-sm">
        ← All programs
      </Link>
      <h1 className="text-[clamp(28px,4vw,44px)] leading-[1.05] font-extrabold mt-3 text-balance">{p.school}</h1>
      <p className="text-muted">
        Men&apos;s soccer · {p.division} · {p.conference} · {p.city}, {p.state}
      </p>
      <div className="flex flex-wrap gap-2 my-4">
        {p.record && (
          <span className="text-[13px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-soft">
            2026 record {p.record}
            {p.conferenceRecord ? ` (${p.conferenceRecord} conf)` : ""}
          </span>
        )}
        <FreshnessBadge lastChecked={p.lastChecked} verifiedBy={p.verifiedBy} />
      </div>
      <ListButton programId={p.id} />

      <h2 className="text-xl font-extrabold mt-6 mb-2">Coaching staff</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="text-left border-b border-line">
              <th className="py-2 pr-4">Coach</th>
              <th className="py-2 pr-4">Role</th>
              <th className="py-2 pr-4">Email</th>
              <th className="py-2">Phone</th>
            </tr>
          </thead>
          <tbody>
            {p.coaches.map((c) => (
              <tr key={c.name} className="border-b border-line align-top">
                <td className="py-2 pr-4 font-semibold">
                  {c.name}
                  {c.isRecruitingContact && (
                    <span className="ml-2 text-[12px] font-semibold px-2 py-0.5 rounded-full bg-blue text-white whitespace-nowrap">
                      Start here
                    </span>
                  )}
                </td>
                <td className="py-2 pr-4 text-muted">{c.role}</td>
                <td className="py-2 pr-4 break-all">
                  {c.email ?? <span className="text-muted italic">Not published</span>}
                  {emailNote[c.emailType] && <span className="block text-[12px] text-amber-700">{emailNote[c.emailType]}</span>}
                </td>
                <td className="py-2 whitespace-nowrap">{c.phone ?? ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="text-xl font-extrabold mt-6 mb-2">How to reach this program</h2>
      <ul className="flex flex-wrap gap-4 text-sm">
        <li><a className="text-blue underline" href={p.staffPageUrl}>Official staff page</a></li>
        {p.questionnaireUrl && <li><a className="text-blue underline" href={p.questionnaireUrl}>Recruiting questionnaire</a></li>}
        {p.campUrl && <li><a className="text-blue underline" href={p.campUrl}>Camps and ID clinics</a></li>}
        {p.recordSourceUrl && <li><a className="text-blue underline" href={p.recordSourceUrl}>Standings</a></li>}
      </ul>

      {p.staffChanges.length > 0 && (
        <>
          <h2 className="text-xl font-extrabold mt-6 mb-2">Recent staff changes</h2>
          <ul className="text-sm space-y-1">
            {p.staffChanges.map((s) => (
              <li key={s.date + s.summary}>
                <span className="font-semibold">{s.date}</span> · {s.summary}{" "}
                <a className="text-blue underline" href={s.sourceUrl}>Source</a>
              </li>
            ))}
          </ul>
        </>
      )}

      {p.notes && <p className="text-sm text-muted mt-6 border-l-[3px] border-line pl-3">{p.notes}</p>}
    </article>
  );
}
