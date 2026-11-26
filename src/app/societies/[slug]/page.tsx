import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ExternalLink, MapPin, MessageCircle } from "lucide-react";
import { Breadcrumbs } from "@/components/PageHeader";
import { CloudImage } from "@/components/CloudImage";
import { PropertyGrid } from "@/components/PropertyCard";
import { EmptyState, ErrorState } from "@/components/States";
import { findSociety, getCatalogSafe } from "@/lib/properties";
import { bySociety, sortForListing } from "@/lib/propertyMapper";
import { ogImage } from "@/lib/cloudinary";
import { DEFAULT_OG_IMAGE, societyPath } from "@/lib/site";

export const revalidate = 300;
export const dynamicParams = true;

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const { catalog } = await getCatalogSafe();
  return (catalog?.societies ?? []).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const { catalog } = await getCatalogSafe();
  const society = catalog ? findSociety(catalog, slug) : undefined;
  if (!society) return { title: "Society not found" };
  const flats = bySociety(catalog!.properties, society.slug);
  const image = society.imageUrl ?? flats.find((f) => f.images.length)?.images[0];
  const description =
    `Flats for rent in ${society.name}${society.location ? `, ${society.location}` : ""} near SRM University. ` +
    `${flats.length} available flat${flats.length === 1 ? "" : "s"} with photos, rent and details.`;
  return {
    title: `Flats for Rent in ${society.name}, Potheri`,
    description,
    alternates: { canonical: societyPath(society.slug) },
    openGraph: { title: `Flats for Rent in ${society.name}`, description, url: societyPath(society.slug), images: [image ? ogImage(image) : DEFAULT_OG_IMAGE] },
  };
}

export default async function SocietyPage({ params }: Params) {
  const { slug } = await params;
  const { catalog, error } = await getCatalogSafe();
  if (error || !catalog) return <ErrorState />;

  const society = findSociety(catalog, slug);
  if (!society) notFound();

  const flats = sortForListing(bySociety(catalog.properties, society.slug));
  const banner = society.imageUrl ?? flats.find((f) => f.images.length)?.images[0];

  return (
    <>
      <section className="bg-sky-100">
        <div className="container-page py-8 sm:py-10">
          <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/societies", label: "Societies" }, { label: society.name }]} />
          <div className="mt-5 grid items-center gap-8 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <h1 className="text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">{society.name}</h1>
              {society.location && (
                <p className="mt-2 flex items-center gap-1.5 text-navy-700">
                  <MapPin className="h-4 w-4" aria-hidden /> {society.location}
                </p>
              )}
              {society.description && <p className="mt-4 max-w-2xl leading-7 text-navy-800">{society.description}</p>}
              {society.mapUrl && (
                <a href={society.mapUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary mt-5">
                  <MapPin className="h-4 w-4" aria-hidden /> View on map <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </a>
              )}
            </div>
            <div className="lg:col-span-2">
              <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-navy-50 shadow-card">
                <CloudImage src={banner} alt={`${society.name} society`} aspect={16 / 10} priority sizes="(min-width: 1024px) 40vw, 100vw" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {society.amenities.length > 0 && (
        <section className="container-page pt-10" aria-labelledby="amenities-title">
          <h2 id="amenities-title" className="text-xl font-bold text-navy-950">
            Society amenities
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {society.amenities.map((a) => (
              <li key={a} className="chip bg-sky-100 px-3 py-1.5 text-sm">
                <CheckCircle2 className="h-4 w-4 text-whatsapp" aria-hidden /> {a}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="container-page section" aria-labelledby="flats-title">
        <h2 id="flats-title" className="section-title">
          Available flats in {society.name}
          <span className="ml-2 align-middle text-base font-medium text-navy-500">({flats.length})</span>
        </h2>
        <div className="mt-8">
          {flats.length ? (
            <PropertyGrid properties={flats} priorityCount={3} />
          ) : (
            <EmptyState title={`No flats are available in ${society.name} right now.`}>
              <p>New flats are added regularly.</p>
              <Link href="/contact" className="btn-whatsapp mt-4">
                <MessageCircle className="h-4 w-4" aria-hidden /> Ask the owner about {society.name}
              </Link>
            </EmptyState>
          )}
        </div>
      </section>
    </>
  );
}
