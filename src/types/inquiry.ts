export interface InquiryInput {
  name: string;
  phone: string;
  /** Property ID, or "GENERAL" for the contact-page form. */
  propertyId: string;
  /** Honeypot – must stay empty. */
  company?: string;
  /** Client timestamp (ms) when the form was opened – basic bot check. */
  startedAt?: number;
}

export interface InquiryRecord {
  inquiryId: string;
  timestampIso: string;
  timestampDisplay: string;
  customerName: string;
  /** Normalised, e.g. +919876543210 */
  customerPhone: string;
  propertyId: string;
  propertyName: string;
  societyOrPg: string;
  bhkOrRoomType: string;
  rentDisplay: string;
  propertyUrl: string;
}

export type InquiryStatus = "received" | "delivered" | "fallback-email" | "pending-retry" | "failed";

export interface FieldErrors {
  name?: string;
  phone?: string;
  form?: string;
}
