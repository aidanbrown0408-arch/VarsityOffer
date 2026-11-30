import { Directory } from "@/components/Directory";
import { getPrograms } from "@/lib/data";

export default async function Home() {
  const programs = await getPrograms();
  return (
    <>
      <h1 className="text-[clamp(28px,4vw,40px)] leading-[1.05] font-extrabold text-balance">
        Find the right programs. Reach the right coaches.
      </h1>
      <p className="text-muted mt-2 mb-5 max-w-[70ch]">
        Men&apos;s soccer, NCAA D1 and D2. Every contact links to its official source and shows when it was last checked.
      </p>
      <Directory programs={programs} />
    </>
  );
}
