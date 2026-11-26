import { test } from "node:test";
import assert from "node:assert/strict";
import {
  availableOnly,
  byCategory,
  bySociety,
  featuredProperties,
  mapCatalog,
  normalizeAvailability,
  normalizeCategory,
  splitUrls,
} from "../src/lib/propertyMapper.ts";
import { SAMPLE_MEDIA, SAMPLE_PROPERTIES, SAMPLE_SOCIETIES, PROPERTY_HEADERS } from "../src/data/sampleSheet.ts";

const sample = () => mapCatalog({ properties: SAMPLE_PROPERTIES, media: SAMPLE_MEDIA, societies: SAMPLE_SOCIETIES });

test("sample data maps cleanly with no warnings", () => {
  const c = sample();
  assert.deepEqual(c.warnings, []);
  assert.equal(c.properties.length, SAMPLE_PROPERTIES.length - 1);
  assert.deepEqual(
    c.societies.map((s) => s.slug),
    ["abode-valley", "estancia", "vgn-southern-avenue", "aishwarya", "travancore"],
  );
});

test("society pages only list that society's available flats", () => {
  const c = sample();
  const abode = bySociety(c.properties, "abode-valley").map((p) => p.id).sort();
  assert.deepEqual(abode, ["AV101", "AV102", "AV103"], "AV104 is Rented and hidden");
  const estancia = bySociety(c.properties, "estancia").map((p) => p.id).sort();
  assert.deepEqual(estancia, ["ES201", "ES202"]);
  for (const slug of ["vgn-southern-avenue", "aishwarya", "travancore"]) assert.ok(bySociety(c.properties, slug).length >= 2, slug);
});

test("categories and availability filtering", () => {
  const c = sample();
  assert.equal(byCategory(c.properties, "PG").length, 4);
  assert.equal(byCategory(c.properties, "Independent House").length, 4);
  assert.ok(availableOnly(c.properties).every((p) => p.availability === "Available"));
  assert.ok(!featuredProperties(c.properties, 6).some((p) => p.availability !== "Available"));
  assert.equal(featuredProperties(c.properties, 6).length, 6);
});

function sheet(rows: Record<string, string>[]): string[][] {
  return [PROPERTY_HEADERS, ...rows.map((r) => PROPERTY_HEADERS.map((h) => r[h] ?? ""))];
}

const base = { Category: "Society", SocietyName: "Abode Valley", BHK: "3 BHK", Rent: "42000", AvailabilityStatus: "Available" };

test("media is attached to the right property only (cell + Media tab)", () => {
  const img = (n: string) => `https://res.cloudinary.com/demo/image/upload/w_800,h_600/SRM-StayFinder/Abode-Valley/${n}.jpg`;
  const c = mapCatalog({
    properties: sheet([
      { ...base, PropertyID: "AV102", ImageURLs: `${img("AV102-1")}\n${img("AV102-2")} | ${img("AV102-2")}` },
      { ...base, PropertyID: "AV101", ImageURLs: img("AV101-1") },
    ]),
    media: [
      ["PropertyID", "MediaType", "URL", "Caption", "SortOrder"],
      ["AV102", "Image", img("AV102-4"), "Kitchen", "4"],
      ["AV102", "Image", img("AV102-3"), "Bedroom", "3"],
      ["av102", "Video", "https://res.cloudinary.com/demo/video/upload/SRM-StayFinder/AV102/walk.mp4", "", ""],
      ["AV101", "", "https://res.cloudinary.com/demo/video/upload/AV101/tour.mp4", "", ""],
    ],
  });
  const av102 = c.properties.find((p) => p.id === "AV102")!;
  const av101 = c.properties.find((p) => p.id === "AV101")!;
  assert.deepEqual(av102.images, [img("AV102-1"), img("AV102-2"), img("AV102-3"), img("AV102-4")], "dedupe + sort order, commas kept");
  assert.equal(av102.videos.length, 1);
  assert.deepEqual(av101.images, [img("AV101-1")]);
  assert.deepEqual(av101.videos, ["https://res.cloudinary.com/demo/video/upload/AV101/tour.mp4"], "video detected from URL");
  assert.ok(!av101.images.some((u) => u.includes("AV102")));
});

test("invalid rows are skipped with warnings, never crash", () => {
  const c = mapCatalog({
    properties: sheet([
      { ...base, PropertyID: "OK1" },
      { ...base, PropertyID: "" },
      { ...base, PropertyID: "BAD ID!" },
      { ...base, PropertyID: "NOCAT", Category: "Castle" },
      { ...base, PropertyID: "NORENT", Rent: "ask owner" },
      { ...base, PropertyID: "NOSOC", SocietyName: "" },
      { ...base, PropertyID: "OK1", Rent: "1" },
      { ...base, PropertyID: "ODDSTATUS", AvailabilityStatus: "maybe" },
      { ...base, PropertyID: "RS", Rent: "₹35,000 /month" },
    ]),
  });
  assert.deepEqual(c.properties.map((p) => p.id), ["OK1", "ODDSTATUS", "RS"]);
  assert.equal(c.properties[0].rent, 42000, "duplicate ID: first row wins");
  assert.equal(c.properties[1].availability, "Unavailable", "unknown status is hidden");
  assert.equal(c.properties[2].rent, 35000);
  assert.ok(c.warnings.length >= 6);
});

test("blank optional fields become undefined; reordered/renamed headers work", () => {
  const c = mapCatalog({
    properties: [
      ["Rent", "Property ID", "category", "Society Name", "Availability Status", "Floor", "Images"],
      ["30000", "es201", "society", "Estancia", "available", "", "javascript:alert(1) https://example.com/a.jpg"],
    ],
  });
  const p = c.properties[0];
  assert.equal(p.id, "ES201");
  assert.equal(p.floor, undefined);
  assert.equal(p.name, "Estancia", "name falls back to society");
  assert.deepEqual(p.images, ["https://example.com/a.jpg"], "non-http URLs dropped");
  assert.equal(c.societies[0].slug, "estancia", "society derived when Societies tab is missing");
});

test("empty or header-only sheets give an empty catalogue", () => {
  assert.deepEqual(mapCatalog({ properties: [] }).properties, []);
  assert.deepEqual(mapCatalog({ properties: [PROPERTY_HEADERS] }).properties, []);
});

test("normalisers", () => {
  assert.equal(normalizeCategory("Independent house"), "Independent House");
  assert.equal(normalizeCategory("PGs"), "PG");
  assert.equal(normalizeCategory("villa"), "Independent House");
  assert.equal(normalizeAvailability("RENTED"), "Rented");
  assert.equal(normalizeAvailability("Not available"), "Unavailable");
  assert.deepEqual(splitUrls("https://a.com/x,y.jpg|http://b.com/z.png"), ["https://a.com/x,y.jpg", "https://b.com/z.png"]);
});
