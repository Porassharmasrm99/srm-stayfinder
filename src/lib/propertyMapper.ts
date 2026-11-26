/**
 * Converts raw Google Sheets values (string[][]) into typed, validated
 * Property and Society objects. Pure and dependency-free so it can be unit
 * tested and reused with the built-in sample data.
 *
 * Rules:
 *  - The header row decides column order; columns can be re-ordered freely.
 *  - PropertyID is the unique key (never row numbers). Duplicates: first wins.
 *  - Invalid rows are skipped with a warning instead of breaking the site.
 *  - Media can come from ImageURLs / VideoURLs cells and/or the "Media" tab.
 */
import type { AvailabilityStatus, Property, PropertyCategory, Society } from "../types/property.ts";
import { isHttpUrl, parseRent, slugify, toHttps } from "./format.ts";

export type SheetValues = string[][];

export interface RawCatalogInput {
  properties: SheetValues;
  media?: SheetValues;
  societies?: SheetValues;
}

export interface MappedCatalog {
  properties: Property[];
  societies: Society[];
  warnings: string[];
}

/** "Property ID" / "property_id" / "PropertyID" → "propertyid" */
export function normalizeHeader(header: string): string {
  return header.toLowerCase().replace(/[^a-z0-9]/g, "");
}

const HEADER_ALIASES: Record<string, string> = {
  id: "propertyid",
  name: "propertyname",
  society: "societyname",
  pgname: "societyname",
  status: "availabilitystatus",
  availability: "availabilitystatus",
  images: "imageurls",
  imageurl: "imageurls",
  photos: "imageurls",
  videos: "videourls",
  videourl: "videourls",
  gender: "pgtype",
  pgfor: "pgtype",
  area: "builtuparea",
  tower: "block",
  url: "url",
  mediaurl: "url",
  type: "mediatype",
  mapurl: "maplink",
  map: "maplink",
  image: "imageurl",
  bannerimage: "imageurl",
};

/** Turn a 2-D sheet into an array of { normalisedHeader: cellValue } records. */
export function rowsToRecords(values: SheetValues | undefined): { record: Record<string, string>; rowNumber: number }[] {
  if (!values || values.length < 2) return [];
  const headers = values[0].map((h) => {
    const n = normalizeHeader(String(h ?? ""));
    return HEADER_ALIASES[n] ?? n;
  });
  const out: { record: Record<string, string>; rowNumber: number }[] = [];
  for (let i = 1; i < values.length; i++) {
    const row = values[i] ?? [];
    if (row.every((c) => String(c ?? "").trim() === "")) continue; // blank row
    const record: Record<string, string> = {};
    headers.forEach((h, idx) => {
      if (!h) return;
      const cell = String(row[idx] ?? "").trim();
      if (record[h] === undefined || record[h] === "") record[h] = cell;
    });
    out.push({ record, rowNumber: i + 1 });
  }
  return out;
}

export function normalizeCategory(raw: string): PropertyCategory | null {
  const v = raw.trim().toLowerCase().replace(/[-_]/g, " ").replace(/\s+/g, " ");
  if (["society", "societies", "apartment", "flat", "gated community"].includes(v)) return "Society";
  if (["pg", "pgs", "paying guest", "hostel", "co living", "coliving"].includes(v)) return "PG";
  if (["independent house", "independent houses", "independent", "house", "villa", "villas"].includes(v)) {
    return "Independent House";
  }
  return null;
}

export function normalizeAvailability(raw: string): AvailabilityStatus | null {
  const v = raw.trim().toLowerCase();
  if (v === "available") return "Available";
  if (v === "rented" || v === "occupied" || v === "let out") return "Rented";
  if (v === "unavailable" || v === "not available" || v === "hidden" || v === "on hold") return "Unavailable";
  return null;
}

export function parseBoolean(raw: string | undefined): boolean {
  return ["yes", "y", "true", "1", "featured"].includes((raw ?? "").trim().toLowerCase());
}

/**
 * Split a cell that holds several URLs. URLs may be separated by new lines,
 * "|" or whitespace. Commas are NOT separators because Cloudinary
 * transformation URLs contain commas (e.g. w_800,h_600).
 * Non-http(s) values are discarded.
 */
export function splitUrls(raw: string | undefined): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(/[\s|]+/)) {
    const url = part.trim();
    if (!url || !isHttpUrl(url)) continue;
    const https = toHttps(url);
    if (!seen.has(https)) {
      seen.add(https);
      out.push(https);
    }
  }
  return out;
}

