import Link from "next/link";

export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#0d2140" />
      <path d="M14 31 L32 16 L50 31" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M19 28 V48 H45 V28" fill="none" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="32" cy="37" r="5" fill="#22c55e" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="SRM StayFinder – home">
      <LogoMark />
      <span className={`text-lg font-extrabold tracking-tight ${light ? "text-white" : "text-navy-950"}`}>
        SRM <span className={light ? "text-navy-200" : "text-navy-600"}>StayFinder</span>
      </span>
    </Link>
  );
}
