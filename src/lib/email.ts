import "server-only";
import type { InquiryRecord } from "@/types/inquiry";
import { buildNotificationText } from "./inquiryMessage";

/**
 * Fallback notification by email (via Resend's HTTP API) used whenever the
 * WhatsApp provider cannot deliver. Optional but strongly recommended.
 */

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.FALLBACK_EMAIL_TO?.trim());
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
}

export async function sendFallbackEmail(r: InquiryRecord, reason: string): Promise<{ ok: boolean; error?: string }> {
  if (!isEmailConfigured()) return { ok: false, error: "Fallback email not configured." };
  const text = `${buildNotificationText(r)}\n\n(Sent by email because WhatsApp delivery failed: ${reason})`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY?.trim()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.FALLBACK_EMAIL_FROM?.trim() || "SRM StayFinder <onboarding@resend.dev>",
        to: process.env.FALLBACK_EMAIL_TO!.split(",").map((s) => s.trim()).filter(Boolean),
        subject: `New inquiry: ${r.customerName} – ${r.propertyId}`,
        text,
        html: `<pre style="font-family:system-ui,sans-serif;font-size:15px;white-space:pre-wrap">${escapeHtml(text)}</pre>`,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return { ok: false, error: `Resend responded ${res.status}` };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