/** Split amenities written as "Lift, Power backup | Gym" or one per line. */
export function splitList(raw: string | undefined): string[] {
  if (!raw) return [];
  return Array.from(
    new Set(
      raw
        .split(/[,|;\n]+/)
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  );
}

export function isVideoUrl(url: string): boolean {
  return /\/video\/upload\//.test(url) || /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(url);
}

const ID_PATTERN = /^[A-Z0-9_-]{1,40}$/;

function optional(value: string | undefined): string | undefined {
  const v = (value ?? "").trim();
  return v === "" || v === "-" || v.toLowerCase() === "n/a" || v.toLowerCase() === "na" ? undefined : v;
}

interface MediaBucket {
  images: { url: string; order: number }[];
  videos: { url: string; order: number }[];
}

/** Build PropertyID → media map from the optional "Media" tab. */
export function mapMediaSheet(values: SheetValues | undefined, warnings: string[]): Map<string, MediaBucket> {
  const map = new Map<string, MediaBucket>();
  for (const { record, rowNumber } of rowsToRecords(values)) {
    const id = (record.propertyid ?? "").trim().toUpperCase();
    const rawUrl = (record.url ?? "").trim();
    if (!id || !rawUrl) continue;
    if (!ID_PATTERN.test(id)) {
      warnings.push(`Media row ${rowNumber}: invalid PropertyID "${id}" – skipped.`);
      continue;
    }
    if (!isHttpUrl(rawUrl)) {
      warnings.push(`Media row ${rowNumber}: URL is not a valid http(s) link – skipped.`);
      continue;
    }
    const url = toHttps(rawUrl);
    const type = (record.mediatype ?? "").trim().toLowerCase();
    const isVideo = type ? type.startsWith("vid") : isVideoUrl(url);
    const orderRaw = Number(record.sortorder);
    const order = Number.isFinite(orderRaw) && (record.sortorder ?? "") !== "" ? orderRaw : 1000 + rowNumber;
    const bucket = map.get(id) ?? { images: [], videos: [] };
    (isVideo ? bucket.videos : bucket.images).push({ url, order });
    map.set(id, bucket);
  }
  return map;
}

function mergeUrls(fromCell: string[], fromSheet: { url: string; order: number }[] | undefined): string[] {
  const sorted = (fromSheet ?? []).slice().sort((a, b) => a.order - b.order).map((m) => m.url);
  return Array.from(new Set([...fromCell, ...sorted]));
}

export function mapPropertyRecord(
  record: Record<string, string>,
  rowNumber: number,
  media: Map<string, MediaBucket>,
  warnings: string[],
): Property | null {
  const id = (record.propertyid ?? "").trim().toUpperCase();
  if (!id) {
    // Silently ignore rows that are clearly notes/blank IDs, but log them.
    warnings.push(`Properties row ${rowNumber}: missing PropertyID – skipped.`);
    return null;
  }
  if (!ID_PATTERN.test(id)) {
    warnings.push(`Properties row ${rowNumber}: PropertyID "${id}" may only contain letters, numbers, - and _ – skipped.`);
    return null;
  }

  const category = normalizeCategory(record.category ?? "");
  if (!category) {
    warnings.push(`Property ${id}: Category must be Society, PG or Independent House – skipped.`);
    return null;
  }

  const rent = parseRent(record.rent ?? "");
  if (!Number.isFinite(rent) || rent <= 0) {
    warnings.push(`Property ${id}: Rent must be a positive number – skipped.`);
    return null;
  }

  let availability = normalizeAvailability(record.availabilitystatus ?? "");
  if (!availability) {
    warnings.push(`Property ${id}: AvailabilityStatus "${record.availabilitystatus ?? ""}" not recognised – treated as Unavailable.`);
    availability = "Unavailable";
  }

  const societyName = optional(record.societyname);
  if (category === "Society" && !societyName) {
    warnings.push(`Property ${id}: Society listings need a SocietyName – skipped.`);
    return null;
  }

  const bhk = optional(record.bhk);
  const roomType = optional(record.roomtype);
  const fallbackName = [societyName, bhk ?? roomType].filter(Boolean).join(" – ") || id;
  const bucket = media.get(id);

  return {
    id,
    name: optional(record.propertyname) ?? fallbackName,
    category,
    societyName,
    societySlug: societyName ? slugify(societyName) : undefined,
    bhk,
    roomType,
    pgType: optional(record.pgtype),
    rent,
    furnishing: optional(record.furnishing),
    builtUpArea: optional(record.builtuparea),
    floor: optional(record.floor),
    block: optional(record.block),
    location: optional(record.location),
    description: optional(record.description),
    amenities: splitList(record.amenities),
    images: mergeUrls(splitUrls(record.imageurls).filter((u) => !isVideoUrl(u)), bucket?.images),
    videos: mergeUrls(splitUrls(record.videourls), bucket?.videos),
    featured: parseBoolean(record.featured),
    availability,
    createdDate: optional(record.createddate),
    updatedDate: optional(record.updateddate),
  };
}

export function mapSocietiesSheet(values: SheetValues | undefined, warnings: string[]): Society[] {
  const out: Society[] = [];
  const seen = new Set<string>();
  for (const { record, rowNumber } of rowsToRecords(values)) {
    const name = optional(record.societyname);
    if (!name) continue;
    const active = (record.active ?? "").trim();
    if (active && !parseBoolean(active)) continue;
    const slug = slugify(optional(record.slug) ?? name);
    if (!slug || seen.has(slug)) {
      warnings.push(`Societies row ${rowNumber}: duplicate or empty society "${name}" – skipped.`);
      continue;
    }
    seen.add(slug);
    const mapLink = optional(record.maplink);
    // "ImageURL" is aliased to "imageurls" (shared with Properties); take the first URL.
    const image = splitUrls(record.imageurls ?? record.imageurl)[0];
    const order = Number(record.sortorder);
    out.push({
      name,
      slug,
      description: optional(record.description),
      location: optional(record.location),
      amenities: splitList(record.amenities),
      mapUrl: mapLink && isHttpUrl(mapLink) ? toHttps(mapLink) : undefined,
      imageUrl: image,
      sortOrder: Number.isFinite(order) && (record.sortorder ?? "") !== "" ? order : 1000 + rowNumber,
    });
  }
  return out;
}

export function mapCatalog(input: RawCatalogInput): MappedCatalog {
  const warnings: string[] = [];
  const media = mapMediaSheet(input.media, warnings);
  const properties: Property[] = [];
  const ids = new Set<string>();

  for (const { record, rowNumber } of rowsToRecords(input.properties)) {
    const property = mapPropertyRecord(record, rowNumber, media, warnings);
    if (!property) continue;
    if (ids.has(property.id)) {
      warnings.push(`Property ${property.id}: duplicate PropertyID on row ${rowNumber} – only the first row is used.`);
      continue;
    }
    ids.add(property.id);
    properties.push(property);
  }

  // Societies: from the "Societies" tab, plus any society referenced by a
  // property but missing from that tab (so nothing is ever orphaned).
  const societies = mapSocietiesSheet(input.societies, warnings);
  const known = new Set(societies.map((s) => s.slug));
  for (const p of properties) {
    if (p.category === "Society" && p.societyName && p.societySlug && !known.has(p.societySlug)) {
      known.add(p.societySlug);
      societies.push({
        name: p.societyName,
        slug: p.societySlug,
        location: p.location,
        amenities: [],
        sortOrder: 5000 + societies.length,
      });
    }
  }
  societies.sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));

  return { properties, societies, warnings };
}

