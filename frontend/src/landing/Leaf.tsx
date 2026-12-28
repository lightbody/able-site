/** Able's mark. */
export function Leaf() {
  return (
    <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 2c6 5 9 10 9 15a9 9 0 0 1-18 0c0-5 3-10 9-15Z" fill="currentColor" />
      <path
        d="M16 9v19M16 16l-4-3M16 21l5-4"
        stroke="var(--mark-vein)"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
