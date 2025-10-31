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
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const [displayValue, setDisplayValue] = useState(0);

  const spring = useSpring(0, {
    damping: 30,
    stiffness: 100,
  });

  useEffect(() => {
    if (isInView) {
      spring.set(value);
      const unsubscribe = spring.on('change', (latest) => {
        setDisplayValue(Number(latest.toFixed(decimals)));
      });
      return () => unsubscribe();
    }
  }, [isInView, value, spring, decimals]);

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
      animate={isInView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.3 }}
    >
      {formatValue(displayValue)}
    </motion.span>
  );
}

