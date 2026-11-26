import { NextResponse, type NextRequest } from "next/server";
import { looksLikeBot, validateInquiry } from "@/lib/validation";
import { RateLimiter } from "@/lib/rateLimit";
import { clientIp } from "@/lib/secrets";
import { CatalogUnavailableError, getPropertyForInquiry } from "@/lib/properties";
import { buildInquiryRecord, deliverInquiry } from "@/lib/inquiryService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const FAILURE = "Unable to submit your inquiry right now. Please try again.";
const SUCCESS = "Your inquiry has been submitted successfully! We will contact you shortly.";

// Per-instance limits (see lib/rateLimit.ts for the serverless caveat)
const ipLimiter = new RateLimiter(6, 10 * 60_000);
const phoneLimiter = new RateLimiter(3, 60 * 60_000);

function json(status: number, body: Record<string, unknown>, headers: Record<string, string> = {}) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

export async function POST(req: NextRequest) {
  // Same-origin only: browsers always send Origin on cross-site POSTs.
  const origin = req.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== req.headers.get("host")) return json(403, { ok: false, message: FAILURE });
    } catch {
      return json(403, { ok: false, message: FAILURE });
    }
  }

  if (!req.headers.get("content-type")?.includes("application/json")) {
    return json(415, { ok: false, message: FAILURE });
  }
  const length = Number(req.headers.get("content-length") ?? 0);
  if (length > 4096) return json(413, { ok: false, message: FAILURE });

  const ip = clientIp(req.headers);
  const ipCheck = ipLimiter.check(ip);
  if (!ipCheck.allowed) {
    return json(
      429,
      { ok: false, message: "Too many inquiries from this device. Please try again in a few minutes." },
      { "Retry-After": String(ipCheck.retryAfterSeconds) },
    );
  }

  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 4096) return json(413, { ok: false, message: FAILURE });
    body = JSON.parse(raw) as Record<string, unknown>;
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("bad body");
  } catch {
    return json(400, { ok: false, message: FAILURE });
  }

  // Bots get a generic success and nothing is sent anywhere.
  if (looksLikeBot(body)) {
    console.warn(`[inquiry] Dropped probable bot submission from ${ip}`);
    return json(200, { ok: true, message: SUCCESS });
  }

  const result = validateInquiry(body);
  if (!result.ok) {
    return json(400, { ok: false, message: "Please correct the highlighted fields.", errors: result.errors });
  }
  const { name, phone, propertyId } = result.data;

  if (!phoneLimiter.check(phone).allowed) {
    return json(429, { ok: false, message: "We've already received your inquiries. The owner will contact you shortly." });
  }

  let property = null;
  if (propertyId !== "GENERAL") {
    try {
      property = (await getPropertyForInquiry(propertyId)) ?? null;
    } catch (err) {
      console.error("[inquiry] Property lookup failed:", err);
      return json(503, {
        ok: false,
        message: err instanceof CatalogUnavailableError ? "Property information is temporarily unavailable. Please try again later." : FAILURE,
      });
    }
    if (!property) return json(404, { ok: false, message: "This property could not be found." });
    if (property.availability !== "Available") {
      return json(409, { ok: false, message: "This property is currently unavailable." });
    }
  }

  const record = buildInquiryRecord(name, phone, property);
  const outcome = await deliverInquiry(record);

  if (!outcome.accepted) {
    console.error(`[inquiry] NOT accepted – no channel succeeded for ${record.inquiryId}`);
    const hint =
      process.env.NODE_ENV !== "production" ? " (Development: no delivery channel succeeded – check the server log, /api/health and docs/WHATSAPP_SETUP.md.)" : "";
    return json(502, { ok: false, message: FAILURE + hint });
  }

  return json(200, { ok: true, message: SUCCESS, inquiryId: record.inquiryId });
}

export function GET() {
  return json(405, { ok: false, message: "Method not allowed" }, { Allow: "POST" });
}
