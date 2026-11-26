/**
 * Cloudinary delivery helpers. The owner uploads media in the Cloudinary
 * console and pastes the delivery URLs into Google Sheets. These helpers add
 * on-the-fly optimisation (format, quality, width) to those URLs.
 * No API key/secret is needed for delivery, so nothing secret lives here.
 */

const CLOUDINARY_HOST = /^https:\/\/res\.cloudinary\.com\/[^/]+\/(image|video)\/upload\//;

export function isCloudinaryUrl(url: string): boolean {
  return CLOUDINARY_HOST.test(url);
}

function insertTransformation(url: string, transformation: string): string {
  return url.replace(/\/(image|video)\/upload\//, (_m, kind: string) => `/${kind}/upload/${transformation}/`);
}

/** Optimised image URL. Non-Cloudinary URLs are returned unchanged. */
export function optimizeImage(url: string, width: number, opts: { height?: number; crop?: "fill" | "limit" } = {}): string {
  if (!isCloudinaryUrl(url) || !url.includes("/image/upload/")) return url;
  const parts = ["f_auto", "q_auto", `c_${opts.crop ?? "limit"}`, `w_${Math.round(width)}`];
  if (opts.height) parts.push(`h_${Math.round(opts.height)}`, "g_auto");
  return insertTransformation(url, parts.join(","));
}

/** srcset for responsive <img>. */
export function imageSrcSet(url: string, widths: number[], opts: { aspect?: number } = {}): string | undefined {
  if (!isCloudinaryUrl(url) || !url.includes("/image/upload/")) return undefined;
  return widths
    .map((w) => {
      const h = opts.aspect ? Math.round(w / opts.aspect) : undefined;
      return `${optimizeImage(url, w, { height: h, crop: h ? "fill" : "limit" })} ${w}w`;
    })
    .join(", ");
}

/** Optimised video URL (auto quality + codec). */
export function optimizeVideo(url: string): string {
  if (!isCloudinaryUrl(url) || !url.includes("/video/upload/")) return url;
  return insertTransformation(url, "q_auto");
}

/** First-frame JPG poster for a Cloudinary video; undefined otherwise. */
export function videoPoster(url: string, width = 960): string | undefined {
  if (!isCloudinaryUrl(url) || !url.includes("/video/upload/")) return undefined;
  const withTransform = insertTransformation(url, `so_0,f_jpg,q_auto,w_${width}`);
  return withTransform.replace(/\.(mp4|webm|mov|m4v)(\?.*)?$/i, ".jpg");
}

/** Social sharing image (1200×630) for Open Graph. */
export function ogImage(url: string): string {
  if (!isCloudinaryUrl(url) || !url.includes("/image/upload/")) return url;
  return insertTransformation(url, "f_jpg,q_auto,c_fill,g_auto,w_1200,h_630");
}
