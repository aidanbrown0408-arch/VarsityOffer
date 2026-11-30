import type { Metadata } from "next";
import { Suspense } from "react";
import { EmailWriter } from "@/components/EmailWriter";
import { getPrograms } from "@/lib/data";

export const metadata: Metadata = { title: "Coach email writer · VarsityOffer" };

export default async function EmailPage() {
  const programs = await getPrograms();
  const schools = programs.map((p) => ({
    id: p.id,
    school: p.school,
    division: p.division,
    staffPageUrl: p.staffPageUrl,
    questionnaireUrl: p.questionnaireUrl,
  }));
  return (
    <>
      <section className="bg-ink text-white">
        <div className="max-w-[1240px] mx-auto px-[max(4vw,16px)] pt-10 pb-20">
          <h1 className="text-[clamp(30px,4.5vw,48px)] leading-[1.05] font-extrabold tracking-[-0.02em]">Coach email writer</h1>
          <p className="text-white/70 mt-3 max-w-[62ch]">
            Write a short, personal first email to a college coach. You send it yourself, from your own email, one coach at a
            time. Nothing you type here is sent to VarsityOffer.
          </p>
        </div>
      </section>
      <div className="max-w-[1240px] mx-auto px-[max(4vw,16px)] -mt-12">
        <Suspense fallback={<div className="bg-surface border border-line rounded-2xl shadow-card p-6 text-muted">Loading…</div>}>
          <EmailWriter schools={schools} />
        </Suspense>
      </div>
    </>
  );
}
