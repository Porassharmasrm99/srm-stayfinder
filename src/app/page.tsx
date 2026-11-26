import Link from "next/link";
import { ArrowRight, Camera, MapPin, MessageCircle, MousePointerClick } from "lucide-react";
import { Hero } from "@/components/Hero";
import { CategoryCard } from "@/components/CategoryCard";
import { PropertyGrid } from "@/components/PropertyCard";
import { EmptyState, ErrorState } from "@/components/States";
import { getCatalogSafe } from "@/lib/properties";
import { byCategory, featuredProperties } from "@/lib/propertyMapper";

export const revalidate = 300;

const WHY = [
  { icon: MapPin, title: "Properties near SRM", text: "Flats, PGs and houses within easy reach of SRM University, Potheri." },
  { icon: MousePointerClick, title: "Easy property browsing", text: "Pick a category, open a society and see every available flat." },
  { icon: Camera, title: "Photos and complete details", text: "Rent, furnishing, area, floor, amenities, photos and videos." },
  { icon: MessageCircle, title: "Direct inquiry to the owner", text: "Send your name and number – the owner contacts you on WhatsApp." },
];

export default async function HomePage() {
  const { catalog, error } = await getCatalogSafe();
  const props = catalog?.properties ?? [];
  const featured = featuredProperties(props, 6);

  return (
    <>
      <Hero imageUrl={process.env.HERO_IMAGE_URL?.trim() || undefined} />

      <section id="categories" className="section scroll-mt-16" aria-labelledby="categories-title">
        <div className="container-page">
          <h2 id="categories-title" className="section-title">
            Browse by property type
          </h2>
          <p className="mt-2 text-navy-700">Choose what suits you best.</p>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <CategoryCard
              href="/societies"
              icon="society"
              title="Societies"
              description="Apartments and flats in residential societies near SRM."
              count={catalog ? byCategory(props, "Society").length : undefined}
            />
            <CategoryCard
              href="/pgs"
              icon="pg"
              title="PGs"
              description="Comfortable PG accommodations for students and working professionals."
              count={catalog ? byCategory(props, "PG").length : undefined}
            />
            <CategoryCard
              href="/independent-houses"
              icon="house"
              title="Independent Houses"
              description="Independent 1 BHK, 2 BHK, 3 BHK houses, and villas."
              count={catalog ? byCategory(props, "Independent House").length : undefined}
            />
          </div>
        </div>
      </section>

      <section className="section bg-sky-50" aria-labelledby="featured-title">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="featured-title" className="section-title">
                Featured properties
              </h2>
              <p className="mt-2 text-navy-700">Handpicked and recently added listings.</p>
            </div>
            <Link href="/societies" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-navy-950">
              See all societies <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
          <div className="mt-8">
            {error ? (
              <ErrorState />
            ) : featured.length ? (
              <PropertyGrid properties={featured} />
            ) : (
              <EmptyState title="New listings are coming soon.">Please check back shortly or send us a general inquiry.</EmptyState>
            )}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="why-title">
        <div className="container-page">
          <h2 id="why-title" className="section-title">
            Why choose SRM StayFinder
          </h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map(({ icon: Icon, title, text }) => (
              <li key={title} className="card p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-white">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-4 font-bold text-navy-950">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-navy-700">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pb-16" aria-labelledby="cta-title">
        <div className="container-page">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-navy-900 px-6 py-10 text-white sm:px-10 md:flex-row md:items-center">
            <div>
              <h2 id="cta-title" className="text-2xl font-bold">
                Looking for a property near SRM?
              </h2>
              <p className="mt-2 text-navy-100">Browse our available listings and send an inquiry.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href="#categories" className="btn bg-white text-navy-900 hover:bg-navy-50">
                Browse listings
              </a>
              <Link href="/contact" className="btn-whatsapp">
                <MessageCircle className="h-4 w-4" aria-hidden /> Send an inquiry
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
