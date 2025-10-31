'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, PanInfo, useMotionValue } from 'framer-motion';
import { useSwipeable } from 'react-swipeable';

interface SwipeableCardDeckProps {
  children: React.ReactNode[];
  className?: string;
  showDots?: boolean;
}

export function SwipeableCardDeck({
  children,
  className = '',
  showDots = true,
}: SwipeableCardDeckProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handlers = useSwipeable({
    onSwipedLeft: () => {
      if (currentIndex < children.length - 1) {
        setCurrentIndex(currentIndex + 1);
      }
    },
    onSwipedRight: () => {
      if (currentIndex > 0) {
        setCurrentIndex(currentIndex - 1);
      }
    },
    trackMouse: true,
    preventScrollOnSwipe: true,
  });

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 50;
    if (info.offset.x > threshold && currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    } else if (info.offset.x < -threshold && currentIndex < children.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
    setIsDragging(false);
  };

  return (
    <div className={`relative ${className}`}>
      {/* Mobile: Swipeable Container */}
      <div
        {...handlers}
        ref={containerRef}
        className="md:hidden overflow-hidden"
      >
        <motion.div
          className="flex"
          animate={{
            x: `-${currentIndex * 100}%`,
          }}
          transition={{
            type: 'spring',
            stiffness: 300,
            damping: 30,
          }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          onDragStart={() => setIsDragging(true)}
          onDragEnd={handleDragEnd}
          style={{ width: `${children.length * 100}%` }}
        >
          {children.map((child, index) => (
            <div
              key={index}
              className="w-full flex-shrink-0 px-2"
              style={{ width: `${100 / children.length}%` }}
            >
              {child}
            </div>
          ))}
        </motion.div>
      </div>

      {/* Desktop: Grid Layout */}
      <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {children}
      </div>

      {/* Dots Indicator (Mobile only) */}
      {showDots && children.length > 1 && (
        <div className="flex justify-center gap-2 mt-4 md:hidden">
          {children.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`h-2 rounded-full transition-all ${
                index === currentIndex
                  ? 'bg-blue-600 w-8'
                  : 'bg-gray-300 w-2 hover:bg-gray-400'
              }`}
              aria-label={`Go to card ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

