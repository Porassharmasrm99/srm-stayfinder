import { test } from "node:test";
import assert from "node:assert/strict";
import {
  formatIndianMobile,
  looksLikeBot,
  normalizeIndianMobile,
  normalizePropertyId,
  sanitizeName,
  validateInquiry,
  validateName,
} from "../src/lib/validation.ts";

test("accepts common Indian mobile formats and normalises to +91", () => {
  const ok = ["9876543210", "09876543210", "919876543210", "+919876543210", "+91 98765 43210", "+91-98765-43210", "(+91) 98765 43210", " 98765 43210 "];
  for (const input of ok) assert.equal(normalizeIndianMobile(input), "+919876543210", input);
});

test("rejects invalid mobile numbers", () => {
  const bad = ["", "12345", "5876543210", "98765432101", "+1 9876543210", "+44 9876543210", "98765abc10", "0000000000", "+91 5876543210", "9".repeat(30)];
  for (const input of bad) assert.equal(normalizeIndianMobile(input), null, input);
});

test("formats a normalised number for display", () => {
  assert.equal(formatIndianMobile("+919876543210"), "+91 98765 43210");
});

test("name validation and sanitisation", () => {
  assert.equal(validateName("Rahul Kumar").error, undefined);
  assert.equal(validateName("  Rahul   Kumar ").value, "Rahul Kumar");
  assert.equal(validateName("राहुल कुमार").error, undefined, "Devanagari names allowed");
  assert.equal(validateName("ராகுல்").error, undefined, "Tamil names allowed");
  assert.equal(validateName("D'Souza-Pai Jr.").error, undefined);
  assert.ok(validateName("").error);
  assert.ok(validateName("A").error);
  assert.ok(validateName("Rahul123").error);
  assert.ok(validateName("x".repeat(61)).error);
  assert.equal(sanitizeName("<b>Rahul</b>"), "bRahul/b");
  assert.ok(validateName("=HYPERLINK(1)").error, "spreadsheet formula characters rejected");
});

test("validateInquiry returns clean data or field errors", () => {
  const good = validateInquiry({ name: " Priya ", phone: "+91 91234 56789", propertyId: "av102" });
  assert.deepEqual(good, { ok: true, data: { name: "Priya", phone: "+919123456789", propertyId: "AV102" } });

  const bad = validateInquiry({ name: "", phone: "123", propertyId: "../etc" });
  assert.equal(bad.ok, false);
  if (!bad.ok) {
    assert.ok(bad.errors.name);
    assert.ok(bad.errors.phone);
    assert.ok(bad.errors.form);
  }
  assert.equal(validateInquiry(null).ok, false);
  assert.equal(normalizePropertyId("GENERAL"), "GENERAL");
});

test("bot heuristics: honeypot and too-fast submissions", () => {
  const now = 1_000_000;
  assert.equal(looksLikeBot({ company: "spam inc" }, now), true);
  assert.equal(looksLikeBot({ startedAt: now - 500 }, now), true);
  assert.equal(looksLikeBot({ startedAt: now - 2600 }, now), false, "the form waits 2.6s, so humans pass");
  assert.equal(looksLikeBot({ company: "", startedAt: now - 10_000 }, now), false);
  assert.equal(looksLikeBot({}, now), false);
});
