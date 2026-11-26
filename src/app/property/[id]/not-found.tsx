import Link from "next/link";
import { SearchX } from "lucide-react";

export default function PropertyNotFound() {
  return (
    <div className="container-page section">
      <div className="card mx-auto max-w-xl p-8 text-center">
        <SearchX className="mx-auto h-10 w-10 text-navy-400" aria-hidden />
        <p className="mt-3 text-sm font-semibold uppercase tracking-wider text-navy-500">404</p>
        <h1 className="mt-1 text-2xl font-bold text-navy-950">Property not found</h1>
        <p className="mt-2 text-navy-600">
          This property may have been removed or the link may be incorrect. Browse the properties that are available now.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/societies" className="btn-primary">Societies</Link>
          <Link href="/pgs" className="btn-secondary">PGs</Link>
          <Link href="/independent-houses" className="btn-secondary">Independent Houses</Link>
        </div>
      </div>
    </div>
  );
}
