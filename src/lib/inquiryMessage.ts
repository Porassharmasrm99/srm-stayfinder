/**
 * Builds the owner notification (plain text + template parameters).
 * Pure – shared by every provider so messages are identical everywhere.
 */
import type { InquiryRecord } from "../types/inquiry.ts";

export const INQUIRY_NOTE = "Interested in this property. Please share availability and booking details.";
export const GENERAL_NOTE = "General inquiry from the website. Please contact the customer.";

export function propertyLabel(r: Pick<InquiryRecord, "societyOrPg" | "bhkOrRoomType" | "propertyName">): string {
  const parts = [r.societyOrPg, r.bhkOrRoomType].filter(Boolean);
  return parts.length ? parts.join(" – ") : r.propertyName;
}

export function isGeneral(r: Pick<InquiryRecord, "propertyId">): boolean {
  return r.propertyId === "GENERAL";
}

/** Plain-text message (used for Pabbly, email, and logs). */
export function buildNotificationText(r: InquiryRecord): string {
  const lines = [
    "New Property Inquiry – SRM StayFinder",
    "",
    `Customer Name: ${r.customerName}`,
    `WhatsApp Number: ${r.customerPhone}`,
  ];
  if (isGeneral(r)) {
    lines.push("", `Inquiry: ${GENERAL_NOTE}`);
  } else {
    lines.push(
      `Property: ${propertyLabel(r)}`,
      `Property ID: ${r.propertyId}`,
      `Rent: ${r.rentDisplay}`,
      `Property Link: ${r.propertyUrl}`,
      "",
      `Inquiry: ${INQUIRY_NOTE}`,
    );
  }
  lines.push("", `Received: ${r.timestampDisplay} IST`);
  return lines.join("\n");
}

/**
 * WhatsApp template parameters must not contain new lines, tabs or more than
 * four consecutive spaces, and must not be empty.
 */
export function templateSafe(value: string): string {
  const v = value.replace(/[\r\n\t]+/g, " ").replace(/ {2,}/g, " ").trim();
  return v || "-";
}

/**
 * Parameters for the approved template "new_property_inquiry":
 * {{1}} name, {{2}} phone, {{3}} property, {{4}} property ID, {{5}} rent, {{6}} link
 */
export function buildTemplateParams(r: InquiryRecord): string[] {
  const general = isGeneral(r);
  return [
    r.customerName,
    r.customerPhone,
    general ? "General inquiry" : propertyLabel(r),
    general ? "GENERAL" : r.propertyId,
    general ? "-" : r.rentDisplay,
    r.propertyUrl,
  ].map(templateSafe);
}
