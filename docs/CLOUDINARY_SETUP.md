# Cloudinary setup (photos & videos)

Cloudinary stores and delivers property photos and videos. The owner uploads in the Cloudinary website and pastes the file URLs into Google Sheets. The website automatically optimises them (WebP/AVIF where supported, auto quality, correct size for each screen, lazy loading).

No Cloudinary API key or secret is used by the website, so there is nothing secret to leak.

## 1. Create the account

1. Sign up at <https://cloudinary.com> (the free plan is enough to start).
2. Note your **Cloud name** (Dashboard). Optionally set `CLOUDINARY_CLOUD_NAME` in Vercel (used only by `/api/health`).

## 2. Folder structure

Create folders in **Media Library** like this:

```
SRM-StayFinder/
  Abode-Valley/
    AV101/
    AV102/
  Estancia/
    ES201/
  PG/
    PG601/
  Independent-Houses/
    IH701/
```

Folder = property ID, so photos for one property are always together.

## 3. Upload

1. Open the property's folder → **Upload** → drag in the files.
   - Photos: JPG, JPEG, PNG or WebP. Landscape (4:3 or 16:9) photos look best. Up to ~5 MB each is fine – Cloudinary shrinks them for visitors.
   - Videos: MP4 (H.264). Keep walkthroughs short (under 1–2 minutes) – the free plan has bandwidth limits.
2. Name files so they sort in the order you want: `01-living-room.jpg`, `02-bedroom.jpg`, `03-kitchen.jpg`, `04-bathroom.jpg`, `05-balcony.jpg`, `06-exterior.jpg`, `walkthrough.mp4`.
3. Make sure the asset is **public** (default "upload" delivery type). Private/authenticated assets will not display.

## 4. Copy the URLs into Google Sheets

1. Click a file → **Copy URL** (the "Original" delivery URL), e.g.
   `https://res.cloudinary.com/<cloud-name>/image/upload/v1732600000/SRM-StayFinder/Abode-Valley/AV102/01-living-room.jpg`
2. Paste into either:
   - the property's **ImageURLs** cell (one URL per line – press Ctrl+Enter / Alt+Enter for a new line inside a cell – or separate with `|`), or
   - the **Media** tab: one row per file with PropertyID, MediaType (`Image`/`Video`), URL, Caption, SortOrder.
3. The **first image** becomes the main photo on cards and the gallery.
4. Videos go in **VideoURLs** or Media rows with `Video`.

Do not paste the images themselves into the sheet – only URLs.

## 5. What the website does with the URLs

| Where | Transformation |
|---|---|
| Listing cards | `f_auto,q_auto,c_fill,w_400…1280,h_…` (4:3 crop, responsive `srcset`) |
| Gallery | `f_auto,q_auto,c_limit` up to 1600 px; full-screen view 1920 px |
| Social share image | `c_fill,w_1200,h_630` |
| Video | `q_auto`; poster = first frame as JPG |

Missing or broken images automatically show a "Photos coming soon" placeholder. If a property has no video, the video section is hidden.

Non-Cloudinary `https://` image links also work (shown without optimisation).

## 6. Tips

- Replacing a photo? Upload the new file and update the URL in the sheet (Cloudinary URLs include a version number, so old copies won't be cached).
- Deleting a file in Cloudinary breaks its URL – remove it from the sheet too.
- Watch usage under **Dashboard → Usage**; videos use the most bandwidth.
