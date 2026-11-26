import { test } from "node:test";
import assert from "node:assert/strict";
import { imageSrcSet, isCloudinaryUrl, ogImage, optimizeImage, optimizeVideo, videoPoster } from "../src/lib/cloudinary.ts";
import { buildNotificationText, buildTemplateParams, templateSafe } from "../src/lib/inquiryMessage.ts";
import { RateLimiter } from "../src/lib/rateLimit.ts";
import { formatRentPerMonth, parseRent, slugify } from "../src/lib/format.ts";
import type { InquiryRecord } from "../src/types/inquiry.ts";

const IMG = "https://res.cloudinary.com/srm/image/upload/v1700000000/SRM-StayFinder/Abode-Valley/AV102/living.jpg";
const VID = "https://res.cloudinary.com/srm/video/upload/v1700000000/SRM-StayFinder/Abode-Valley/AV102/walk.mp4";

test("cloudinary transformations", () => {
  assert.ok(isCloudinaryUrl(IMG));
  assert.equal(
    optimizeImage(IMG, 800),
    "https://res.cloudinary.com/srm/image/upload/f_auto,q_auto,c_limit,w_800/v1700000000/SRM-StayFinder/Abode-Valley/AV102/living.jpg",
  );
  assert.match(optimizeImage(IMG, 640, { height: 480, crop: "fill" }), /c_fill,w_640,h_480,g_auto/);
  assert.equal(optimizeImage("https://example.com/a.jpg", 800), "https://example.com/a.jpg", "non-Cloudinary untouched");
  assert.equal(imageSrcSet("https://example.com/a.jpg", [400]), undefined);
  assert.equal(imageSrcSet(IMG, [400, 800])!.split(", ").length, 2);
  assert.match(optimizeVideo(VID), /\/video\/upload\/q_auto\//);
  assert.match(videoPoster(VID)!, /so_0,f_jpg.*walk\.jpg$/);
  assert.match(ogImage(IMG), /w_1200,h_630/);
});

const record: InquiryRecord = {
  inquiryId: "INQ-1",
  timestampIso: "2026-11-26T13:40:00.000Z",
  timestampDisplay: "26 Nov 2026, 07:10 pm",
  customerName: "Rahul Kumar",
  customerPhone: "+919876543210",
  propertyId: "AV102",
  propertyName: "Abode Valley – 3 BHK Flat",
  societyOrPg: "Abode Valley",
  bhkOrRoomType: "3 BHK",
  rentDisplay: "₹42,000/month",
  propertyUrl: "https://www.srmstayfinder.com/property/AV102",
};

test("notification text matches the required format", () => {
  const text = buildNotificationText(record);
  assert.match(text, /^New Property Inquiry – SRM StayFinder/);
  for (const line of [
    "Customer Name: Rahul Kumar",
    "WhatsApp Number: +919876543210",
    "Property: Abode Valley – 3 BHK",
    "Property ID: AV102",
    "Rent: ₹42,000/month",
    "Property Link: https://www.srmstayfinder.com/property/AV102",
    "Inquiry: Interested in this property. Please share availability and booking details.",
  ]) {
    assert.ok(text.includes(line), line);
  }
});

test("template parameters are ordered and WhatsApp-safe", () => {
  assert.deepEqual(buildTemplateParams(record), [
    "Rahul Kumar",
    "+919876543210",
    "Abode Valley – 3 BHK",
    "AV102",
    "₹42,000/month",
    "https://www.srmstayfinder.com/property/AV102",
  ]);
  assert.equal(templateSafe("a\n\tb     c"), "a b c");
  assert.equal(templateSafe("  "), "-");
  const general = buildTemplateParams({ ...record, propertyId: "GENERAL", societyOrPg: "", bhkOrRoomType: "", rentDisplay: "" });
  assert.equal(general[2], "General inquiry");
  assert.equal(general[4], "-");
});

test("rate limiter blocks after the limit and resets after the window", () => {
  const rl = new RateLimiter(2, 1000);
  assert.equal(rl.check("ip", 0).allowed, true);
  assert.equal(rl.check("ip", 10).allowed, true);
  const blocked = rl.check("ip", 20);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.retryAfterSeconds, 1);
  assert.equal(rl.check("other", 20).allowed, true);
  assert.equal(rl.check("ip", 1001).allowed, true);
});

test("format helpers", () => {
  assert.equal(formatRentPerMonth(42000), "₹42,000/month");
  assert.equal(formatRentPerMonth(150000), "₹1,50,000/month", "Indian digit grouping");
  assert.equal(parseRent("Rs. 9,500 pm"), 9500);
  assert.ok(Number.isNaN(parseRent("negotiable")));
  assert.equal(slugify("VGN Southern Avenue"), "vgn-southern-avenue");
});
