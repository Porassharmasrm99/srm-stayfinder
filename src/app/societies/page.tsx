import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, MapPin } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { CloudImage } from "@/components/CloudImage";
import { EmptyState, ErrorState } from "@/components/States";
import { getCatalogSafe } from "@/lib/properties";
import { bySociety } from "@/lib/propertyMapper";
import { societyPath } from "@/lib/site";
import { formatRent } from "@/lib/format";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Residential Societies near SRM Potheri",
  description:
    "Flats for rent in residential societies near SRM University, Potheri – Abode Valley, Estancia, VGN Southern Avenue, Aishwarya, Travancore and more.",
  alternates: { canonical: "/societies" },
};

export default async function SocietiesPage() {
  const { catalog, error } = await getCatalogSafe();

  return (
    <>
      <PageHeader
        title="Societies"
        description="Apartments and flats in residential societies near SRM. Select a society to see all available flats."
        crumbs={[{ href: "/", label: "Home" }, { label: "Societies" }]}
      />
      {error || !catalog ? (
        <ErrorState />
      ) : (
        <div className="container-page section">
          {catalog.societies.length === 0 ? (
            <EmptyState title="No societies listed yet." />
          ) : (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {catalog.societies.map((s) => {
                const flats = bySociety(catalog.properties, s.slug);
                const minRent = flats.length ? Math.min(...flats.map((f) => f.rent)) : null;
                const image = s.imageUrl ?? flats.find((f) => f.images.length)?.images[0];
                return (
                  <li key={s.slug}>
                    <Link href={societyPath(s.slug)} className="card group flex h-full flex-col overflow-hidden hover:shadow-card-hover">
                      <div className="aspect-[16/10] overflow-hidden bg-navy-50">
                        <CloudImage src={image} alt={s.name} aspect={16 / 10} />
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <h2 className="flex items-center gap-2 text-lg font-bold text-navy-950">
                          <Building2 className="h-5 w-5 text-navy-500" aria-hidden /> {s.name}
                        </h2>
                        {s.location && (
                          <p className="mt-1 flex items-center gap-1.5 text-sm text-navy-600">
                            <MapPin className="h-4 w-4" aria-hidden /> {s.location}
                          </p>
                        )}
                        <p className="mt-3 flex-1 text-sm text-navy-700">
                          {flats.length
                            ? `${flats.length} flat${flats.length > 1 ? "s" : ""} available${minRent ? ` · from ${formatRent(minRent)}/month` : ""}`
                            : "No flats available right now"}
                        </p>
                        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 group-hover:text-navy-950">
                          View flats <ArrowRight className="h-4 w-4" aria-hidden />
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </>
  );
}
