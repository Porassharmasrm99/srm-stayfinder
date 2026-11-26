"use client";

import { useCallback, useEffect, useRef, useState, type TouchEvent as ReactTouchEvent } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { optimizeImage } from "@/lib/cloudinary";
import { CloudImage } from "./CloudImage";

/**
 * Gallery for ONE property: only the URLs passed in (that property's own
 * media) are ever shown. Main image + thumbnails + full-screen viewer with
 * previous/next and keyboard arrows.
 */
export function PropertyGallery({ images, name }: { images: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const count = images.length;

  const go = useCallback((delta: number) => setIndex((i) => (count ? (i + delta + count) % count : 0)), [count]);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (viewerOpen && !d.open) d.showModal();
    if (!viewerOpen && d.open) d.close();
  }, [viewerOpen]);

  useEffect(() => {
    if (!viewerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewerOpen, go]);

  // Swipe support for phones
  const touchX = useRef<number | null>(null);
  const onTouchStart = (e: ReactTouchEvent) => (touchX.current = e.touches[0].clientX);
  const onTouchEnd = (e: ReactTouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    touchX.current = null;
  };

  if (count === 0) {
    return (
      <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-navy-50 sm:aspect-[16/10]">
        <CloudImage alt={name} priority />
      </div>
    );
  }

  return (
    <div>
      <div
        className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-navy-50 sm:aspect-[16/10]"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <button
          type="button"
          className="block h-full w-full cursor-zoom-in"
          onClick={() => setViewerOpen(true)}
          aria-label={`Open photo ${index + 1} of ${count} in full screen`}
        >
          <CloudImage
            key={images[index]}
            src={images[index]}
            alt={`${name} – photo ${index + 1}`}
            widths={[640, 960, 1280, 1600]}
            sizes="(min-width: 1024px) 66vw, 100vw"
            priority={index === 0}
          />
        </button>
        <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
          <Expand className="h-3.5 w-3.5" aria-hidden /> {index + 1} / {count}
        </span>
        {count > 1 && (
          <>
            <NavButton side="left" onClick={() => go(-1)} />
            <NavButton side="right" onClick={() => go(1)} />
          </>
        )}
      </div>

      {count > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto pb-1" aria-label="Photo thumbnails">
          {images.map((src, i) => (
            <li key={src} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index}
                className={`block h-16 w-24 overflow-hidden rounded-lg ring-2 ring-offset-1 sm:h-20 sm:w-28 ${
                  i === index ? "ring-navy-700" : "ring-transparent opacity-80 hover:opacity-100"
                }`}
              >
                <CloudImage src={src} alt="" widths={[160, 240]} sizes="112px" aspect={4 / 3} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialogRef}
        onClose={() => setViewerOpen(false)}
        aria-label={`${name} photos`}
        className="m-0 h-full max-h-none w-full max-w-none bg-black/95 p-0 text-white"
      >
        <div className="relative flex h-full w-full items-center justify-center" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={optimizeImage(images[index], 1920)}
            alt={`${name} – photo ${index + 1} of ${count}`}
            className="max-h-[88vh] max-w-[94vw] object-contain"
          />
          <p className="absolute left-4 top-4 text-sm text-white/80">
            {index + 1} / {count}
          </p>
          <button
            type="button"
            onClick={() => setViewerOpen(false)}
            className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            aria-label="Close full-screen photos"
          >
            <X className="h-6 w-6" aria-hidden />
          </button>
          {count > 1 && (
            <>
              <NavButton side="left" onClick={() => go(-1)} dark />
              <NavButton side="right" onClick={() => go(1)} dark />
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}

function NavButton({ side, onClick, dark = false }: { side: "left" | "right"; onClick: () => void; dark?: boolean }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      aria-label={side === "left" ? "Previous photo" : "Next photo"}
      className={`absolute top-1/2 -translate-y-1/2 ${side === "left" ? "left-3" : "right-3"} inline-flex h-11 w-11 items-center justify-center rounded-full ${
        dark ? "bg-white/10 text-white hover:bg-white/20" : "bg-white/90 text-navy-900 shadow hover:bg-white"
      }`}
    >
      <Icon className="h-6 w-6" aria-hidden />
    </button>
  );
}
