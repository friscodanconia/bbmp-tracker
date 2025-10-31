'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

interface HomeButtonProps {
  className?: string;
  variant?: 'icon' | 'text' | 'both';
}

export function HomeButton({ className = '', variant = 'both' }: HomeButtonProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <Link
        href="/"
        className={`inline-flex items-center gap-2 font-semibold transition-colors group ${
          className || 'text-blue-600 hover:text-blue-700'
        }`}
      >
        {(variant === 'icon' || variant === 'both') && (
          <svg
            className="w-5 h-5 group-hover:-translate-x-1 transition-transform"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
            />
          </svg>
        )}
        {(variant === 'text' || variant === 'both') && (
          <span>Namma City</span>
        )}
      </Link>
    </motion.div>
  );
}

