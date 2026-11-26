/** Public, non-secret site configuration (safe to import in client components). */

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/+$/, "")}`;
  return "http://localhost:3000";
}

export const site = {
  name: "SRM StayFinder",
  tagline: "Find Your Next Home Near SRM",
  intro: "Explore societies, PG accommodations, and independent houses near SRM Potheri.",
  description:
    "Rental flats in societies, PG accommodations and independent houses near SRM University, Potheri, Chennai. Browse photos and details, then send an inquiry directly to the property owner.",
  url: resolveSiteUrl(),
  locality: "Potheri, Chennai",
  contactPhone: process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim() || "",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "",
} as const;

export const DEFAULT_OG_IMAGE = { url: "/og-default.png", width: 1200, height: 630, alt: "SRM StayFinder – Find Your Next Home Near SRM" };

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/societies", label: "Societies" },
  { href: "/pgs", label: "PGs" },
  { href: "/independent-houses", label: "Independent Houses" },
  { href: "/contact", label: "Contact / Inquiry" },
] as const;

export function absoluteUrl(path: string): string {
  return `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}

export function propertyPath(id: string): string {
  return `/property/${encodeURIComponent(id)}`;
}

export function societyPath(slug: string): string {
  return `/societies/${encodeURIComponent(slug)}`;
}
