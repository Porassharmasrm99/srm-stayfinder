/** Small, dependency-free helpers shared across the app. */

export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** 42000 → "₹42,000" */
export function formatRent(rent: number): string {
  return `₹${inr.format(rent)}`;
}

/** 42000 → "₹42,000/month" */
export function formatRentPerMonth(rent: number): string {
  return `${formatRent(rent)}/month`;
}

/** Parse "₹35,000", "35000", "35,000 /month" → 35000. Returns NaN when invalid. */
export function parseRent(raw: string): number {
  const cleaned = raw.replace(/[₹,\s]|rs\.?|inr|\/\s*month|per\s*month|pm/gi, "");
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return Number.NaN;
  return Math.round(Number(cleaned));
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

/** Upgrade http → https so media never causes mixed-content warnings. */
export function toHttps(url: string): string {
  return url.replace(/^http:\/\//i, "https://");
}

/** Display date/time in Indian Standard Time. */
export function formatIst(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}
