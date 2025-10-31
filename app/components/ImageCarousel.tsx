'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { StreetViewThumbnail } from './StreetView';

interface ImageCarouselProps {
  images: Array<{
    lat: number | string;
    lng: number | string;
    heading?: number;
    label?: string;
    beforeAfter?: {
      before: { lat: number | string; lng: number | string; heading?: number };
      after: { lat: number | string; lng: number | string; heading?: number };
    };
  }>;
  autoRotate?: boolean;
  autoRotateInterval?: number;
  className?: string;
  onImageClick?: (index: number) => void;
}

export function ImageCarousel({
  images,
  autoRotate = false,
  autoRotateInterval = 5000,
  className = '',
  onImageClick,
}: ImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Auto-rotate logic
  useEffect(() => {
    if (!autoRotate || isPaused || images.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, autoRotateInterval);

    return () => clearInterval(interval);
  }, [autoRotate, autoRotateInterval, images.length, isPaused]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  if (!images || images.length === 0) return null;

  const currentImage = images[currentIndex];

  return (
    <div
      className={`relative ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Main Image Display */}
      <div className="relative aspect-video overflow-hidden rounded-xl bg-gray-100">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0"
          >
            {currentImage.beforeAfter ? (
              // Before/After Comparison View
              <div className="grid grid-cols-2 gap-2 h-full">
                <div className="relative">
                  <StreetViewThumbnail
                    lat={currentImage.beforeAfter.before.lat}
                    lng={currentImage.beforeAfter.before.lng}
                    heading={currentImage.beforeAfter.before.heading}
                    className="h-full"
                  />
                  <div className="absolute top-2 left-2 bg-red-500/90 text-white text-xs px-2 py-1 rounded font-semibold">
                    Before
                  </div>
                </div>
                <div className="relative">
                  <StreetViewThumbnail
                    lat={currentImage.beforeAfter.after.lat}
                    lng={currentImage.beforeAfter.after.lng}
                    heading={currentImage.beforeAfter.after.heading}
                    className="h-full"
                  />
                  <div className="absolute top-2 right-2 bg-green-500/90 text-white text-xs px-2 py-1 rounded font-semibold">
                    After
                  </div>
                </div>
              </div>
            ) : (
              // Single Image View
              <div
                className="h-full cursor-pointer"
                onClick={() => onImageClick?.(currentIndex)}
              >
                <StreetViewThumbnail
                  lat={currentImage.lat}
                  lng={currentImage.lng}
                  heading={currentImage.heading}
                  className="h-full"
                />
                {currentImage.label && (
                  <div className="absolute bottom-2 left-2 bg-black/70 text-white text-sm px-3 py-1 rounded">
                    {currentImage.label}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation Arrows */}
        {images.length > 1 && (
          <>
            <button
              onClick={goToPrevious}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white backdrop-blur-sm rounded-full p-2 shadow-lg transition-all hover:scale-110"
              aria-label="Previous image"
            >
              <svg className="w-5 h-5 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={goToNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white backdrop-blur-sm rounded-full p-2 shadow-lg transition-all hover:scale-110"
              aria-label="Next image"
            >
              <svg className="w-5 h-5 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}
      </div>

      {/* Dots Indicator */}
      {images.length > 1 && (
        <div className="flex justify-center gap-2 mt-3">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-2 rounded-full transition-all ${
                index === currentIndex
                  ? 'bg-blue-600 w-8'
                  : 'bg-gray-300 w-2 hover:bg-gray-400'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}

      {/* Image Counter */}
      {images.length > 1 && (
        <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
          {currentIndex + 1} / {images.length}
        </div>
      )}
    </div>
  );
}

