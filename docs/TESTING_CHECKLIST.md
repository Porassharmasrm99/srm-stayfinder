# Testing checklist

Tick each item on **the production domain** (and on a phone). Automated unit tests cover the logic marked 🤖 (`npm test`).

## Automated (🤖 `npm test`)
- [ ] Indian mobile validation & normalisation (`+91`, spaces, dashes, leading 0, invalid numbers)
- [ ] Name validation (Indian scripts allowed, digits/markup rejected)
- [ ] Sheet rows → properties; invalid rows skipped with warnings; duplicate IDs; blank optional fields
- [ ] Society filtering (Abode Valley shows only AV101–AV103; rented AV104 hidden)
- [ ] Media matched to the correct PropertyID only; Cloudinary URLs with commas kept; order & de-duplication
- [ ] Notification text and template parameters match the required format
- [ ] Rate limiter, Cloudinary URL transformations, rent formatting

## Homepage
- [ ] Loads quickly on mobile data; hero, tagline, Browse Properties button (scrolls to categories)
- [ ] Three category cards (Societies, PGs, Independent Houses) open the right pages
- [ ] Featured properties come from the sheet (change `Featured` → appears after refresh)
- [ ] Navbar links work; mobile menu opens/closes; footer links (Privacy, Terms, WhatsApp inquiry → /contact)

## Society pages
- [ ] `/societies` lists all societies from the `Societies` tab
- [ ] `/societies/abode-valley` shows only Abode Valley flats
- [ ] `/societies/estancia`, `/vgn-southern-avenue`, `/aishwarya`, `/travancore` each show their own flats
- [ ] Society with no available flats shows the empty message, not an error
- [ ] Unknown slug → 404 page

## PGs & independent houses
- [ ] PGs grouped Boys / Girls / Co-living; cards show PG type, room type, rent, location, furnishing
- [ ] Houses grouped 1/2/3 BHK / Villas

## Property detail pages
- [ ] Correct details for the ID in the URL (compare with the sheet row)
- [ ] Only that property's photos appear; thumbnails, previous/next, full-screen viewer, swipe, keyboard arrows
- [ ] Video plays when a VideoURL exists; section hidden when it doesn't
- [ ] No photos → placeholder; broken image URL → placeholder
- [ ] Blank optional fields are not displayed
- [ ] Rented/Unavailable property URL → "This property is currently unavailable." and no inquiry button
- [ ] Deleted / unknown ID → "Property not found" 404 page
- [ ] Share link in WhatsApp → preview shows the property title and photo

## Inquiry popup
- [ ] "Send Inquiry" opens the popup (desktop button and sticky mobile bar)
- [ ] Property name, rent and ID are shown automatically
- [ ] Empty name / empty number / `12345` / `+1 555…` show messages beside the fields
- [ ] `98765 43210`, `+91 98765-43210`, `09876543210` are accepted
- [ ] Button shows "Submitting…" and cannot be pressed twice
- [ ] Success message exactly: "Your inquiry has been submitted successfully! We will contact you shortly."
- [ ] Visitor stays on the site (no WhatsApp redirect); Esc / ✕ / backdrop closes the popup
- [ ] Privacy notice visible; keyboard-only use works (Tab, Enter, Esc)
- [ ] With the provider deliberately mis-configured on a preview deployment and no log/email → failure message "Unable to submit your inquiry right now. Please try again."

## WhatsApp integration (real test)
- [ ] Inquiry arrives on the owner's WhatsApp within a minute
- [ ] Customer name correct
- [ ] Customer number correct (`+91…`)
- [ ] Property ID correct
- [ ] Rent correct (matches the sheet, not editable by the visitor)
- [ ] Property link opens the right page on the production domain
- [ ] Row appears in the inquiry log with Status `delivered`
- [ ] Break the provider key temporarily → fallback email arrives, row is `pending-retry`; restore key → cron (or `curl -H "Authorization: Bearer $CRON_SECRET" https://<domain>/api/cron/retry-inquiries`) delivers it and sets `delivered`
- [ ] Contact page general inquiry arrives with Property ID `GENERAL`

## Google Sheets
- [ ] Add a property row → appears (≤ 5 min, or instantly with refresh)
- [ ] Edit rent → updated on card and detail page
- [ ] Set `Rented` / `Unavailable` → disappears from listings and featured
- [ ] Delete row → removed; old link shows 404
- [ ] Row with bad rent / missing ID / wrong category → site still works; warning in Vercel logs; `/api/health` shows `dataWarnings`
- [ ] Revoke the service account's access temporarily → pages show "Property information is temporarily unavailable…" (or the last good copy) instead of a blank page

## Security & spam
- [ ] View page source / browser dev tools: no Google key, webhook URL, API key or token anywhere
- [ ] `/api/health` reveals only true/false and counts
- [ ] 7 rapid submissions from one device → rate-limit message
- [ ] `/api/revalidate` without the secret → 401; `/api/cron/retry-inquiries` without the bearer → 401
- [ ] `git log -p | grep -i "private key"` finds nothing

## Deployment
- [ ] `https://www.<domain>` loads with a valid padlock; `http://` and apex redirect to it
- [ ] `/sitemap.xml` and `/robots.txt` use the production domain
- [ ] QR code (PNG and SVG) opens the production homepage on two different phones
- [ ] Layout checked on: small phone (360 px), large phone, tablet, laptop, desktop
- [ ] Lighthouse (Chrome DevTools) on mobile: Performance, Accessibility, SEO all green or close
