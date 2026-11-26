import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Ban, CheckCircle2, MapPin } from "lucide-react";
import type { Property } from "@/types/property";
import { Breadcrumbs, type Crumb } from "@/components/PageHeader";
import { PropertyGallery } from "@/components/PropertyGallery";
import { PropertyVideos } from "@/components/PropertyVideos";
import { InquiryButton } from "@/components/InquiryButton";
import { JsonLd } from "@/components/JsonLd";
import { ErrorState } from "@/components/States";
import { findProperty, getCatalogSafe } from "@/lib/properties";
import { unitLabel } from "@/lib/propertyMapper";
import { formatRent, formatRentPerMonth, truncate } from "@/lib/format";
import { ogImage } from "@/lib/cloudinary";
import { absoluteUrl, DEFAULT_OG_IMAGE, propertyPath, societyPath } from "@/lib/site";

export const revalidate = 300;
export const dynamicParams = true;

type Params = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  const { catalog } = await getCatalogSafe();
  return (catalog?.properties ?? []).filter((p) => p.availability === "Available").map((p) => ({ id: p.id }));
}

function categoryPath(p: Property): Crumb {
  if (p.category === "PG") return { href: "/pgs", label: "PGs" };
  if (p.category === "Independent House") return { href: "/independent-houses", label: "Independent Houses" };
  return { href: "/societies", label: "Societies" };
}

/** "3 BHK Flat for Rent in Abode Valley, Potheri" */
function seoTitle(p: Property): string {
  const unit = unitLabel(p);
  if (p.category === "Society") return `${unit ? `${unit} ` : ""}Flat for Rent in ${p.societyName}, Potheri`;
  if (p.category === "PG") return `${unit || "Room"} in ${p.name}${p.pgType ? ` (${p.pgType})` : ""}, Potheri`;
  const kind = /villa/i.test(unit) ? "Villa" : `${unit ? `${unit} ` : ""}Independent House`;
  return `${kind} for Rent${p.location ? ` in ${p.location}` : " near SRM"}`;
}

