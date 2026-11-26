# SRM StayFinder

**Find Your Next Home Near SRM** – a simple, mobile-first property catalogue for rental flats in societies, PG accommodations and independent houses near SRM University, Potheri, Chennai.

Visitors browse listings without logging in, open a property to see photos, videos and full details, and press **Send Inquiry**. They enter only their name and WhatsApp number, stay on the website, and see a success message. The owner receives the inquiry on WhatsApp. The owner manages every listing in **Google Sheets** – no code changes and no admin dashboard.

```
Visitor → Category → Society / property → Details & media → Send Inquiry
        → Name + WhatsApp number → Success message on the site
        → Owner gets a WhatsApp notification
```

---

## Contents

| | |
|---|---|
| [Features](#features) | [Tech stack & versions](#tech-stack--versions) |
| [Project structure](#project-structure) | [Quick start (local)](#quick-start-local) |
| [How it works](#how-it-works) | [Environment variables](#environment-variables) |
| [Scripts](#scripts) | [Setup guides](#setup-guides) |
| [Current status / what still needs your accounts](#current-status--what-still-needs-your-accounts) | |

---

## Features

- **Home page** – hero with tagline, three category cards, featured properties (live from Sheets), "Why choose us", owner call-to-action, footer.
- **Societies** – `/societies` lists every society; `/societies/[slug]` is one reusable template (banner, description, amenities, map link, every *available* flat in that society). No per-society hard-coded pages.
- **PGs** (`/pgs`) grouped Boys / Girls / Co-living, and **Independent Houses** (`/independent-houses`) grouped 1/2/3 BHK / Villas – simple jump links, no complex filters.
- **Property detail** – `/property/[PropertyID]`: gallery with thumbnails, full-screen viewer with previous/next (buttons, keyboard arrows, swipe), video player (hidden when there is no video), placeholder when there are no photos, all details (optional fields hidden when blank), sticky "Send Inquiry" bar on phones.
- **Inquiry popup** – native accessible `<dialog>`; only Name + WhatsApp Number; property auto-filled; Indian mobile validation (`+91` optional, spaces/dashes removed); duplicate-submit protection; privacy notice; exact success/failure messages from the brief.
- **Owner notification** – server-side only, via **Pabbly Connect → WhatsApp provider**, or directly via **AiSensy** or the **WhatsApp Cloud API**. Retries, private inquiry log (separate Google Sheet), fallback **email**, and a daily retry job. The visitor only sees success when the inquiry was delivered *or* safely stored.
- **Google Sheets as the CMS** – add/edit/remove rows; only `Available` rows are shown; PropertyID is the key; bad rows are skipped (never break the site); data cached and refreshed every 5 minutes, or instantly via a refresh link / Apps Script.
- **Cloudinary media** – URLs stored in Sheets (cell or separate `Media` tab); auto format/quality, responsive sizes, lazy loading, video posters.
- **SEO & sharing** – unique titles/descriptions (e.g. *"3 BHK Flat for Rent in Abode Valley, Potheri – SRM StayFinder"*), Open Graph/Twitter cards with the property photo, canonical URLs, `sitemap.xml`, `robots.txt`, JSON-LD structured data.
- **Security** – secrets only in server env vars, server-side validation and sanitising, honeypot + timing anti-spam, rate limiting, same-origin check, security headers, no customer accounts or passwords.
- **Error handling** – friendly "temporarily unavailable" state, property 404 page, "This property is currently unavailable." for rented/unavailable listings (no inquiry possible), image placeholders.
- **No** login, registration, dashboards, payments, booking calendar or advanced search – by design.

## Tech stack & versions

| Purpose | Choice | Version |
|---|---|---|
| Framework | Next.js (App Router) + React | 15.5.4 / 19.1.1 |
| Language | TypeScript | 5.9.2 |
| Styling | Tailwind CSS (+ PostCSS, Autoprefixer) | 3.4.17 |
| Icons | lucide-react | 0.468.0 |
| Runtime | Node.js | ≥ 20.9 (22 LTS recommended) |
| Data | Google Sheets API v4 (service account, REST + Node `crypto` – no `googleapis` package) | – |
| Media | Cloudinary delivery URLs | – |
| Notifications | Pabbly Connect webhook / AiSensy API / WhatsApp Cloud API; Resend for fallback email | – |
| Hosting | Vercel | – |
| QR codes | `qrcode` (dev dependency) | 1.5.4 |

Versions are pinned exactly in `package.json` so every install is identical. Unit tests use Node's built-in test runner – no extra test framework.

## Project structure

```
srm-stayfinder/
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx               # Navbar, footer, metadata, demo banner
│  │  ├─ page.tsx                 # Home
│  │  ├─ societies/page.tsx       # All societies
│  │  ├─ societies/[slug]/page.tsx# One reusable society template
│  │  ├─ pgs/page.tsx
│  │  ├─ independent-houses/page.tsx
│  │  ├─ property/[id]/page.tsx   # Property detail (+ not-found.tsx)
│  │  ├─ contact/ privacy/ terms/
│  │  ├─ api/inquiry/route.ts     # POST – inquiry submission
│  │  ├─ api/revalidate/route.ts  # refresh data after editing Sheets
│  │  ├─ api/cron/retry-inquiries/route.ts  # daily WhatsApp retry
│  │  ├─ api/health/route.ts      # configuration check (no secrets)
│  │  ├─ sitemap.ts robots.ts icon.svg error.tsx loading.tsx not-found.tsx
│  ├─ components/                 # Navbar, Footer, Hero, CategoryCard, PropertyCard,
│  │                              # PropertyGallery, PropertyVideos, InquiryModal, InquiryForm,
│  │                              # InquiryButton, CloudImage, States (Loading/Error/Empty), …
│  ├─ lib/
│  │  ├─ googleSheets.ts          # service-account auth + Sheets REST
│  │  ├─ properties.ts            # cached catalogue loader, fallbacks
│  │  ├─ propertyMapper.ts        # rows → typed objects, validation, media matching
│  │  ├─ cloudinary.ts            # URL optimisation
│  │  ├─ whatsapp.ts              # Pabbly / AiSensy / Meta providers + retry
│  │  ├─ inquiryService.ts inquiryStore.ts email.ts inquiryMessage.ts
│  │  ├─ validation.ts rateLimit.ts format.ts site.ts secrets.ts
│  ├─ types/ (property.ts, inquiry.ts)
│  ├─ data/sampleSheet.ts         # DEMO rows (same shape as the Sheet)
│  └─ styles/globals.css
├─ public/ (images/, og-default.png, qr/ after generating)
├─ sheets-template/               # .xlsx + .csv templates to import into Google Sheets
├─ scripts/                       # QR generator, template exporters
├─ tests/                         # unit tests (node:test)
├─ docs/                          # setup, deployment and testing guides
├─ .env.example  vercel.json  next.config.ts  tailwind.config.ts
```

## Quick start (local)

```bash
npm install
cp .env.example .env.local      # leave Sheets blank to start with demo data
npm run dev                     # http://localhost:3000
npm test                        # unit tests
npm run typecheck
npm run build && npm start      # production build
```

Without Google Sheets credentials, **development** automatically uses the demo rows in `src/data/sampleSheet.ts` and shows a yellow *"Demo data"* banner. Production never silently falls back to demo data (set `USE_SAMPLE_DATA=true` only for a deliberate demo deployment).

Sending an inquiry locally needs at least one delivery channel configured (WhatsApp provider, inquiry log sheet or fallback email); otherwise the form honestly shows the failure message. Check `http://localhost:3000/api/health` to see what is configured.

## How it works

**Property data.** `lib/properties.ts` reads the `Properties`, `Media` and `Societies` tabs with a read-only service account, maps them through `propertyMapper.ts`, and caches the result (tag `catalog`, default 300 s). If Google is briefly down, the last good copy is served; if there is none, pages show *"Property information is temporarily unavailable. Please try again later."*

**Inquiry pipeline** (`POST /api/inquiry`):
1. Same-origin check, size limit, rate limit (per IP and per phone), honeypot/timing bot check.
2. Server-side validation; phone normalised to `+91XXXXXXXXXX`.
3. Property re-read **fresh** from the Sheet – must exist and be `Available` (otherwise 404 / *"This property is currently unavailable."*). Rent, name and link come from the Sheet, never from the browser.
4. Logged to the private inquiry sheet → WhatsApp provider (3 attempts) → if that fails, fallback email and the row stays `pending-retry` for the daily cron.
5. Success is returned only if the WhatsApp provider accepted it, it was logged, or the email went out.

## Environment variables

See [`.env.example`](.env.example) for the full annotated list. Summary:

| Variable | Required | Notes |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Yes | Final https URL, e.g. `https://www.srmstayfinder.com` |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `GOOGLE_SHEET_ID` | Yes | Property sheet shared as **Viewer** |
| `INQUIRY_SHEET_ID` | Recommended | Separate private sheet, service account as **Editor** |
| `CLOUDINARY_CLOUD_NAME` | Optional | Informational; delivery needs no secret |
| `WHATSAPP_PROVIDER` | Yes | `pabbly` \| `aisensy` \| `meta` \| `none` |
| `WHATSAPP_NOTIFICATION_RECIPIENT` | For aisensy/meta | Owner number, e.g. `919876543210` |
| `PABBLY_WEBHOOK_URL` | For pabbly | Secret – server only |
| `AISENSY_API_KEY`, `AISENSY_CAMPAIGN_NAME` | For aisensy | |
| `WHATSAPP_CLOUD_ACCESS_TOKEN`, `WHATSAPP_CLOUD_PHONE_NUMBER_ID`, `WHATSAPP_TEMPLATE_NAME`, `WHATSAPP_TEMPLATE_LANGUAGE` | For meta | |
| `RESEND_API_KEY`, `FALLBACK_EMAIL_TO`, `FALLBACK_EMAIL_FROM` | Recommended | Backup email channel |
| `REVALIDATE_SECRET`, `CRON_SECRET` | Yes | Long random strings |
| `CATALOG_REVALIDATE_SECONDS`, `USE_SAMPLE_DATA`, `HERO_IMAGE_URL`, `NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_CONTACT_EMAIL` | Optional | |

Cloudinary API key/secret are **not** used: the owner uploads in the Cloudinary console and the site only reads public delivery URLs, so there is no Cloudinary secret to protect.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm test` | Unit tests (validation, mapper, media matching, message format, rate limiter, Cloudinary URLs) |
| `npm run typecheck` | TypeScript check |
| `npm run sheets:template` | Regenerate `sheets-template/*.csv` from the demo data |
| `python3 scripts/build_sheets_xlsx.py` | Rebuild the `.xlsx` templates (needs `openpyxl`) |
| `npm run qr -- https://www.your-domain.com` | Generate the QR code (refuses localhost/preview URLs) |

## Setup guides

1. [Google Sheets setup](docs/GOOGLE_SHEETS_SETUP.md) – template, service account, sharing, instant refresh
2. [Cloudinary setup](docs/CLOUDINARY_SETUP.md) – folders, uploading, copying URLs
3. [WhatsApp & Pabbly setup](docs/WHATSAPP_SETUP.md) – providers, template, opt-in, limitations, fallback email
4. [Deployment](docs/DEPLOYMENT.md) – GitHub, Vercel, env vars, domain, HTTPS, cron, QR code
5. [Testing checklist](docs/TESTING_CHECKLIST.md)

## Current status / what still needs your accounts

The code for every integration is complete, but **nothing external is connected yet**, because that needs your own accounts and verification. Until each item below is done and tested, do not treat that integration as working:

- [ ] Google Cloud service account + property sheet + inquiry log sheet
- [ ] Cloudinary account and real photos/videos
- [ ] WhatsApp Business API account (AiSensy or Meta), approved `new_property_inquiry` template, owner number opted in; Pabbly workflow if used
- [ ] Resend (or other) fallback email
- [ ] Vercel deployment, custom domain, HTTPS
- [ ] Real test inquiry received on the owner's WhatsApp
- [ ] QR code generated from the **production** URL and test-scanned
- [ ] Demo rows deleted from the sheet; Privacy Policy and Terms reviewed

Production URL: _to be added after deployment_.
