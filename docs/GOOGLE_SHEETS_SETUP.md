# Google Sheets setup

Google Sheets is where the owner manages every listing. The website reads it with a **read-only** Google service account. You need two spreadsheets:

| Spreadsheet | Tabs | Service account access | Who else |
|---|---|---|---|
| **Property sheet** (public data) | `Properties`, `Media`, `Societies` | **Viewer** | Owner only (Editor) |
| **Inquiry log** (private customer data) | `Inquiries` | **Editor** | Owner only |

Keeping them separate means the website can never change listings, and customer names/numbers never sit in the property sheet.

---

## 1. Create the property sheet

1. Go to <https://sheets.google.com> → **Blank spreadsheet** → name it `SRM StayFinder – Properties`.
2. **File → Import → Upload** → choose `sheets-template/SRM-StayFinder-Properties-Template.xlsx` → **Replace spreadsheet** → **Import data**.
3. You now have tabs **How To Use**, **Properties**, **Media**, **Societies** with dropdowns for Category, AvailabilityStatus, Featured, Furnishing and PGType.
4. The yellow rows are **demo data**. Keep them while testing, then delete them and add real properties before launch.
5. Copy the sheet ID from the URL: `https://docs.google.com/spreadsheets/d/`**`THIS_PART`**`/edit` → this is `GOOGLE_SHEET_ID`.

> Tab names must be exactly `Properties`, `Media`, `Societies`. Column order can change, but keep the header names.

## 2. Create the inquiry log sheet

1. New blank spreadsheet → name it `SRM StayFinder – Inquiries (PRIVATE)`.
2. **File → Import** → `sheets-template/SRM-StayFinder-Inquiry-Log-Template.xlsx` → **Replace spreadsheet**.
3. Confirm the tab is called `Inquiries`. Copy its ID → `INQUIRY_SHEET_ID`.
4. Never share this sheet publicly. It holds customer names and numbers.

## 3. Create the Google service account

1. Open <https://console.cloud.google.com/> and create a project (e.g. `srm-stayfinder`).
2. **APIs & Services → Library** → search **Google Sheets API** → **Enable**.
3. **IAM & Admin → Service Accounts → Create service account**. Name it `stayfinder-website`. Skip the optional role steps.
4. Open the new service account → **Keys → Add key → Create new key → JSON** → download the file. Keep it safe and **never commit it to Git**.
5. From the JSON file:
   - `client_email` → `GOOGLE_SERVICE_ACCOUNT_EMAIL`
   - `private_key` → `GOOGLE_PRIVATE_KEY` (paste the whole value including `-----BEGIN PRIVATE KEY-----`; keep the `\n` sequences; wrap it in double quotes in `.env.local`. In Vercel you can paste it as-is.)
6. If your Google Workspace blocks service-account key creation, an admin must allow it for this project.

## 4. Share the sheets with the service account

- Property sheet → **Share** → paste the service-account email → **Viewer** → untick "Notify" → Share.
- Inquiry log → **Share** → same email → **Editor**.
- Do **not** use "Anyone with the link". The website reads through the API with its own credentials, so nothing needs to be public.

## 5. Column reference – `Properties` tab

| Column | Required | Example | Notes |
|---|---|---|---|
| PropertyID | ✅ | `AV102` | Unique, permanent. Letters, numbers, `-`, `_`. Becomes the URL `/property/AV102`. Never reuse an ID for a different property. |
| PropertyName | – | `Abode Valley – 3 BHK Flat` | If blank, built from Society + BHK. |
| Category | ✅ | `Society` | `Society`, `PG` or `Independent House`. |
| SocietyName | ✅ for Society | `Abode Valley` | Must match the `Societies` tab spelling. For PGs leave blank. |
| BHK | – | `3 BHK` / `Villa` | Flats & houses. |
| RoomType | – | `Single Room`, `Shared Room (2 sharing)` | Mainly PGs. |
| Rent | ✅ | `42000` | Monthly rent in ₹, number only (₹ and commas are tolerated). |
| Furnishing | – | `Fully Furnished` | Dropdown. |
| BuiltUpArea | – | `1,450 sq ft` | |
| Floor | – | `7th` | |
| Block | – | `Tower C` | Block / tower / wing. |
| Location | – | `Potheri, Chennai` | |
| Description | – | free text | Line breaks are kept. |
| Amenities | – | `Lift, Power backup, Gym` | Separate with commas, `|` or new lines. |
| ImageURLs | – | Cloudinary URLs | One per line (Alt+Enter / Ctrl+Enter in a cell) or separated by `|`. **First image = main photo.** |
| VideoURLs | – | Cloudinary video URLs | Same format. |
| Featured | – | `Yes` | Shows on the home page (up to 6; newest listings fill the rest). |
| AvailabilityStatus | ✅ | `Available` | `Available`, `Unavailable` or `Rented`. Only `Available` is shown. Anything unrecognised is treated as hidden. |
| CreatedDate | – | `2026-11-05` | Used to pick "recently added". `YYYY-MM-DD` or `DD/MM/YYYY`. |
| UpdatedDate | – | `2026-11-21` | Used in the sitemap. |
| PGType | – | `Boys` | Extra column for PGs: `Boys`, `Girls`, `Co-living`. |

