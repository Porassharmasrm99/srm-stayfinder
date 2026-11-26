import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { GroupedListing } from "@/components/GroupedListing";
import { EmptyState, ErrorState } from "@/components/States";
import { getCatalogSafe } from "@/lib/properties";
import { byCategory, sortForListing } from "@/lib/propertyMapper";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Independent Houses & Villas for Rent near SRM",
  description: "Independent 1 BHK, 2 BHK, 3 BHK houses and villas for rent near SRM University, Potheri, Chennai.",
  alternates: { canonical: "/independent-houses" },
};

function houseGroup(bhk?: string, roomType?: string): string {
  const t = `${bhk ?? ""} ${roomType ?? ""}`.toLowerCase();
  if (t.includes("villa")) return "Villas";
  const m = t.match(/(\d)\s*bhk/);
  if (m) {
    const n = Number(m[1]);
    return n >= 4 ? "4+ BHK" : `${n} BHK`;
  }
  return "Other houses";
}

export default async function IndependentHousesPage() {
  const { catalog, error } = await getCatalogSafe();
  const houses = catalog ? sortForListing(byCategory(catalog.properties, "Independent House")) : [];
  const order = ["1 BHK", "2 BHK", "3 BHK", "4+ BHK", "Villas", "Other houses"];
  const groups = order.map((title) => ({ title, properties: houses.filter((p) => houseGroup(p.bhk, p.roomType) === title) }));

  return (
    <>
      <PageHeader
        title="Independent Houses"
        description="Independent 1 BHK, 2 BHK, 3 BHK houses, and villas near SRM."
        crumbs={[{ href: "/", label: "Home" }, { label: "Independent Houses" }]}
      />
      <div className="container-page section">
        {error ? (
          <ErrorState />
        ) : houses.length ? (
          <GroupedListing groups={groups} />
        ) : (
          <EmptyState title="No independent houses are available right now.">Please check back soon.</EmptyState>
        )}
      </div>
    </>
  );
}
