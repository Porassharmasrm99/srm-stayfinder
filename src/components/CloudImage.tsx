"use client";

import { useEffect, useRef, useState } from "react";
import { imageSrcSet, optimizeImage } from "@/lib/cloudinary";

export const PLACEHOLDER_IMAGE = "/images/property-placeholder.svg";

interface CloudImageProps {
  src?: string;
  alt: string;
  /** Rendered width breakpoints for srcset */
  widths?: number[];
  sizes?: string;
  /** width / height, e.g. 4/3 – crops Cloudinary images to this ratio */
  aspect?: number;
  className?: string;
  priority?: boolean;
}

/**
 * <img> with Cloudinary optimisation (f_auto, q_auto, responsive widths),
 * native lazy-loading and an automatic placeholder when the image is missing
 * or fails to load.
 */
export function CloudImage({
  src,
  alt,
  widths = [400, 640, 960, 1280],
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  aspect,
  className = "",
  priority = false,
}: CloudImageProps) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => setFailed(false), [src]);

  // Catch errors that happened before React hydrated (onError would be missed).
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0 && src) setFailed(true);
  }, [src]);

  const usePlaceholder = !src || failed;
  const largest = widths[widths.length - 1];
  const finalSrc = usePlaceholder
    ? PLACEHOLDER_IMAGE
    : optimizeImage(src, largest, aspect ? { height: Math.round(largest / aspect), crop: "fill" } : {});
  const srcSet = usePlaceholder ? undefined : imageSrcSet(src, widths, { aspect });

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={finalSrc}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={usePlaceholder && alt ? `${alt} – photo coming soon` : alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
