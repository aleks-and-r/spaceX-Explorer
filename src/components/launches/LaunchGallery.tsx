"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

interface LaunchGalleryProps {
  images: string[];
  missionName: string;
}

export function LaunchGallery({ images, missionName }: LaunchGalleryProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const isOpen = openIndex !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    else if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  const step = useCallback(
    (delta: number) =>
      setOpenIndex((i) =>
        i === null ? i : (i + delta + images.length) % images.length,
      ),
    [images.length],
  );

  const onKeyDown = (e: React.KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  };

  return (
    <section aria-label="Photo gallery">
      <h2 className="mb-4 text-lg font-semibold tracking-tight">Gallery</h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((src, i) => (
          <li key={src}>
            <button
              type="button"
              onClick={() => setOpenIndex(i)}
              className="group relative block aspect-video w-full overflow-hidden rounded-lg bg-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Image
                src={src}
                alt={`${missionName} — photo ${i + 1} of ${images.length}`}
                fill
                sizes="(min-width: 640px) 33vw, 50vw"
                className="object-cover transition-transform duration-200 group-hover:scale-105"
                loading={i === 0 ? "eager" : "lazy"}
                priority={i === 0}
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        onKeyDown={onKeyDown}
        onClose={() => setOpenIndex(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setOpenIndex(null);
        }}
        aria-label={`${missionName} photo viewer`}
        className="max-h-none max-w-none bg-transparent backdrop:bg-black/80"
      >
        {isOpen && (
          <div className="fixed inset-0 flex flex-col p-4">
            <div className="flex items-center justify-between text-white">
              <p aria-live="polite" className="text-sm font-medium">
                {openIndex + 1} / {images.length}
              </p>
              <button
                type="button"
                onClick={() => setOpenIndex(null)}
                aria-label="Close photo viewer"
                className="rounded-md px-3 py-1.5 text-sm font-medium hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              >
                Close ✕
              </button>
            </div>

            <div className="relative flex-1">
              <Image
                key={images[openIndex]}
                src={images[openIndex]}
                alt={`${missionName} — photo ${openIndex + 1} of ${images.length}`}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>

            {images.length > 1 && (
              <div className="flex justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous photo"
                  className="rounded-md bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next photo"
                  className="rounded-md bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </section>
  );
}
