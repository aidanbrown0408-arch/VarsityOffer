import { Directory } from "@/components/Directory";
import { getPrograms } from "@/lib/data";

export default async function Home() {
  const programs = await getPrograms();
  const coaches = programs.reduce((n, p) => n + p.coaches.length, 0);
  const changes = programs.reduce((n, p) => n + p.staffChanges.length, 0);
  const states = new Set(programs.map((p) => p.state)).size;
  const stats = [
    [programs.length, "programs"],
    [coaches, "coaching staff"],
    [states, "states"],
    [changes, "staff changes tracked"],
  ] as const;

  return (
    <>
      <section className="bg-ink text-white">
        <div className="max-w-[1240px] mx-auto px-[max(4vw,16px)] pt-12 pb-24 sm:pt-16 sm:pb-28 grid gap-10 lg:grid-cols-[1.6fr_1fr] items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-[13px] font-semibold text-white/70 border border-white/15 rounded-full px-3 py-1">
              <span className="size-1.5 rounded-full bg-blue" aria-hidden="true" />
              Men&apos;s soccer · NCAA D1 and D2
            </p>
            <h1 className="mt-5 text-[clamp(34px,4.8vw,58px)] leading-[1.02] font-extrabold tracking-[-0.025em] text-balance">
              Find the right programs.
              <br />
              Reach the right coaches.
            </h1>
            <p className="mt-5 text-white/70 text-[17px] max-w-[52ch]">
              Every coach contact comes from the program&apos;s official athletics site, with the date it was last checked.
              Build your target list and track every conversation in one place.
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-px bg-white/10 rounded-2xl overflow-hidden border border-white/10">
            {stats.map(([n, label]) => (
              <div key={label} className="bg-ink px-5 py-4">
                <dt className="sr-only">{label}</dt>
                <dd className="text-3xl font-extrabold tabular-nums">{n}</dd>
                <dd className="text-[13px] text-white/60 mt-0.5">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <div className="max-w-[1240px] mx-auto px-[max(4vw,16px)] -mt-14 sm:-mt-16">
        <Directory programs={programs} />
      </div>
    </>
  );
}
