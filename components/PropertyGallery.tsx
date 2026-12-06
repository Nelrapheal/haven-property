'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { PropertyImage } from '@/lib/types';
import { SafeImage } from './SafeImage';

export function PropertyGallery({
  images,
  propertyTitle,
}: {
  images: PropertyImage[];
  propertyTitle: string;
}) {
  const safeImages: PropertyImage[] =
    images.length > 0
      ? images
      : [
          {
            id: 'fallback-1',
            url: '/images/haven/living-room.jpg',
            alt: propertyTitle,
            isCover: true,
          },
        ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const reduced = useReducedMotion();

  const current = safeImages[activeIndex] || safeImages[0];

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev === 0 ? safeImages.length - 1 : prev - 1));
  }, [safeImages.length]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev === safeImages.length - 1 ? 0 : prev + 1));
  }, [safeImages.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, goPrev, goNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || safeImages.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 40) {
      if (delta < 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  };

  return (
    <div>
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative aspect-[16/10] w-full overflow-hidden border border-[#E6E6DF] bg-[#E6E6DF]"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={reduced ? false : { opacity: 0.7 }}
            animate={{ opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0.7 }}
            transition={{ duration: 0.25 }}
            className="relative h-full w-full"
          >
            <SafeImage
              src={current.url}
              alt={current.alt || propertyTitle}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 to-transparent" />

        <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between gap-3">
          <span className="tabular-nums bg-[#252925]/85 px-3 py-1.5 text-xs font-medium text-white">
            {activeIndex + 1} / {safeImages.length}
          </span>

          <div className="flex items-center gap-2">
            {safeImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous property photograph"
                  className="inline-flex h-10 w-10 items-center justify-center bg-[#252925]/85 text-white transition-colors hover:bg-[#252925]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next property photograph"
                  className="inline-flex h-10 w-10 items-center justify-center bg-[#252925]/85 text-white transition-colors hover:bg-[#252925]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Open full-screen gallery"
              className="inline-flex h-10 items-center gap-1.5 bg-[#252925]/85 px-3 text-xs font-medium text-white transition-colors hover:bg-[#252925]"
            >
              <Expand className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Full view</span>
            </button>
          </div>
        </div>
      </div>

      {current.caption && (
        <p className="mt-2 text-xs text-[#68716D]">{current.caption}</p>
      )}

      {safeImages.length > 1 && (
        <div
          aria-label="Property gallery thumbnails"
          className="mt-3 grid grid-cols-4 gap-2.5 sm:grid-cols-6"
        >
          {safeImages.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View photograph ${idx + 1}`}
              aria-current={idx === activeIndex ? 'true' : undefined}
              className={`relative aspect-[4/3] overflow-hidden border transition-all ${
                idx === activeIndex
                  ? 'border-[#252925] ring-2 ring-[#78816D]'
                  : 'border-[#E6E6DF] opacity-75 hover:opacity-100'
              }`}
            >
              <SafeImage
                src={img.url}
                alt={img.alt || `${propertyTitle} view ${idx + 1}`}
                fill
                sizes="160px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label={`${propertyTitle} full-screen gallery`}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[#161816]/95 p-4 sm:p-6"
          >
            <div className="flex items-center justify-between text-white">
              <div className="text-sm font-medium">
                {propertyTitle}{' '}
                <span className="ml-2 tabular-nums text-xs text-[#E6E6DF]/70">
                  ({activeIndex + 1} / {safeImages.length})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close full-screen gallery"
                className="inline-flex h-11 w-11 items-center justify-center border border-white/20 bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative mx-auto my-4 flex w-full max-w-5xl flex-1 items-center justify-center"
            >
              <SafeImage
                src={current.url}
                alt={current.alt || propertyTitle}
                fill
                sizes="100vw"
                className="object-contain"
              />
              {safeImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous image"
                    className="absolute left-2 inline-flex h-12 w-12 items-center justify-center bg-black/60 text-white hover:bg-black/80"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next image"
                    className="absolute right-2 inline-flex h-12 w-12 items-center justify-center bg-black/60 text-white hover:bg-black/80"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </>
              )}
            </div>

            {current.caption && (
              <p className="text-center text-sm text-[#E6E6DF]">{current.caption}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
