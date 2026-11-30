export function DivisionPill({ division, onDark = false }: { division: "D1" | "D2"; onDark?: boolean }) {
  return (
    <span
      className={`inline-flex items-center h-6 px-2 rounded-md text-[12px] font-extrabold tracking-wide ${
        division === "D1" ? (onDark ? "bg-white text-ink" : "bg-ink text-white dark:bg-white dark:text-ink") : "bg-blue text-white"
      }`}
    >
      {division}
    </span>
  );
}

export function Monogram({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  const abbr = name.match(/\(([A-Z]{2,5})\)/)?.[1];
  const clean = name.replace(/\(.*?\)/g, "").trim();
  const words = clean.split(/\s+/).filter((w) => /^[A-Z]/.test(w));
  const letters = abbr ?? ((clean.length <= 4 ? clean : words.length > 1 ? words.slice(0, 2).map((w) => w[0]).join("") : clean.slice(0, 2)) || clean.slice(0, 2));
  return (
    <span
      aria-hidden="true"
      className={`shrink-0 grid place-items-center rounded-xl bg-blue-soft text-blue font-extrabold ${
        size === "lg" ? "size-16 text-xl" : "size-11 text-[15px]"
      }`}
    >
      {letters.toUpperCase()}
    </span>
  );
}

export function Initials({ name }: { name: string }) {
  const parts = name.split(/\s+/);
  return (
    <span aria-hidden="true" className="shrink-0 grid place-items-center size-9 rounded-full bg-background border border-line text-[12px] font-bold">
      {(parts[0]?.[0] ?? "") + (parts[parts.length - 1]?.[0] ?? "")}
    </span>
  );
}
