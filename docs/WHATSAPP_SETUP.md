# WhatsApp inquiry notifications (+ Pabbly, + fallback email)

When a visitor submits the inquiry form, **the website server** (never the visitor's browser) sends the details to the owner's WhatsApp. The visitor is never redirected to WhatsApp.

```
Inquiry form ─► POST /api/inquiry (server)
                  ├─► Inquiry log (private Google Sheet)
                  ├─► WhatsApp provider ──► Owner's WhatsApp
                  │      pabbly : Pabbly Connect webhook ─► AiSensy / WATI / Cloud API
                  │      aisensy: AiSensy API campaign
                  │      meta   : WhatsApp Cloud API
                  └─► (only if WhatsApp fails) fallback email + daily retry
```

Choose the provider with `WHATSAPP_PROVIDER`. All three send the **same approved template** with the same six values.

---

## ⚠️ Read first – how WhatsApp Business messaging actually works

1. **You need a WhatsApp Business API sender number.** This is a phone number registered to a WhatsApp Business Account through Meta (directly or via AiSensy/WATI/etc.). Use a **dedicated number** for this, e.g. a new SIM.
2. **The sender cannot message itself.** The notification recipient (`WHATSAPP_NOTIFICATION_RECIPIENT`) must be a **different** number – typically the owner's personal WhatsApp.
3. **Business-initiated messages must use an approved template.** Free-form text is only allowed within 24 hours after the recipient last messaged the business. Inquiries can arrive at any time, so this project always uses a template (`new_property_inquiry`, category **Utility**).
4. **The owner must opt in.** WhatsApp policy requires consent from recipients of business-initiated messages. Get it by having the owner send a message such as "I want to receive SRM StayFinder inquiry alerts" from their personal WhatsApp to the business number, and keep that record. This also confirms the number is reachable.
5. **Costs.** Meta charges per template message (Utility rates for India) and providers like AiSensy/Pabbly have their own plans. Check current pricing on their sites before choosing.

If the chosen provider cannot deliver to the owner's number (template rejected, number not opted in, account not verified, plan limits), **the integration is not working** – the site will still accept inquiries only if they were logged or emailed, and the owner must rely on the fallback email until WhatsApp is fixed. `/api/health` shows what is *configured*; only a real test inquiry proves it *works*.

---

## Step 1 – The message template

Create this template in your provider (AiSensy → *Manage → Template Messages*; Meta → *WhatsApp Manager → Message templates*):

- **Name:** `new_property_inquiry`
- **Category:** Utility
- **Language:** English (`en`)
- **Body:**

```
New Property Inquiry – SRM StayFinder

Customer Name: {{1}}
WhatsApp Number: {{2}}
Property: {{3}}
Property ID: {{4}}
Rent: {{5}}
Property Link: {{6}}

Inquiry: Interested in this property. Please share availability and booking details.
```

- **Sample values** (needed for approval): `Rahul Kumar`, `+919876543210`, `Abode Valley – 3 BHK`, `AV102`, `₹42,000/month`, `https://www.srmstayfinder.com/property/AV102`

Wait for **Approved** status (minutes to a day). The website fills the values in this order:

| Var | Value |
|---|---|
| {{1}} | Customer name |
| {{2}} | Customer WhatsApp number (`+91…`) |
| {{3}} | Society/PG – BHK/room type |
| {{4}} | Property ID (`GENERAL` for the contact form) |
| {{5}} | Rent (`₹42,000/month`; `-` for general inquiries) |
| {{6}} | Property page link |

If you change the wording, keep the same six variables in the same order.

---

## Option A – Pabbly Connect → AiSensy (`WHATSAPP_PROVIDER=pabbly`)

This matches the flow in the project brief and lets the owner change routing in Pabbly without touching code.

1. Set up AiSensy (see Option B, steps 1–3) – you need the approved template and an **API Campaign**.
2. In **Pabbly Connect** → *Create Workflow* → name `SRM StayFinder inquiry`.
3. **Trigger:** *Webhook by Pabbly* → copy the webhook URL → put it in Vercel as `PABBLY_WEBHOOK_URL` (treat it as a secret).
4. Send one test inquiry from the deployed site (or run the curl below) so Pabbly captures the sample payload:

```json
{
  "source": "srm-stayfinder",
  "inquiry_id": "INQ-20261126-1A2B3C4D",
  "timestamp": "2026-11-26T13:40:00.000Z",
  "timestamp_ist": "26 Nov 2026, 07:10 pm",
  "customer_name": "Rahul Kumar",
  "customer_whatsapp": "+919876543210",
  "property_id": "AV102",
  "property_name": "Abode Valley – 3 BHK Flat",
  "property_label": "Abode Valley – 3 BHK",
  "society_or_pg": "Abode Valley",
  "bhk_or_room_type": "3 BHK",
  "rent": "₹42,000/month",
  "property_url": "https://www.srmstayfinder.com/property/AV102",
  "notify_to": "919876543210",
  "message": "New Property Inquiry – SRM StayFinder\n\nCustomer Name: …",
  "template_param_1": "Rahul Kumar",
  "template_param_2": "+919876543210",
  "template_param_3": "Abode Valley – 3 BHK",
  "template_param_4": "AV102",
  "template_param_5": "₹42,000/month",
  "template_param_6": "https://www.srmstayfinder.com/property/AV102"
}
```

5. **Action:** *AiSensy* → *Send API Campaign* (connect with your AiSensy API key). Map:
   - Campaign name → `new_property_inquiry` (your API campaign)
   - Destination → the owner's number with country code (e.g. `919876543210`) or map `notify_to`
   - User name → `SRM StayFinder Owner`
   - Template params → `template_param_1` … `template_param_6` in order
6. *(Optional)* add a second action, e.g. Gmail/Google Sheets, as an extra copy.
7. Save and turn the workflow **ON**.

The website treats an HTTP 2xx from the webhook as "accepted". Pabbly then delivers asynchronously – check Pabbly's **Task History** if a message does not arrive.

Test the webhook without the website:

```bash
curl -X POST "$PABBLY_WEBHOOK_URL" -H "Content-Type: application/json" \
  -d '{"customer_name":"Test User","customer_whatsapp":"+919876543210","property_id":"AV102","template_param_1":"Test User","template_param_2":"+919876543210","template_param_3":"Abode Valley – 3 BHK","template_param_4":"AV102","template_param_5":"₹42,000/month","template_param_6":"https://www.srmstayfinder.com/property/AV102","notify_to":"919876543210"}'
```

## Option B – AiSensy directly (`WHATSAPP_PROVIDER=aisensy`)

1. Sign up at AiSensy and complete **WhatsApp Business API** onboarding (Facebook Business verification, dedicated business number, display name approval).
2. Create and get approval for the `new_property_inquiry` template (Step 1).
3. **Campaigns → Launch → API Campaign** → name it `new_property_inquiry` → select the template → set it **Live**.
4. **Manage → API Key** → copy it.
5. Set in Vercel:
   ```
   WHATSAPP_PROVIDER=aisensy
   AISENSY_API_KEY=…
   AISENSY_CAMPAIGN_NAME=new_property_inquiry
   WHATSAPP_NOTIFICATION_RECIPIENT=919876543210   # owner, digits only, with 91
   ```
6. The site calls `POST https://backend.aisensy.com/campaign/t1/api/v2` with `apiKey`, `campaignName`, `destination`, `userName`, `templateParams`.

## Option C – Meta WhatsApp Cloud API directly (`WHATSAPP_PROVIDER=meta`)

1. <https://developers.facebook.com> → **Create App** → type *Business* → add **WhatsApp**.
2. In **WhatsApp → API Setup**, Meta gives a free **test number** that can message up to 5 verified recipients – add the owner's number there to test. For production, **add your own business phone number** and verify it.
3. Create the template (Step 1) in **WhatsApp Manager** and wait for approval.
4. Create a **permanent token**: Business Settings → *System users* → add a system user (Admin) → *Assign assets* (your app + WhatsApp account) → *Generate token* with `whatsapp_business_messaging` and `whatsapp_business_management`. (The token shown on API Setup expires in 24 h – don't use it in production.)
5. Set in Vercel:
   ```
   WHATSAPP_PROVIDER=meta
   WHATSAPP_CLOUD_ACCESS_TOKEN=…
   WHATSAPP_CLOUD_PHONE_NUMBER_ID=…        # from API Setup (not the phone number itself)
   WHATSAPP_TEMPLATE_NAME=new_property_inquiry
   WHATSAPP_TEMPLATE_LANGUAGE=en
   WHATSAPP_NOTIFICATION_RECIPIENT=919876543210
   ```
6. A payment method must be added to the WhatsApp Business Account for messages beyond any free allowance.

---

## Fallback email (strongly recommended)

If WhatsApp delivery fails after 3 attempts, the site emails the same inquiry to the owner via **Resend**:

1. Sign up at <https://resend.com>, verify your domain (e.g. `srmstayfinder.com`) by adding the DNS records it shows.
2. Create an API key → `RESEND_API_KEY`.
3. `FALLBACK_EMAIL_TO=owner@example.com` (comma-separate several), `FALLBACK_EMAIL_FROM=SRM StayFinder <inquiries@srmstayfinder.com>`.

Until your domain is verified, Resend only lets you send to your own account email from `onboarding@resend.dev`.

## Retry job

Failed WhatsApp deliveries stay in the inquiry log as `pending-retry`. `vercel.json` schedules `/api/cron/retry-inquiries` once a day (the maximum on Vercel's free Hobby plan; Pro allows more often). Each inquiry is retried up to 5 times, then marked `failed`. Set `CRON_SECRET` in Vercel – Vercel sends it automatically as `Authorization: Bearer …`.

Inquiry log `Status` values: `received` → `delivered` | `pending-retry` → `delivered` | `failed`.

## What the visitor sees

| Outcome | Visitor message |
|---|---|
| WhatsApp provider accepted | "Your inquiry has been submitted successfully! We will contact you shortly." |
| WhatsApp failed but inquiry logged **or** emailed | Same success message (it is safely stored / delivered) |
| Nothing succeeded | "Unable to submit your inquiry right now. Please try again." |
| Property rented/unavailable | "This property is currently unavailable." |
| Too many attempts | Friendly rate-limit message |

## Troubleshooting

| Symptom | Check |
|---|---|
| `/api/health` shows `missing` items | Add those env vars in Vercel and redeploy |
| Provider returns 401/403 | API key/token wrong or expired |
| Template error (Meta 132000-series codes) | Template name/language mismatch, not approved, or wrong number of variables |
| Message accepted but never arrives | Owner not opted in, recipient number wrong (needs 91 prefix), recipient same as sender, provider wallet empty – check provider logs / Pabbly Task History |
| Every inquiry goes to email | Look at Vercel → Logs for `[inquiry] WhatsApp delivery failed` with the provider's error |
