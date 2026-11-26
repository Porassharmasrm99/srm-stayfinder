import Link from "next/link";
import { BedDouble, MapPin, Ruler, Sofa, Users } from "lucide-react";
import type { Property } from "@/types/property";
import { formatRent } from "@/lib/format";
import { unitLabel } from "@/lib/propertyMapper";
import { propertyPath } from "@/lib/site";
import { CloudImage } from "./CloudImage";

export function PropertyCard({ property, priority = false }: { property: Property; priority?: boolean }) {
  const href = propertyPath(property.id);
  const unit = unitLabel(property);
  const place = property.category === "Society" ? property.societyName : property.location;

  return (
    <article className="card group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-card-hover">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden bg-navy-50" tabIndex={-1} aria-hidden>
        <CloudImage src={property.images[0]} alt={property.name} aspect={4 / 3} priority={priority} />
        <span className="absolute left-3 top-3 rounded-lg bg-white/95 px-2 py-1 text-xs font-semibold text-navy-800 shadow-sm">
          {property.id}
        </span>
        {property.pgType && (
          <span className="absolute right-3 top-3 rounded-lg bg-navy-900/90 px-2 py-1 text-xs font-semibold text-white">
            {property.pgType}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold leading-snug text-navy-950">
          <Link href={href} className="hover:underline">
            {property.name}
          </Link>
        </h3>
        {place && (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-navy-600">
            <MapPin className="h-4 w-4 shrink-0" aria-hidden /> {place}
          </p>
        )}

        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Key details">
          {unit && (
            <li className="chip">
              <BedDouble className="h-3.5 w-3.5" aria-hidden /> {unit}
            </li>
          )}
          {property.furnishing && (
            <li className="chip">
              <Sofa className="h-3.5 w-3.5" aria-hidden /> {property.furnishing}
            </li>
          )}
          {property.builtUpArea && (
            <li className="chip">
              <Ruler className="h-3.5 w-3.5" aria-hidden /> {property.builtUpArea}
            </li>
          )}
          {property.block && <li className="chip">{property.block}</li>}
          {property.pgType && (
            <li className="chip">
              <Users className="h-3.5 w-3.5" aria-hidden /> {property.pgType}
            </li>
          )}
        </ul>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <p>
            <span className="text-xl font-extrabold text-navy-950">{formatRent(property.rent)}</span>
            <span className="text-sm text-navy-600">/month</span>
          </p>
          <Link href={href} className="btn-primary px-4 py-2.5" aria-label={`View details of ${property.name} (${property.id})`}>
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}

export function PropertyGrid({ properties, priorityCount = 0 }: { properties: Property[]; priorityCount?: number }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {properties.map((p, i) => (
        <li key={p.id}>
          <PropertyCard property={p} priority={i < priorityCount} />
        </li>
      ))}
    </ul>
  );
}