// ---------- Query helpers (pure) ----------

export function availableOnly(properties: Property[]): Property[] {
  return properties.filter((p) => p.availability === "Available");
}

export function byCategory(properties: Property[], category: PropertyCategory): Property[] {
  return availableOnly(properties).filter((p) => p.category === category);
}

export function bySociety(properties: Property[], societySlug: string): Property[] {
  return availableOnly(properties).filter((p) => p.category === "Society" && p.societySlug === societySlug);
}

/** Featured first; if fewer than `limit` are featured, top up with the newest. */
export function featuredProperties(properties: Property[], limit = 6): Property[] {
  const available = availableOnly(properties);
  const featured = available.filter((p) => p.featured);
  if (featured.length >= limit) return featured.slice(0, limit);
  const rest = available
    .filter((p) => !p.featured)
    .sort((a, b) => dateValue(b.createdDate) - dateValue(a.createdDate));
  return [...featured, ...rest].slice(0, limit);
}

function dateValue(raw?: string): number {
  if (!raw) return 0;
  // Accept ISO (2026-01-15) and Indian DD/MM/YYYY formats
  const dmy = raw.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  const t = dmy ? Date.UTC(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1])) : Date.parse(raw);
  return Number.isFinite(t) ? t : 0;
}

/** Order used inside listing pages: rent ascending, then ID. */
export function sortForListing(properties: Property[]): Property[] {
  return properties.slice().sort((a, b) => a.rent - b.rent || a.id.localeCompare(b.id));
}

/** Room / BHK label used on cards: "3 BHK", "Single room", "Villa". */
export function unitLabel(p: Pick<Property, "bhk" | "roomType">): string {
  return p.bhk ?? p.roomType ?? "";
}