function seoDescription(p: Property): string {
  const bits = [
    `${formatRentPerMonth(p.rent)}`,
    p.furnishing,
    p.builtUpArea,
    p.location ?? p.societyName,
  ].filter(Boolean);
  const base = `${p.name} (${p.id}) – ${bits.join(" · ")}. View photos and details and send an inquiry to the owner.`;
  return truncate(base, 160);
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const { catalog } = await getCatalogSafe();
  const p = catalog ? findProperty(catalog, id) : undefined;
  if (!p) return { title: "Property not found", robots: { index: false } };
  const title = seoTitle(p);
  const description = seoDescription(p);
  const available = p.availability === "Available";
  return {
    title,
    description,
    alternates: { canonical: propertyPath(p.id) },
    robots: available ? undefined : { index: false, follow: true },
    openGraph: {
      type: "website",
      title,
      description,
      url: propertyPath(p.id),
      images: [p.images[0] ? { url: ogImage(p.images[0]), width: 1200, height: 630, alt: p.name } : DEFAULT_OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, images: [p.images[0] ? ogImage(p.images[0]) : DEFAULT_OG_IMAGE.url] },
  };
}

function Fact({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="rounded-xl bg-sky-50 px-4 py-3">
      <dt className="text-xs font-medium uppercase tracking-wide text-navy-500">{label}</dt>
      <dd className="mt-0.5 font-semibold text-navy-950">{value}</dd>
    </div>
  );
}

export default async function PropertyPage({ params }: Params) {
  const { id } = await params;
  const { catalog, error } = await getCatalogSafe();
  if (error || !catalog) return <ErrorState />;

  const p = findProperty(catalog, id);
  if (!p) notFound();

  const crumbs: Crumb[] = [{ href: "/", label: "Home" }, categoryPath(p)];
  if (p.category === "Society" && p.societySlug && p.societyName) crumbs.push({ href: societyPath(p.societySlug), label: p.societyName });
  crumbs.push({ label: p.id });

  if (p.availability !== "Available") {
    const back = categoryPath(p);
    return (
      <div className="container-page section">
        <Breadcrumbs items={crumbs} />
        <div className="card mx-auto mt-8 max-w-xl p-8 text-center" role="status">
          <Ban className="mx-auto h-10 w-10 text-navy-400" aria-hidden />
          <h1 className="mt-4 text-xl font-bold text-navy-950">This property is currently unavailable.</h1>
          <p className="mt-2 text-sm text-navy-600">
            {p.name} ({p.id}) is no longer open for inquiries. Have a look at other available properties.
          </p>
          <Link href={p.category === "Society" && p.societySlug ? societyPath(p.societySlug) : back.href!} className="btn-primary mt-6">
            View available {p.category === "Society" && p.societyName ? `flats in ${p.societyName}` : back.label}
          </Link>
        </div>
      </div>
    );
  }

  const unit = unitLabel(p);
  const summaryLabel = [p.category === "Society" ? p.societyName : p.name, unit].filter(Boolean).join(" – ");

  return (
    <div className="container-page pb-28 pt-6 sm:pt-8 lg:pb-16">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "RealEstateListing",
          name: p.name,
          url: absoluteUrl(propertyPath(p.id)),
          description: p.description ?? seoDescription(p),
          ...(p.images.length ? { image: p.images.slice(0, 5) } : {}),
          ...(p.createdDate ? { datePosted: p.createdDate } : {}),
          offers: {
            "@type": "Offer",
            price: p.rent,
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
            businessFunction: "http://purl.org/goodrelations/v1#LeaseOut",
            priceSpecification: { "@type": "UnitPriceSpecification", price: p.rent, priceCurrency: "INR", unitText: "MONTH" },
          },
          about: {
            "@type": p.category === "PG" ? "Room" : p.category === "Independent House" ? "House" : "Apartment",
            name: p.name,
            ...(p.amenities.length ? { amenityFeature: p.amenities.map((a) => ({ "@type": "LocationFeatureSpecification", name: a, value: true })) } : {}),
            address: {
              "@type": "PostalAddress",
              addressLocality: p.location ?? "Potheri, Chennai",
              addressRegion: "Tamil Nadu",
              addressCountry: "IN",
            },
          },
        }}
      />

      <Breadcrumbs items={crumbs} />

      <div className="mt-5 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PropertyGallery images={p.images} name={p.name} />

          <div className="mt-8">
            <p className="chip">{p.category}</p>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-navy-950 sm:text-3xl">{p.name}</h1>
            {(p.location || p.societyName) && (
              <p className="mt-2 flex items-center gap-1.5 text-navy-700">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden /> {[p.societyName, p.location].filter(Boolean).join(", ")}
              </p>
            )}
          </div>

          <section aria-labelledby="details-title" className="mt-8">
            <h2 id="details-title" className="text-xl font-bold text-navy-950">
              Property details
            </h2>
            <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Fact label="Property ID" value={p.id} />
              <Fact label="Category" value={p.category} />
              <Fact label="Society" value={p.societyName} />
              <Fact label={p.bhk ? "BHK" : "Room type"} value={unit} />
              {p.bhk && p.roomType && <Fact label="Room type" value={p.roomType} />}
              <Fact label="PG for" value={p.pgType} />
              <Fact label="Monthly rent" value={formatRentPerMonth(p.rent)} />
              <Fact label="Furnishing" value={p.furnishing} />
              <Fact label="Built-up area" value={p.builtUpArea} />
              <Fact label="Floor" value={p.floor} />
              <Fact label="Block / Tower" value={p.block} />
              <Fact label="Location" value={p.location} />
              <Fact label="Availability" value={p.availability} />
            </dl>
          </section>

          {p.description && (
            <section aria-labelledby="desc-title" className="mt-10">
              <h2 id="desc-title" className="text-xl font-bold text-navy-950">
                About this property
              </h2>
              <p className="mt-3 whitespace-pre-line leading-7 text-navy-800">{p.description}</p>
            </section>
          )}

          {p.amenities.length > 0 && (
            <section aria-labelledby="amenities-title" className="mt-10">
              <h2 id="amenities-title" className="text-xl font-bold text-navy-950">
                Amenities
              </h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {p.amenities.map((a) => (
                  <li key={a} className="flex items-center gap-2 text-navy-800">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-whatsapp" aria-hidden /> {a}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <PropertyVideos videos={p.videos} name={p.name} />
        </div>

        <aside className="lg:col-span-1">
          <div className="card sticky top-24 p-6">
            <p className="text-sm text-navy-600">Monthly rent</p>
            <p className="mt-1">
              <span className="text-3xl font-extrabold text-navy-950">{formatRent(p.rent)}</span>
              <span className="text-navy-600">/month</span>
            </p>
            <ul className="mt-4 space-y-1.5 text-sm text-navy-700">
              {unit && <li>{unit}</li>}
              {p.furnishing && <li>{p.furnishing}</li>}
              <li>Property ID: {p.id}</li>
            </ul>
            <div className="mt-6">
              <InquiryButton
                propertyId={p.id}
                summary={{ label: summaryLabel, rent: formatRentPerMonth(p.rent), id: p.id }}
                stickyMobileBar
                rentShort={formatRent(p.rent)}
              />
            </div>
            <p className="mt-3 text-center text-xs text-navy-500">No sign-up. The owner will contact you on WhatsApp.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
