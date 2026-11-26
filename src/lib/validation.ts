/**
 * Shared validation for the inquiry form. Pure functions – used by both the
 * browser (instant feedback) and the API route (authoritative check).
 */
import type { FieldErrors } from "../types/inquiry.ts";

/** The browser waits until at least this long after the form opened before sending. */
export const MIN_FILL_MS = 2600;

export const NAME_MIN = 2;
export const NAME_MAX = 60;

/** Letters (any script), combining marks, spaces, dot, apostrophe, hyphen. */
const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u;

/** Collapse whitespace and strip control / markup characters. */
export function sanitizeName(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .normalize("NFC")
    .replace(/[\u0000-\u001F\u007F<>{}[\]\\`$]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function validateName(raw: unknown): { value: string; error?: string } {
  const value = sanitizeName(raw);
  if (!value) return { value, error: "Please enter your name." };
  if (value.length < NAME_MIN) return { value, error: "Name is too short." };
  if (value.length > NAME_MAX) return { value, error: `Name must be under ${NAME_MAX} characters.` };
  if (!NAME_PATTERN.test(value)) {
    return { value, error: "Please use letters only (spaces, . ' - allowed)." };
  }
  return { value };
}

/**
 * Normalise an Indian mobile number to E.164 (+91XXXXXXXXXX).
 * Accepts: 9876543210, 09876543210, 919876543210, +91 98765-43210, (+91) 98765 43210
 * Returns null if it is not a valid Indian mobile number (must start with 6–9).
 */
export function normalizeIndianMobile(raw: unknown): string | null {
  if (typeof raw !== "string" && typeof raw !== "number") return null;
  const input = String(raw).trim();
  if (!input || input.length > 25) return null;
  // Only digits, spaces, +, -, (, ), . are acceptable characters
  if (!/^[\d\s+\-().]+$/.test(input)) return null;
  const hasPlus = input.startsWith("+");
  let digits = input.replace(/\D/g, "");

  if (hasPlus) {
    if (!digits.startsWith("91")) return null; // only +91 accepted
    digits = digits.slice(2);
  } else if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  if (!/^[6-9]\d{9}$/.test(digits)) return null;
  return `+91${digits}`;
}

/** +919876543210 → "+91 98765 43210" */
export function formatIndianMobile(e164: string): string {
  const d = e164.replace(/^\+91/, "");
  if (d.length !== 10) return e164;
  return `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
}

export function validatePhone(raw: unknown): { value: string | null; error?: string } {
  if (typeof raw !== "string" || !raw.trim()) {
    return { value: null, error: "Please enter your WhatsApp number." };
  }
  const value = normalizeIndianMobile(raw);
  if (!value) {
    return { value: null, error: "Enter a valid 10-digit Indian mobile number (optionally with +91)." };
  }
  return { value };
}

const PROPERTY_ID_PATTERN = /^[A-Za-z0-9_-]{1,40}$/;

export function normalizePropertyId(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const id = raw.trim().toUpperCase();
  return PROPERTY_ID_PATTERN.test(id) ? id : null;
}

export interface ValidatedInquiry {
  name: string;
  phone: string;
  propertyId: string;
}

export function validateInquiry(
  body: unknown,
): { ok: true; data: ValidatedInquiry } | { ok: false; errors: FieldErrors } {
  if (!body || typeof body !== "object") {
    return { ok: false, errors: { form: "Invalid request." } };
  }
  const b = body as Record<string, unknown>;
  const errors: FieldErrors = {};
  const name = validateName(b.name);
  const phone = validatePhone(b.phone);
  const propertyId = normalizePropertyId(b.propertyId);
  if (name.error) errors.name = name.error;
  if (phone.error) errors.phone = phone.error;
  if (!propertyId) errors.form = "Invalid property reference.";
  if (errors.name || errors.phone || errors.form) return { ok: false, errors };
  return { ok: true, data: { name: name.value, phone: phone.value as string, propertyId: propertyId as string } };
}

/**
 * Basic bot heuristics: honeypot field filled, or form submitted faster than
 * a human could type. Returns true if the submission looks automated.
 */
export function looksLikeBot(body: Record<string, unknown>, now = Date.now()): boolean {
  if (typeof body.company === "string" && body.company.trim() !== "") return true;
  const startedAt = Number(body.startedAt);
  if (Number.isFinite(startedAt) && startedAt > 0) {
    const elapsed = now - startedAt;
    // The form itself never submits sooner than MIN_FILL_MS, so humans are never caught here.
    if (elapsed >= 0 && elapsed < MIN_FILL_MS - 600) return true;
  }
  return false;
}
