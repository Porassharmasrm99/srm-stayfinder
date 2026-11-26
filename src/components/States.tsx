import type { ReactNode } from "react";
import Link from "next/link";
import { AlertTriangle, Home, SearchX } from "lucide-react";

export function LoadingState({ label = "Loading properties…" }: { label?: string }) {
  return (
    <div className="container-page section" role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      <div className="h-8 w-56 animate-pulse rounded-lg bg-navy-100" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="card overflow-hidden">
            <div className="aspect-[4/3] animate-pulse bg-navy-50" />
            <div className="space-y-3 p-5">
              <div className="h-5 w-3/4 animate-pulse rounded bg-navy-100" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-navy-50" />
              <div className="h-9 w-full animate-pulse rounded-xl bg-navy-50" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ErrorState({
  title = "Property information is temporarily unavailable. Please try again later.",
  detail,
  action,
}: {
  title?: string;
  detail?: string;
  action?: ReactNode;
}) {
  return (
    <div className="container-page section">
      <div className="card mx-auto max-w-xl p-8 text-center" role="alert">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <AlertTriangle className="h-6 w-6" aria-hidden />
        </span>
        <h2 className="mt-4 text-lg font-semibold text-navy-950">{title}</h2>
        {detail && <p className="mt-2 text-sm text-navy-600">{detail}</p>}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {action}
          <Link href="/" className="btn-secondary">
            <Home className="h-4 w-4" aria-hidden /> Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-navy-200 bg-sky-50 p-8 text-center">
      <SearchX className="mx-auto h-8 w-8 text-navy-400" aria-hidden />
      <p className="mt-3 font-semibold text-navy-900">{title}</p>
      {children && <div className="mt-2 text-sm text-navy-600">{children}</div>}
    </div>
  );
}
