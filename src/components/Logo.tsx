export function Mark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden="true">
      <rect x="1" y="1" width="11" height="11" rx="2" fill="#fff" />
      <rect x="14" y="1" width="11" height="11" rx="2" fill="#fff" />
      <rect x="1" y="14" width="11" height="11" rx="2" fill="#fff" />
      <rect x="14.75" y="14.75" width="9.5" height="9.5" rx="2" fill="none" stroke="#2563EB" strokeWidth="1.5" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2.5 font-extrabold text-[19px] tracking-[-0.01em]">
      <Mark />
      VarsityOffer
    </span>
  );
}
