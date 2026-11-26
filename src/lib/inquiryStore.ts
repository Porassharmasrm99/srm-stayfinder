import "server-only";
import type { InquiryRecord, InquiryStatus } from "@/types/inquiry";
import { appendRow, readRange, updateRange } from "./googleSheets";

/**
 * Private inquiry log in a SEPARATE Google Sheet (INQUIRY_SHEET_ID, tab
 * "Inquiries"). It is never the public property sheet. Only the owner and the
 * service account should have access. Used for audit and retrying failed
 * WhatsApp deliveries. Stores only what the inquiry needs (name, number,
 * property) – nothing else about the customer.
 *
 * Columns: A InquiryID | B Timestamp | C CustomerName | D WhatsAppNumber |
 * E PropertyID | F PropertyName | G SocietyOrPG | H BHKOrRoomType | I Rent |
 * J PropertyURL | K Status | L Attempts | M LastAttemptAt | N LastError
 */

const TAB = "Inquiries";

export function isInquiryLogConfigured(): boolean {
  return Boolean(
    process.env.INQUIRY_SHEET_ID?.trim() && process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim() && process.env.GOOGLE_PRIVATE_KEY?.trim(),
  );
}

function sheetId(): string {
  return process.env.INQUIRY_SHEET_ID!.trim();
}

/** Appends the inquiry. Returns the sheet row number, or null if logging is unavailable. */
export async function logInquiry(r: InquiryRecord, status: InquiryStatus): Promise<number | null> {
  if (!isInquiryLogConfigured()) return null;
  try {
    const range = await appendRow(sheetId(), TAB, [
      r.inquiryId,
      r.timestampIso,
      r.customerName,
      r.customerPhone,
      r.propertyId,
      r.propertyName,
      r.societyOrPg,
      r.bhkOrRoomType,
      r.rentDisplay,
      r.propertyUrl,
      status,
      0,
      "",
      "",
    ]);
    const match = range?.match(/![A-Z]+(\d+)/);
    return match ? Number(match[1]) : null;
  } catch (err) {
    console.error("[inquiry-log] append failed:", err);
    return null;
  }
}

export async function updateInquiryStatus(row: number, status: InquiryStatus, attempts: number, error = ""): Promise<void> {
  if (!isInquiryLogConfigured()) return;
  try {
    await updateRange(sheetId(), `${TAB}!K${row}:N${row}`, [[status, attempts, new Date().toISOString(), error.slice(0, 300)]]);
  } catch (err) {
    console.error(`[inquiry-log] status update failed for row ${row}:`, err);
  }
}

export interface PendingInquiry {
  row: number;
  attempts: number;
  record: InquiryRecord;
}

/** Inquiries whose WhatsApp delivery has not succeeded yet. */
export async function listPendingInquiries(maxAttempts = 5): Promise<PendingInquiry[]> {
  if (!isInquiryLogConfigured()) return [];
  const rows = await readRange(sheetId(), TAB, "https://www.googleapis.com/auth/spreadsheets");
  const out: PendingInquiry[] = [];
  rows.slice(1).forEach((c, i) => {
    const status = (c[10] ?? "").trim();
    const attempts = Number(c[11]) || 0;
    if (!["pending-retry", "received", "fallback-email"].includes(status) || attempts >= maxAttempts) return;
    const ts = c[1] ? new Date(c[1]) : new Date();
    out.push({
      row: i + 2,
      attempts,
      record: {
        inquiryId: c[0] ?? "",
        timestampIso: c[1] ?? "",
        timestampDisplay: Number.isNaN(ts.getTime())
          ? c[1] ?? ""
          : new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }).format(ts),
        customerName: c[2] ?? "",
        customerPhone: c[3] ?? "",
        propertyId: c[4] ?? "",
        propertyName: c[5] ?? "",
        societyOrPg: c[6] ?? "",
        bhkOrRoomType: c[7] ?? "",
        rentDisplay: c[8] ?? "",
        propertyUrl: c[9] ?? "",
      },
    });
  });
  return out;
}
