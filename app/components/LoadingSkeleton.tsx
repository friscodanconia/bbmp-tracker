'use client';

import { motion } from 'framer-motion';

interface LoadingSkeletonProps {
  className?: string;
  variant?: 'card' | 'text' | 'image' | 'circle';
  count?: number;
}

export function LoadingSkeleton({ 
  className = '', 
  variant = 'card',
  count = 1 
}: LoadingSkeletonProps) {
  const shimmer = 'animate-shimmer bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 bg-[length:200%_100%]';

  const variants = {
    card: 'rounded-xl h-32',
    text: 'rounded h-4',
    image: 'rounded-lg aspect-video',
    circle: 'rounded-full w-12 h-12',
  };

  const baseClasses = `${shimmer} ${variants[variant]} ${className}`;

  if (count > 1) {
    return (
      <div className="space-y-3">
        {Array.from({ length: count }).map((_, i) => (
          <motion.div
            key={i}
            className={baseClasses}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.1 }}
          />
        ))}
      </div>
    );
  }

  return <motion.div className={baseClasses} initial={{ opacity: 0 }} animate={{ opacity: 1 }} />;
}

// Add shimmer animation to globals.css
export const shimmerStyles = `
@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}
`;

