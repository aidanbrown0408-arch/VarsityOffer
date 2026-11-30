import type { Metadata } from "next";
import { MyListBoard } from "@/components/MyListBoard";
import { getPrograms } from "@/lib/data";

export const metadata: Metadata = { title: "My list · VarsityOffer" };

export default async function MyListPage() {
  const programs = await getPrograms();
  return (
    <>
      <h1 className="text-[clamp(28px,4vw,40px)] leading-[1.05] font-extrabold text-balance">My list</h1>
      <p className="text-muted mt-2 mb-5 max-w-[70ch]">
        Your target schools and where each one stands. Saved only in this browser on this device; nothing about you is
        sent to VarsityOffer.
      </p>
      <MyListBoard programs={programs} />
    </>
  );
}
