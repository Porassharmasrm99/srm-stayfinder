import Link from "next/link";
import { Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-page section">
      <div className="card mx-auto max-w-xl p-8 text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-navy-500">404</p>
        <h1 className="mt-1 text-2xl font-bold text-navy-950">Page not found</h1>
        <p className="mt-2 text-navy-600">The page you are looking for doesn&apos;t exist or has moved.</p>
        <Link href="/" className="btn-primary mt-6">
          <Home className="h-4 w-4" aria-hidden /> Go to home page
        </Link>
      </div>
    </div>
  );
}
