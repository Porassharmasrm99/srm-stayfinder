import Link from "next/link";
import { ArrowRight, BedDouble, Building2, Home } from "lucide-react";

const ICONS = { society: Building2, pg: BedDouble, house: Home } as const;

interface CategoryCardProps {
  href: string;
  title: string;
  description: string;
  icon: keyof typeof ICONS;
  count?: number;
}

export function CategoryCard({ href, title, description, icon, count }: CategoryCardProps) {
  const Icon = ICONS[icon];
  return (
    <Link
      href={href}
      className="card group flex h-full flex-col p-6 transition-shadow hover:shadow-card-hover focus-visible:shadow-card-hover"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-50 text-navy-700 group-hover:bg-navy-900 group-hover:text-white">
        <Icon className="h-6 w-6" aria-hidden />
      </span>
      <h3 className="mt-5 text-xl font-bold text-navy-950">{title}</h3>
      <p className="mt-2 flex-1 text-sm leading-6 text-navy-700">{description}</p>
      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 group-hover:text-navy-950">
        {count ? `View ${count} available` : "View listings"}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </span>
    </Link>
  );
}
