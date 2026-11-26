import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { GroupedListing } from "@/components/GroupedListing";
import { EmptyState, ErrorState } from "@/components/States";
import { getCatalogSafe } from "@/lib/properties";
import { byCategory, sortForListing } from "@/lib/propertyMapper";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "PG Accommodation near SRM University, Potheri",
  description: "Boys, girls and co-living PGs near SRM University, Potheri – single and shared rooms with rent, facilities and photos.",
  alternates: { canonical: "/pgs" },
};

function pgGroup(pgType?: string): string {
  const t = (pgType ?? "").toLowerCase();
  if (t.startsWith("boy") || t === "male" || t === "gents") return "Boys PG";
  if (t.startsWith("girl") || t === "female" || t === "ladies") return "Girls PG";
  if (t.includes("co")) return "Co-living";
  return "Other PGs";
}

export default async function PgsPage() {
  const { catalog, error } = await getCatalogSafe();
  const pgs = catalog ? sortForListing(byCategory(catalog.properties, "PG")) : [];
  const order = ["Boys PG", "Girls PG", "Co-living", "Other PGs"];
  const groups = order.map((title) => ({ title, properties: pgs.filter((p) => pgGroup(p.pgType) === title) }));

  return (
    <>
      <PageHeader
        title="PG Accommodations"
        description="Comfortable PG accommodations for students and working professionals near SRM."
        crumbs={[{ href: "/", label: "Home" }, { label: "PGs" }]}
      />
      <div className="container-page section">
        {error ? (
          <ErrorState />
        ) : pgs.length ? (
          <GroupedListing groups={groups} />
        ) : (
          <EmptyState title="No PGs are available right now.">New PGs are added regularly – please check back soon.</EmptyState>
        )}
      </div>
    </>
  );
}
