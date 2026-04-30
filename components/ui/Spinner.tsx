'use client';

export default function Spinner({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size} height={size}
      viewBox="0 0 24 24" fill="none"
      className="animate-spin"
      aria-label="Loading"
    >
      <circle cx="12" cy="12" r="10" stroke="#e0dbd3" strokeWidth="3" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke="#1a2e4a" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
