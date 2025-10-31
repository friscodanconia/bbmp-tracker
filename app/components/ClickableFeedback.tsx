'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface ClickableCardProps {
  href: string;
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function ClickableCard({ href, children, className = '', delay = 0 }: ClickableCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Link
        href={href}
        className={`block ${className}`}
      >
        {children}
      </Link>
    </motion.div>
  );
}

interface ClickableButtonProps {
  onClick?: () => void;
  children: ReactNode;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}

export function ClickableButton({ 
  onClick, 
  children, 
  className = '', 
  type = 'button',
  disabled = false 
}: ClickableButtonProps) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={className}
      whileHover={disabled ? {} : { scale: 1.02 }}
      whileTap={disabled ? {} : { scale: 0.98 }}
      transition={{ duration: 0.1 }}
    >
      {children}
    </motion.button>
  );
}

