import "server-only";
import type { InquiryRecord } from "@/types/inquiry";
import { buildNotificationText, buildTemplateParams, propertyLabel } from "./inquiryMessage";

/**
 * Sends the owner notification through the configured provider.
 *
 *   pabbly  – POST JSON to a Pabbly Connect webhook; the Pabbly workflow then
 *             calls a WhatsApp Business API provider (e.g. AiSensy).
 *   aisensy – Call AiSensy's campaign API directly with an approved template.
 *   meta    – Call the official WhatsApp Cloud API directly with a template.
 *   none    – WhatsApp disabled (inquiries go to the log + fallback email).
 *
 * The recipient (owner) must be a different number from the business sender
 * number and must have opted in to receive these messages.
 */

export type WhatsAppProvider = "pabbly" | "aisensy" | "meta" | "none";

export class NotificationError extends Error {
  constructor(
    message: string,
    public readonly retryable: boolean,
  ) {
    super(message);
  }
}

export function whatsappProvider(): WhatsAppProvider {
  const p = (process.env.WHATSAPP_PROVIDER ?? "pabbly").trim().toLowerCase();
  return p === "aisensy" || p === "meta" || p === "none" ? p : "pabbly";
}

function recipient(): string {
  const r = (process.env.WHATSAPP_NOTIFICATION_RECIPIENT ?? "").replace(/\D/g, "");
  if (!/^\d{10,15}$/.test(r)) throw new NotificationError("WHATSAPP_NOTIFICATION_RECIPIENT is missing or invalid.", false);
  return r;
}

/** Which settings are present (no secret values) – used by /api/health. */
export function whatsappConfigStatus(): { provider: WhatsAppProvider; configured: boolean; missing: string[] } {
  const provider = whatsappProvider();
  const need: Record<WhatsAppProvider, string[]> = {
    pabbly: ["PABBLY_WEBHOOK_URL"],
    aisensy: ["AISENSY_API_KEY", "AISENSY_CAMPAIGN_NAME", "WHATSAPP_NOTIFICATION_RECIPIENT"],
    meta: ["WHATSAPP_CLOUD_ACCESS_TOKEN", "WHATSAPP_CLOUD_PHONE_NUMBER_ID", "WHATSAPP_TEMPLATE_NAME", "WHATSAPP_NOTIFICATION_RECIPIENT"],
    none: [],
  };
  const missing = need[provider].filter((k) => !process.env[k]?.trim());
  return { provider, configured: provider !== "none" && missing.length === 0, missing };
}

async function postJson(url: string, body: unknown, headers: Record<string, string> = {}): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
  } catch (err) {
    throw new NotificationError(`Network error: ${err instanceof Error ? err.message : String(err)}`, true);
  }
  if (!res.ok) {
    const text = (await res.text().catch(() => "")).slice(0, 300);
    // 5xx and 429 are worth retrying; other 4xx mean configuration problems.
    throw new NotificationError(`Provider responded ${res.status}: ${text}`, res.status >= 500 || res.status === 429);
  }
  return res;
}

async function sendViaPabbly(r: InquiryRecord): Promise<void> {
  const url = process.env.PABBLY_WEBHOOK_URL?.trim();
  if (!url) throw new NotificationError("PABBLY_WEBHOOK_URL is not configured.", false);
  const params = buildTemplateParams(r);
  await postJson(url, {
    source: "srm-stayfinder",
    inquiry_id: r.inquiryId,
    timestamp: r.timestampIso,
    timestamp_ist: r.timestampDisplay,
    customer_name: r.customerName,
    customer_whatsapp: r.customerPhone,
    property_id: r.propertyId,
    property_name: r.propertyName,
    property_label: propertyLabel(r),
    society_or_pg: r.societyOrPg,
    bhk_or_room_type: r.bhkOrRoomType,
    rent: r.rentDisplay,
    property_url: r.propertyUrl,
    notify_to: process.env.WHATSAPP_NOTIFICATION_RECIPIENT?.replace(/\D/g, "") || undefined,
    message: buildNotificationText(r),
    // Pre-ordered values for a WhatsApp template ({{1}}..{{6}})
    template_param_1: params[0],
    template_param_2: params[1],
    template_param_3: params[2],
    template_param_4: params[3],
    template_param_5: params[4],
    template_param_6: params[5],
  });
}

async function sendViaAiSensy(r: InquiryRecord): Promise<void> {
  const apiKey = process.env.AISENSY_API_KEY?.trim();
  const campaignName = process.env.AISENSY_CAMPAIGN_NAME?.trim();
  if (!apiKey || !campaignName) throw new NotificationError("AiSensy is not configured.", false);
  await postJson("https://backend.aisensy.com/campaign/t1/api/v2", {
    apiKey,
    campaignName,
    destination: recipient(),
    userName: "SRM StayFinder Owner",
    source: "srm-stayfinder-website",
    templateParams: buildTemplateParams(r),
  });
}

async function sendViaMeta(r: InquiryRecord): Promise<void> {
  const token = process.env.WHATSAPP_CLOUD_ACCESS_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_CLOUD_PHONE_NUMBER_ID?.trim();
  const template = process.env.WHATSAPP_TEMPLATE_NAME?.trim() || "new_property_inquiry";
  const language = process.env.WHATSAPP_TEMPLATE_LANGUAGE?.trim() || "en";
  const version = process.env.WHATSAPP_GRAPH_API_VERSION?.trim() || "v21.0";
  if (!token || !phoneNumberId) throw new NotificationError("WhatsApp Cloud API is not configured.", false);
  await postJson(
    `https://graph.facebook.com/${version}/${encodeURIComponent(phoneNumberId)}/messages`,
    {
      messaging_product: "whatsapp",
      to: recipient(),
      type: "template",
      template: {
        name: template,
        language: { code: language },
        components: [
          {
            type: "body",
            parameters: buildTemplateParams(r).map((text) => ({ type: "text", text })),
          },
        ],
      },
    },
    { Authorization: `Bearer ${token}` },
  );
}

/** Send once (no retry). Throws NotificationError on failure. */
export async function sendWhatsAppNotification(r: InquiryRecord): Promise<void> {
  switch (whatsappProvider()) {
    case "pabbly":
      return sendViaPabbly(r);
    case "aisensy":
      return sendViaAiSensy(r);
    case "meta":
      return sendViaMeta(r);
    case "none":
      throw new NotificationError("WhatsApp notifications are disabled (WHATSAPP_PROVIDER=none).", false);
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Up to 3 attempts with short back-off for transient failures. */
export async function sendWhatsAppWithRetry(r: InquiryRecord, delays = [700, 2000]): Promise<{ ok: true } | { ok: false; error: string }> {
  let lastError = "Unknown error";
  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      await sendWhatsAppNotification(r);
      return { ok: true };
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      const retryable = err instanceof NotificationError ? err.retryable : true;
      if (!retryable || attempt === delays.length) break;
      await sleep(delays[attempt]);
    }
  }
  return { ok: false, error: lastError };
}
