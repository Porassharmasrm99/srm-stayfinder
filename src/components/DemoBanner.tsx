import { Info } from "lucide-react";

/** Shown on every page while built-in demonstration data is in use. */
export function DemoBanner() {
  return (
    <div className="bg-amber-50 text-amber-900">
      <p className="container-page flex items-start gap-2 py-2 text-xs sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <span>
          <strong>Demo data:</strong> listings, rents and availability shown here are sample records for testing only – not real
          properties. Connect Google Sheets to show live listings.
        </span>
      </p>
    </div>
  );
}
