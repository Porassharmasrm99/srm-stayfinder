/**
 * Generates print-ready QR codes for the LIVE website.
 *
 *   npm run qr                      → uses NEXT_PUBLIC_SITE_URL from .env.local / environment
 *   npm run qr -- https://www.srmstayfinder.com
 *
 * Output: public/qr/srm-stayfinder-qr.png (2048 px, posters/visiting cards)
 *         public/qr/srm-stayfinder-qr.svg (vector, any print size)
 *
 * Refuses localhost / preview URLs so a temporary address is never printed.
 * Re-run this whenever the domain changes, then replace printed material.
 */
import { mkdirSync, readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import QRCode from "qrcode";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function envFromFile() {
  for (const f of [".env.production", ".env.local", ".env"]) {
    const p = join(root, f);
    if (!existsSync(p)) continue;
    const m = readFileSync(p, "utf8").match(/^NEXT_PUBLIC_SITE_URL=(.*)$/m);
    if (m) return m[1].trim().replace(/^["']|["']$/g, "");
  }
  return undefined;
}

const raw = process.argv[2] || process.env.NEXT_PUBLIC_SITE_URL || envFromFile();
if (!raw) {
  console.error("Provide the production URL: npm run qr -- https://www.your-domain.com");
  process.exit(1);
}

let url;
try {
  url = new URL(raw);
} catch {
  console.error(`Not a valid URL: ${raw}`);
  process.exit(1);
}

const host = url.hostname;
const temporary =
  host === "localhost" || /^\d+\.\d+\.\d+\.\d+$/.test(host) || host.endsWith(".local") || /-[a-z0-9]{8,}-.*\.vercel\.app$/.test(host);
if (url.protocol !== "https:" || temporary) {
  console.error(`Refusing to create a QR code for a temporary/insecure URL: ${url.href}`);
  console.error("Use the final https:// production domain.");
  process.exit(1);
}

// Homepage only, with a light tag so QR visits can be recognised in analytics.
const target = new URL("/", url);
target.searchParams.set("utm_source", "qr");

const outDir = join(root, "public", "qr");
mkdirSync(outDir, { recursive: true });
const opts = { errorCorrectionLevel: "H", margin: 4, color: { dark: "#0d2140", light: "#ffffff" } };

await QRCode.toFile(join(outDir, "srm-stayfinder-qr.png"), target.href, { ...opts, width: 2048 });
await QRCode.toFile(join(outDir, "srm-stayfinder-qr.svg"), target.href, { ...opts, type: "svg" });

console.log(`QR code points to: ${target.href}`);
console.log(`Saved: public/qr/srm-stayfinder-qr.png and .svg`);
console.log("Scan it with two different phones before printing.");
