import type { MetadataRoute } from "next";
import { getCatalogSafe } from "@/lib/properties";
import { availableOnly } from "@/lib/propertyMapper";
import { absoluteUrl, propertyPath, societyPath } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/societies"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/pgs"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/independent-houses"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/contact"), changeFrequency: "yearly", priority: 0.4 },
    { url: absoluteUrl("/privacy"), changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl("/terms"), changeFrequency: "yearly", priority: 0.2 },
  ];

  const { catalog } = await getCatalogSafe();
  if (!catalog || catalog.isDemo) return staticPages;

  const societies = catalog.societies.map((s) => ({
    url: absoluteUrl(societyPath(s.slug)),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));
  const properties = availableOnly(catalog.properties).map((p) => {
    const d = p.updatedDate ? new Date(p.updatedDate) : undefined;
    return {
      url: absoluteUrl(propertyPath(p.id)),
      ...(d && !Number.isNaN(d.getTime()) ? { lastModified: d } : {}),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    };
  });
  return [...staticPages, ...societies, ...properties];
}
