'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { StreetViewThumbnail } from './StreetView';
import { cleanDescription } from '@/lib/description-utils';

interface FeaturedProject {
  workOrderId: string;
  workOrderNumber: string;
  description: string;
  category: string;
  sanctionedAmount: number;
  locationLat?: number | string;
  locationLng?: number | string;
  wardNumberNew: number;
}

interface FeaturedProjectsCarouselProps {
  projects: FeaturedProject[];
  autoRotate?: boolean;
  autoRotateInterval?: number;
}

export function FeaturedProjectsCarousel({
  projects,
  autoRotate = true,
  autoRotateInterval = 5000,
}: FeaturedProjectsCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!autoRotate || isPaused || projects.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % projects.length);
    }, autoRotateInterval);

    return () => clearInterval(interval);
  }, [autoRotate, autoRotateInterval, projects.length, isPaused]);

  if (!projects || projects.length === 0) return null;

  const currentProject = projects[currentIndex];

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="bg-paper border border-border rounded-xl overflow-hidden shadow-sm">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Link href={`/work-order/${currentProject.workOrderId}`}>
              <div className="grid md:grid-cols-[1fr,1fr] gap-0">
                {/* Image Section */}
                {currentProject.locationLat && currentProject.locationLng && (
                  <div className="relative h-64 md:h-[450px] border-b md:border-b-0 md:border-r border-border group overflow-hidden">
                    <StreetViewThumbnail
                      lat={currentProject.locationLat}
                      lng={currentProject.locationLng}
                      size="large"
                      className="h-full w-full object-cover grayscale transition-all duration-700 group-hover:grayscale-0 group-hover:scale-105"
                    />
                    <div className="absolute top-4 left-4 bg-canvas/90 backdrop-blur px-3 py-1 border border-border rounded-full">
                      <span className="text-xs font-mono font-bold text-ink uppercase tracking-wider">
                         {currentProject.category}
                      </span>
                    </div>
                  </div>
                )}

                {/* Content Section */}
                <div className="p-8 md:p-12 flex flex-col justify-between min-h-[300px] bg-canvas/50">
                  <div>
                    <div className="mb-6 flex items-center gap-3">
                       <div className="w-2 h-2 bg-accent rounded-full animate-pulse"></div>
                       <span className="text-xs font-mono text-ink-light uppercase tracking-widest">
                         Live Project
                       </span>
                    </div>
                    
                    <h3 className="text-2xl md:text-3xl font-display font-medium text-ink mb-6 leading-tight line-clamp-4">
                      {cleanDescription(currentProject.description, currentProject.category)}
                    </h3>
                    
                    <div className="flex flex-col gap-4 mb-8">
                      <div className="flex justify-between items-center py-3 border-b border-border/50">
                         <span className="text-sm text-ink-light font-sans">Budget Allocation</span>
                         <span className="text-xl font-mono font-medium text-ink">
                           {formatAmount(currentProject.sanctionedAmount)}
                         </span>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-border/50">
                         <span className="text-sm text-ink-light font-sans">Location</span>
                         <span className="text-sm font-mono text-ink">
                           Ward {currentProject.wardNumberNew}
                         </span>
                      </div>
                      <div className="flex justify-between items-center py-3 border-b border-border/50">
                         <span className="text-sm text-ink-light font-sans">Reference ID</span>
                         <span className="text-xs font-mono text-ink-light">
                           #{currentProject.workOrderNumber}
                         </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-accent font-mono text-sm uppercase tracking-wider group">
                    <span>View Ledger Entry</span>
                    <span className="group-hover:translate-x-2 transition-transform duration-300">→</span>
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        </AnimatePresence>

        {/* Navigation Dots */}
        {projects.length > 1 && (
          <div className="absolute bottom-6 right-6 md:left-6 md:right-auto flex gap-2 z-10">
            {projects.map((_, index) => (
              <button
                key={index}
                onClick={(e) => {
                  e.preventDefault();
                  setCurrentIndex(index);
                }}
                className={`h-1.5 transition-all duration-300 rounded-full ${
                  index === currentIndex
                    ? 'bg-accent w-8'
                    : 'bg-border w-2 hover:bg-ink-light'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
