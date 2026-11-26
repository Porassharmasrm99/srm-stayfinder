import "server-only";
import { unstable_cache } from "next/cache";
import type { Catalog, Property, Society } from "@/types/property";
import { SAMPLE_MEDIA, SAMPLE_PROPERTIES, SAMPLE_SOCIETIES } from "@/data/sampleSheet";
import { isSheetsConfigured, readRange, SheetsConfigError } from "./googleSheets";
import { mapCatalog } from "./propertyMapper";

/**
 * Property data access. Google Sheets is the single source of truth.
 *
 * - Results are cached and refreshed every CATALOG_REVALIDATE_SECONDS
 *   (default 5 min), or immediately via /api/revalidate.
 * - If Sheets is briefly unavailable, the last good copy held by this server
 *   instance is served; if there is none, pages show a friendly error state.
 */

export const CATALOG_TAG = "catalog";
const TABS = { properties: "Properties", media: "Media", societies: "Societies" } as const;

export class CatalogUnavailableError extends Error {}

export function revalidateSeconds(): number {
  const n = Number(process.env.CATALOG_REVALIDATE_SECONDS);
  return Number.isFinite(n) && n >= 30 ? n : 300;
}

export function usingSampleData(): boolean {
  if (process.env.USE_SAMPLE_DATA === "true") return true;
  // Convenience for local development only: never silently in production.
  return process.env.NODE_ENV !== "production" && !isSheetsConfigured();
}

function sampleCatalog(): Catalog {
  const mapped = mapCatalog({ properties: SAMPLE_PROPERTIES, media: SAMPLE_MEDIA, societies: SAMPLE_SOCIETIES });
  return { ...mapped, isDemo: true, fetchedAt: new Date().toISOString() };
}

let lastGood: Catalog | null = null;

/** Uncached read straight from Google Sheets. */
export async function fetchCatalogFromSheets(): Promise<Catalog> {
  if (usingSampleData()) return sampleCatalog();
  const sheetId = process.env.GOOGLE_SHEET_ID?.trim();
  if (!sheetId || !isSheetsConfigured()) {
    throw new SheetsConfigError("Google Sheets is not configured (GOOGLE_SHEET_ID / service account).");
  }

  const [props, media, societies] = await Promise.allSettled([
    readRange(sheetId, TABS.properties),
    readRange(sheetId, TABS.media),
    readRange(sheetId, TABS.societies),
  ]);

  if (props.status === "rejected") throw props.reason;
  // Media and Societies tabs are optional – log and carry on if missing.
  if (media.status === "rejected") console.warn("[catalog] Media tab not read:", String(media.reason));
  if (societies.status === "rejected") console.warn("[catalog] Societies tab not read:", String(societies.reason));

  const mapped = mapCatalog({
    properties: props.value,
    media: media.status === "fulfilled" ? media.value : undefined,
    societies: societies.status === "fulfilled" ? societies.value : undefined,
  });
  if (mapped.warnings.length) console.warn(`[catalog] ${mapped.warnings.length} data warning(s):\n- ${mapped.warnings.join("\n- ")}`);

  const catalog: Catalog = { ...mapped, isDemo: false, fetchedAt: new Date().toISOString() };
  lastGood = catalog;
  return catalog;
}

async function loadWithFallback(): Promise<Catalog> {
  try {
    return await fetchCatalogFromSheets();
  } catch (err) {
    console.error("[catalog] Failed to load from Google Sheets:", err);
    if (lastGood) return lastGood;
    throw new CatalogUnavailableError("Property information is temporarily unavailable.");
  }
}

const cachedCatalog = unstable_cache(loadWithFallback, ["srm-catalog-v1"], {
  revalidate: revalidateSeconds(),
  tags: [CATALOG_TAG],
});

/** Cached catalog. Throws CatalogUnavailableError if nothing can be loaded. */
export async function getCatalog(): Promise<Catalog> {
  return cachedCatalog();
}

/** Never throws – for pages that render an inline error state. */
export async function getCatalogSafe(): Promise<{ catalog: Catalog; error: null } | { catalog: null; error: string }> {
  try {
    return { catalog: await getCatalog(), error: null };
  } catch (err) {
    return {
      catalog: null,
      error: err instanceof Error ? err.message : "Property information is temporarily unavailable.",
    };
  }
}

export function findProperty(catalog: Catalog, id: string): Property | undefined {
  const key = decodeURIComponent(id).trim().toUpperCase();
  return catalog.properties.find((p) => p.id === key);
}

export function findSociety(catalog: Catalog, slug: string): Society | undefined {
  const key = decodeURIComponent(slug).trim().toLowerCase();
  return catalog.societies.find((s) => s.slug === key);
}

/**
 * Fresh lookup used when an inquiry is submitted, so availability/rent are
 * checked against the sheet as it is right now. Falls back to the cache.
 */
export async function getPropertyForInquiry(id: string): Promise<Property | undefined> {
  try {
    const fresh = await fetchCatalogFromSheets();
    return findProperty(fresh, id);
  } catch {
    const cached = await getCatalog();
    return findProperty(cached, id);
  }
}
