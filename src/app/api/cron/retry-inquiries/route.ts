import { NextResponse, type NextRequest } from "next/server";
import { secretMatches } from "@/lib/secrets";
import { listPendingInquiries, updateInquiryStatus, isInquiryLogConfigured } from "@/lib/inquiryStore";
import { sendWhatsAppWithRetry } from "@/lib/whatsapp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_ATTEMPTS = 5;
const MAX_PER_RUN = 20;

/**
 * Retries WhatsApp delivery for inquiries logged as "pending-retry".
 * Vercel Cron calls this with "Authorization: Bearer <CRON_SECRET>".
 */
export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!secretMatches(auth, process.env.CRON_SECRET?.trim())) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }
  if (!isInquiryLogConfigured()) {
    return NextResponse.json({ ok: true, message: "Inquiry log not configured – nothing to retry.", retried: 0 });
  }

  const pending = (await listPendingInquiries(MAX_ATTEMPTS)).slice(0, MAX_PER_RUN);
  const results: { inquiryId: string; delivered: boolean }[] = [];

  for (const item of pending) {
    const attempts = item.attempts + 1;
    const res = await sendWhatsAppWithRetry(item.record, [1000]);
    if (res.ok) {
      await updateInquiryStatus(item.row, "delivered", attempts);
    } else {
      await updateInquiryStatus(item.row, attempts >= MAX_ATTEMPTS ? "failed" : "pending-retry", attempts, res.error);
    }
    results.push({ inquiryId: item.record.inquiryId, delivered: res.ok });
  }

  return NextResponse.json({ ok: true, retried: results.length, results }, { headers: { "Cache-Control": "no-store" } });
}
