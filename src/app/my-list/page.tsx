import type { Metadata } from "next";
import { MyListBoard } from "@/components/MyListBoard";
import { getPrograms } from "@/lib/data";

export const metadata: Metadata = { title: "My list · VarsityOffer" };

export default async function MyListPage() {
  const programs = await getPrograms();
  return (
    <>
      <section className="bg-ink text-white">
        <div className="max-w-[1240px] mx-auto px-[max(4vw,16px)] pt-10 pb-20">
          <h1 className="text-[clamp(30px,4.5vw,48px)] leading-[1.05] font-extrabold tracking-[-0.02em]">My list</h1>
          <p className="text-white/70 mt-3 max-w-[60ch]">
            Your target schools and where each one stands. Saved only in this browser on this device. Nothing about you is
            sent to VarsityOffer.
          </p>
        </div>
      </section>
      <div className="max-w-[1240px] mx-auto px-[max(4vw,16px)] -mt-12">
        <MyListBoard programs={programs} />
      </div>
    </>
  );
}