### `Media` tab (optional, recommended for many photos)

One row per file. The website shows only rows whose PropertyID matches the property, so photos never mix between properties.

| PropertyID | MediaType | URL | Caption | SortOrder |
|---|---|---|---|---|
| AV102 | Image | https://res.cloudinary.com/…/AV102/01-living-room.jpg | Living room | 1 |
| AV102 | Video | https://res.cloudinary.com/…/AV102/walkthrough.mp4 | Walkthrough | 1 |

URLs in the `ImageURLs`/`VideoURLs` cells come first, then `Media` rows in `SortOrder`. Duplicates are removed. You can use either method or both.

### `Societies` tab

| Column | Notes |
|---|---|
| SocietyName | Display name, e.g. `VGN Southern Avenue` |
| Slug | URL part, e.g. `vgn-southern-avenue` → `/societies/vgn-southern-avenue`. If blank it is made from the name. Don't change it after sharing links. |
| Description, Location, Amenities | Shown on the society page |
| MapURL | Google Maps share link (optional) |
| ImageURL | Banner photo (optional; otherwise the first flat photo is used) |
| Active | `No` hides the society |
| SortOrder | 1, 2, 3 … order on the Societies page |

A society used in `Properties` but missing from this tab still gets a page automatically.

## 6. Everyday tasks

| Task | Do this in the sheet | Website result |
|---|---|---|
| Add a property | Add a row with a new PropertyID, `Available` | Appears within ~5 min |
| Change rent/details | Edit the cells | Updated within ~5 min |
| Rented out | Set AvailabilityStatus to `Rented` | Disappears from listings; its link shows "This property is currently unavailable." |
| Temporarily hide | `Unavailable` | Same as above |
| Remove permanently | Delete the row | Its link shows "Property not found" |
| Add a society | Add a row in `Societies` | New society page |

## 7. Make changes appear instantly (optional)

By default the website refreshes data every 5 minutes (`CATALOG_REVALIDATE_SECONDS`). To refresh immediately:

**Option A – bookmark:** open `https://www.srmstayfinder.com/api/revalidate?secret=YOUR_REVALIDATE_SECRET` after editing. (Keep this link private.)

**Option B – automatic, via Apps Script:**

1. In the property sheet: **Extensions → Apps Script**. Replace the code with:

```javascript
const SITE_URL = "https://www.srmstayfinder.com"; // your production URL

function refreshWebsite() {
  const secret = PropertiesService.getScriptProperties().getProperty("REVALIDATE_SECRET");
  const res = UrlFetchApp.fetch(SITE_URL + "/api/revalidate", {
    method: "post",
    headers: { "x-revalidate-secret": secret },
    muteHttpExceptions: true,
  });
  return res.getResponseCode();
}

// Runs on edit, at most once every 30 seconds
function onSheetEdit() {
  const cache = CacheService.getScriptCache();
  if (cache.get("recent")) return;
  cache.put("recent", "1", 30);
  refreshWebsite();
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("StayFinder")
    .addItem("Refresh website now", "refreshWebsite")
    .addToUi();
}
```

2. **Project Settings (⚙) → Script properties → Add** `REVALIDATE_SECRET` = the same value as on Vercel.
3. **Triggers (⏰) → Add trigger** → function `onSheetEdit`, event source *From spreadsheet*, event type *On edit* → Save and authorise.
4. Reload the sheet – a **StayFinder → Refresh website now** menu appears.

## 8. Security notes

- The website's credentials are server-side environment variables only; nothing about Google is sent to browsers.
- The property sheet is shared with the service account as **Viewer**, so even a bug in the website cannot modify listings.
- A public "published to web" sheet is **not** used. If you ever consider it: everything in that spreadsheet (all tabs, hidden columns, edit history views) becomes public, so it must never contain inquiries, owner phone numbers or private notes.
- Turn on 2-step verification for the owner's Google account.
- Rotate the service-account key if it is ever exposed (Google Cloud → service account → Keys → delete & create new → update Vercel).
