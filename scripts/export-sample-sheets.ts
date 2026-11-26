/**
 * Writes the Google Sheets template as CSV files (one per tab) into
 * sheets-template/. Run:  npm run sheets:template
 * Import each CSV into its own tab in Google Sheets (File → Import → Insert new sheet).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { INQUIRY_HEADERS, MEDIA_HEADERS, SAMPLE_PROPERTIES, SAMPLE_SOCIETIES } from "../src/data/sampleSheet.ts";

const outDir = join(import.meta.dirname, "..", "sheets-template");
mkdirSync(outDir, { recursive: true });

const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
const toCsv = (rows: string[][]) => rows.map((r) => r.map((c) => esc(String(c))).join(",")).join("\n") + "\n";

const CLOUD = "https://res.cloudinary.com/YOUR_CLOUD_NAME";
const exampleMedia = [
  MEDIA_HEADERS,
  ["AV102", "Image", `${CLOUD}/image/upload/SRM-StayFinder/Abode-Valley/AV102/01-living-room.jpg`, "Living room", "1"],
  ["AV102", "Image", `${CLOUD}/image/upload/SRM-StayFinder/Abode-Valley/AV102/02-bedroom.jpg`, "Master bedroom", "2"],
  ["AV102", "Image", `${CLOUD}/image/upload/SRM-StayFinder/Abode-Valley/AV102/03-kitchen.jpg`, "Kitchen", "3"],
  ["AV102", "Video", `${CLOUD}/video/upload/SRM-StayFinder/Abode-Valley/AV102/walkthrough.mp4`, "Walkthrough", "1"],
];

writeFileSync(join(outDir, "Properties.csv"), toCsv(SAMPLE_PROPERTIES));
writeFileSync(join(outDir, "Media.csv"), toCsv(exampleMedia));
writeFileSync(join(outDir, "Societies.csv"), toCsv(SAMPLE_SOCIETIES));
writeFileSync(join(outDir, "Inquiries.csv"), toCsv([INQUIRY_HEADERS]));
console.log(`Wrote Properties.csv, Media.csv, Societies.csv, Inquiries.csv to ${outDir}`);
