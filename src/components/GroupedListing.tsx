import type { Property } from "@/types/property";
import { PropertyGrid } from "./PropertyCard";

export interface ListingGroup {
  title: string;
  properties: Property[];
}

/**
 * Simple grouped sections (e.g. "Boys PG", "2 BHK") with jump links –
 * a lightweight alternative to filters that keeps the catalogue simple.
 */
export function GroupedListing({ groups }: { groups: ListingGroup[] }) {
  const visible = groups.filter((g) => g.properties.length > 0);
  const idFor = (title: string) => `group-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  let rendered = 0;

  return (
    <div>
      {visible.length > 1 && (
        <nav aria-label="Jump to section" className="mb-8 flex flex-wrap gap-2">
          {visible.map((g) => (
            <a key={g.title} href={`#${idFor(g.title)}`} className="chip px-3 py-1.5 text-sm hover:bg-navy-100">
              {g.title} <span className="text-navy-500">({g.properties.length})</span>
            </a>
          ))}
        </nav>
      )}
      <div className="space-y-12">
        {visible.map((g) => {
          const priority = rendered === 0 ? 3 : 0;
          rendered += 1;
          return (
            <section key={g.title} id={idFor(g.title)} className="scroll-mt-20" aria-labelledby={`${idFor(g.title)}-title`}>
              <h2 id={`${idFor(g.title)}-title`} className="text-xl font-bold text-navy-950">
                {g.title}
              </h2>
              <div className="mt-5">
                <PropertyGrid properties={g.properties} priorityCount={priority} />
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
