"use client";

import { myList, useMyList } from "@/lib/myList";

export function ListButton({ programId, compact = false }: { programId: string; compact?: boolean }) {
  const list = useMyList();
  const saved = !!list?.some((e) => e.programId === programId);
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
      className={`min-h-11 rounded-[10px] font-bold text-sm border-[1.5px] focus-visible:outline-3 focus-visible:outline-blue ${
        compact ? "px-3" : "px-4"
      } ${saved ? "bg-blue border-blue text-white" : "bg-background border-line hover:border-blue"}`}
    >
      {saved ? "✓ On my list" : "+ Add to my list"}
    </button>
  );
}
