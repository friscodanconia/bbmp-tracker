'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { StreetViewThumbnail } from './StreetView';
import { CategoryIconBadge } from './CategoryIcons';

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

  const cleanDescription = (description: string, category?: string): string => {
    if (!description) return category ? `${category} Work Order` : 'Work Order';
    
    // Remove HTML tags
    let cleaned = description.replace(/<[^>]*>/g, '');
    
    // Remove work order numbers/IDs at the start (e.g., "WO12345:", "12345-", etc.)
    cleaned = cleaned.replace(/^[\d\s\-WO:\/]+/i, '');
    
    // If description contains colons or dashes, extract text after them
    const colonMatch = cleaned.match(/[:–-]\s*(.+)/);
    if (colonMatch) {
      cleaned = colonMatch[1];
    }
    
    // Remove any remaining leading numbers or codes
    cleaned = cleaned.replace(/^[\d\s\-]+/, '');
    
    // Trim whitespace
    cleaned = cleaned.trim();
    
    // If after cleaning we have nothing meaningful, use category or fallback
    if (!cleaned || cleaned.length < 3) {
      return category ? `${category} Work Order` : 'Work Order';
    }
    
    // Capitalize first letter
    if (cleaned.length > 0) {
      cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    }
    
    // Limit length
    if (cleaned.length > 120) {
      cleaned = cleaned.substring(0, 120).trim() + '...';
    }
    
    return cleaned;
  };

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.3 }}
          >
            <Link href={`/work-order/${currentProject.workOrderId}`}>
              <div className="grid md:grid-cols-[0.9fr,1.1fr] gap-0">
                {/* Image Section */}
                {currentProject.locationLat && currentProject.locationLng && (
                  <div className="relative h-64 md:h-[400px] md:max-h-[400px]">
                    <StreetViewThumbnail
                      lat={currentProject.locationLat}
                      lng={currentProject.locationLng}
                      size="large"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute top-4 left-4">
                      <CategoryIconBadge category={currentProject.category} size="md" />
                    </div>
                  </div>
                )}

                {/* Content Section */}
                <div className="p-6 md:p-8 flex flex-col justify-center min-h-[300px]">
                  <div className="mb-4">
                    <span className="text-xs font-mono text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      #{currentProject.workOrderNumber}
                    </span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-4 line-clamp-3">
                    {cleanDescription(currentProject.description, currentProject.category)}
                  </h3>
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span className="text-lg font-bold text-gray-900">
                        {formatAmount(currentProject.sanctionedAmount)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                      </svg>
                      <span className="text-gray-600">Ward {currentProject.wardNumberNew}</span>
                    </div>
                  </div>
                  <div className="text-blue-600 font-semibold flex items-center gap-2 group">
                    View Details
                    <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        </AnimatePresence>

        {/* Navigation Dots */}
        {projects.length > 1 && (
          <div className="absolute bottom-4 right-4 flex gap-2">
            {projects.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`h-2 rounded-full transition-all ${
                  index === currentIndex
                    ? 'bg-white w-8'
                    : 'bg-white/50 w-2 hover:bg-white/75'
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

