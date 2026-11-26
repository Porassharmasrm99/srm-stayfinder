import "server-only";
import { randomUUID } from "node:crypto";
import type { InquiryRecord } from "@/types/inquiry";
import type { Property } from "@/types/property";
import { formatIst, formatRentPerMonth } from "./format";
import { unitLabel } from "./propertyMapper";
import { absoluteUrl, propertyPath } from "./site";
import { sendFallbackEmail } from "./email";
import { logInquiry, updateInquiryStatus } from "./inquiryStore";
import { sendWhatsAppWithRetry } from "./whatsapp";

export function buildInquiryRecord(name: string, phone: string, property: Property | null, now = new Date()): InquiryRecord {
  return {
    inquiryId: `INQ-${now.toISOString().slice(0, 10).replace(/-/g, "")}-${randomUUID().slice(0, 8).toUpperCase()}`,
    timestampIso: now.toISOString(),
    timestampDisplay: formatIst(now),
    customerName: name,
    customerPhone: phone,
    propertyId: property?.id ?? "GENERAL",
    propertyName: property?.name ?? "General inquiry",
    societyOrPg: property ? (property.societyName ?? (property.category === "PG" ? property.name : property.category)) : "",
    bhkOrRoomType: property ? unitLabel(property) : "",
    rentDisplay: property ? formatRentPerMonth(property.rent) : "",
    propertyUrl: property ? absoluteUrl(propertyPath(property.id)) : absoluteUrl("/contact"),
  };
}

export interface DeliveryOutcome {
  /** True when the inquiry is safely with the owner or safely stored for retry. */
  accepted: boolean;
  whatsapp: boolean;
  email: boolean;
  logged: boolean;
}

/**
 * Delivery pipeline:
 *   1. Log to the private inquiry sheet (if configured)
 *   2. WhatsApp notification with retries
 *   3. If WhatsApp fails → fallback email; row stays "pending-retry" for the cron job
 * The inquiry is "accepted" only if at least one of these succeeded, so the
 * customer never sees a success message for an inquiry that was lost.
 */
export async function deliverInquiry(record: InquiryRecord): Promise<DeliveryOutcome> {
  const row = await logInquiry(record, "received");
  const logged = row !== null;

  const wa = await sendWhatsAppWithRetry(record);
  if (wa.ok) {
    if (row) await updateInquiryStatus(row, "delivered", 1);
    return { accepted: true, whatsapp: true, email: false, logged };
  }

  console.error(`[inquiry] WhatsApp delivery failed for ${record.inquiryId}: ${wa.error}`);
  const mail = await sendFallbackEmail(record, wa.error);
  if (!mail.ok) console.error(`[inquiry] Fallback email failed for ${record.inquiryId}: ${mail.error}`);

  if (row) await updateInquiryStatus(row, "pending-retry", 1, wa.error);

  return { accepted: logged || mail.ok, whatsapp: false, email: mail.ok, logged };
}
