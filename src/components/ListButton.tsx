"use client";

import { myList, useMyList } from "@/lib/myList";

export function ListButton({ programId, compact = false, onDark = false }: { programId: string; compact?: boolean; onDark?: boolean }) {
  const list = useMyList();
  const saved = !!list?.some((e) => e.programId === programId);
  const idle = onDark ? "bg-white text-ink hover:bg-white/90" : "bg-blue text-white hover:bg-blue/90";
  return (
    <button
      type="button"
      disabled={list === null}
      aria-pressed={saved}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (saved) myList.remove(programId);
        else myList.add(programId);
      }}
      className={`inline-flex items-center gap-1.5 min-h-10 rounded-xl font-bold text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue disabled:opacity-60 ${
        compact ? "px-3.5" : "px-5 min-h-12 text-[15px]"
      } ${saved ? (onDark ? "bg-white/10 text-white border border-white/30" : "bg-blue-soft text-blue") : idle}`}
    >
      {saved ? (
        <>
          <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          On my list
        </>
      ) : (
        <>
          <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true"><path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          {compact ? "Add" : "Add to my list"}
        </>
      )}
    </button>
  );
}
