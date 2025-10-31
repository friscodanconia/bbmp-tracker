'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useSpring } from 'framer-motion';

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  formatType?: 'currency' | 'number' | 'percentage';
}

export function AnimatedCounter({
  value,
  duration = 2,
  decimals = 0,
  prefix = '',
  suffix = '',
  className = '',
  formatType = 'number',
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '0px' });
  // Always initialize with the actual value to ensure it's visible
  const [displayValue, setDisplayValue] = useState(value);

  const spring = useSpring(value, {
    damping: 30,
    stiffness: 100,
  });

  useEffect(() => {
    // If in view, animate from 0 to value
    if (isInView) {
      setDisplayValue(0);
      spring.set(0);
      setTimeout(() => {
        spring.set(value);
      }, 50);
      
      const unsubscribe = spring.on('change', (latest) => {
        setDisplayValue(Number(latest.toFixed(decimals)));
      });
      return () => unsubscribe();
    }
  }, [isInView, value, spring, decimals]);

  // Update displayValue when value prop changes
  useEffect(() => {
    if (!isInView) {
      setDisplayValue(value);
    }
  }, [value, isInView]);

  const formatValue = (val: number) => {
    if (formatType === 'currency') {
      return `${prefix}${Math.round(val).toLocaleString('en-IN')}${suffix}`;
    }
    return `${prefix}${val.toLocaleString('en-IN', { maximumFractionDigits: decimals })}${suffix}`;
  };

  return (
    <motion.span
      ref={ref}
      className={className}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      {formatValue(displayValue)}
    </motion.span>
  );
}
