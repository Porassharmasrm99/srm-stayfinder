# Deployment guide (GitHub + Vercel + custom domain)

Follow these in order. Nothing here assumes accounts or credentials already exist.

## 0. Prerequisites

- Node.js 22 LTS (or ≥ 20.9) and Git installed locally
- Accounts: GitHub, Vercel, Google Cloud, Cloudinary, your WhatsApp provider (AiSensy / Meta), Pabbly Connect (if used), Resend (recommended)
- The domain, e.g. `srmstayfinder.com`, bought from any registrar (GoDaddy, Namecheap, Hostinger, Google/Squarespace…)

## 1. Build and test locally

```bash
npm install
cp .env.example .env.local
npm test
npm run typecheck
npm run build
npm start            # visit http://localhost:3000
```

Fill `.env.local` progressively as you complete steps 3–6 and re-test.

## 2. Create the Git repository

```bash
git init
git add .
git commit -m "SRM StayFinder initial version"
```

Create an empty **private** repository on GitHub (e.g. `srm-stayfinder`), then:

```bash
git remote add origin https://github.com/<you>/srm-stayfinder.git
git branch -M main
git push -u origin main
```

`.gitignore` already excludes `.env*` files and service-account JSON keys. Run `git status` before every commit and make sure no secrets appear.

## 3. Google Sheets
Follow [GOOGLE_SHEETS_SETUP.md](GOOGLE_SHEETS_SETUP.md) → you get `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `GOOGLE_SHEET_ID`, `INQUIRY_SHEET_ID`.

## 4. Cloudinary
Follow [CLOUDINARY_SETUP.md](CLOUDINARY_SETUP.md) → upload media and paste URLs into the sheet.

## 5. Inquiry webhook (Pabbly) and 6. WhatsApp Business API
Follow [WHATSAPP_SETUP.md](WHATSAPP_SETUP.md) → you get the provider variables and (recommended) Resend email variables.

Generate the two maintenance secrets:

```bash
openssl rand -hex 24   # REVALIDATE_SECRET
openssl rand -hex 24   # CRON_SECRET
```

## 7. Deploy on Vercel

1. <https://vercel.com> → **Add New → Project** → import the GitHub repo. Framework preset: **Next.js** (auto-detected). Leave build settings at defaults.
2. Before clicking Deploy, open **Environment Variables** and add every variable from `.env.example` that applies to you, for the **Production** environment (and Preview if you want previews to work):
   - `NEXT_PUBLIC_SITE_URL` = `https://www.srmstayfinder.com` (final domain, even before it's connected)
   - Google, provider, email, secrets…
   - `GOOGLE_PRIVATE_KEY`: paste the full key. Both real line breaks and `\n` sequences work.
   - **Do not** set `USE_SAMPLE_DATA=true` in production unless you deliberately want the demo.
3. Click **Deploy**. When it finishes you get a `*.vercel.app` URL.
4. Open `https://<project>.vercel.app/api/health`. Expect:
   ```json
   { "ok": true, "dataSource": "google-sheets", "googleSheetsConfigured": true,
     "catalog": { "available": 18, … }, "whatsapp": { "configured": true, "missing": [] },
     "inquiryLogConfigured": true, "fallbackEmailConfigured": true }
   ```
   Fix anything missing (Settings → Environment Variables), then **Deployments → ⋯ → Redeploy** – env changes only apply after a redeploy.

The function region defaults to Washington D.C. For lower latency in India you can set **Settings → Functions → Region** to Mumbai (`bom1`).

## 8. Connect the custom domain

1. Vercel project → **Settings → Domains** → add `www.srmstayfinder.com` and `srmstayfinder.com`. Choose to redirect the apex to `www` (or the other way round – just be consistent with `NEXT_PUBLIC_SITE_URL`).
2. Vercel shows the DNS records to add at your registrar – typically:
   - `www` → **CNAME** → the value Vercel shows (e.g. `cname.vercel-dns.com` or a project-specific target)
   - apex `@` → **A** record → the IP Vercel shows
   Use exactly the values on the Vercel screen.
3. Wait until both domains show **Valid Configuration** (minutes to a few hours for DNS).

## 9. HTTPS

Vercel issues and renews SSL certificates automatically once DNS is valid – nothing to buy or install. Check that `http://srmstayfinder.com` redirects to `https://www.srmstayfinder.com`. The site also sends an HSTS header.

If `NEXT_PUBLIC_SITE_URL` changed, update it and **redeploy** (canonical URLs, sitemap and property links in WhatsApp messages use it).

## 10. Install the instant-refresh script (optional)
See section 7 of [GOOGLE_SHEETS_SETUP.md](GOOGLE_SHEETS_SETUP.md); use the production URL.

## 11. Test production
Work through [TESTING_CHECKLIST.md](TESTING_CHECKLIST.md) on the real domain, including a real inquiry that arrives on the owner's WhatsApp. Then:

- Delete the demo rows from the property sheet and add real listings
- Review the Privacy Policy and Terms pages
- Submit `https://www.srmstayfinder.com/sitemap.xml` in Google Search Console (optional)

## 12. Generate the QR code

Only after the domain works over HTTPS:

```bash
npm install            # if not already
npm run qr -- https://www.srmstayfinder.com
```

Creates `public/qr/srm-stayfinder-qr.png` (2048 px, for posters and visiting cards) and `public/qr/srm-stayfinder-qr.svg` (vector, any size). The script refuses `localhost`, IP addresses, non-HTTPS URLs and Vercel preview URLs, and adds `?utm_source=qr` so QR visits are identifiable.

- Scan with at least two phones (iPhone camera + Android/Google Lens) before printing.
- Print at least 2 × 2 cm on visiting cards and 5 × 5 cm or larger on posters, with white space around it.
- Commit and push the files if you want them downloadable at `/qr/srm-stayfinder-qr.png`.

**If the domain changes:** update `NEXT_PUBLIC_SITE_URL` in Vercel → redeploy → run `npm run qr -- https://<new-domain>` → replace printed material. Keep the old domain redirecting to the new one in Vercel so old QR codes keep working.

## Updating the site later

Push to `main` → Vercel builds and deploys automatically. Listing changes never need a deploy – they happen in Google Sheets.
