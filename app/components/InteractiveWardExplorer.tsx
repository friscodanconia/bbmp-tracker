'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { getApiBaseUrl } from '@/lib/api';

interface Ward {
  wardUid: string;
  wardNumberNew: number;
  wardNameOfficial: string;
  totalSpending?: number;
}

interface InteractiveWardExplorerProps {
  className?: string;
}

export function InteractiveWardExplorer({ className = '' }: InteractiveWardExplorerProps) {
  const [wards, setWards] = useState<Ward[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedWard, setSelectedWard] = useState<string | null>(null);

  useEffect(() => {
    async function fetchWards() {
      try {
        const res = await fetch(`${getApiBaseUrl()}/api/wards?limit=5&sort_by=total_spending&sort_order=desc`);
        if (res.ok) {
          const data = await res.json();
          setWards(data.wards || []);
        }
      } catch (error) {
        console.error('Error fetching wards:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchWards();
  }, []);

  if (isLoading) {
    return (
      <div className={`bg-canvas p-6 ${className}`}>
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-paper rounded w-1/3"></div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className={`h-24 bg-paper rounded ${i === 5 ? 'hidden md:block' : ''}`}></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (wards.length === 0) {
    return null;
  }

  const formatSpending = (amount?: number) => {
    if (!amount) return 'N/A';
    const cr = amount / 10000000;
    return `₹${cr.toFixed(1)} Cr`;
  };

  return (
    <div className={`bg-paper border border-border p-8 ${className}`}>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {wards.slice(0, 5).map((ward, index) => {
          const isMobileHidden = index === 4;
          return (
            <motion.div
              key={ward.wardUid}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className={isMobileHidden ? 'hidden md:block' : ''}
            >
              <Link href={`/ward/${ward.wardUid}`}>
                <div
                  className="bg-canvas border border-border hover:border-accent hover:shadow-md transition-all duration-300 p-4 h-full flex flex-col justify-between group relative overflow-hidden"
                  onMouseEnter={() => setSelectedWard(ward.wardUid)}
                  onMouseLeave={() => setSelectedWard(null)}
                >
                  <div className="absolute top-0 right-0 w-12 h-12 bg-accent/5 rounded-bl-full -mr-2 -mt-2 transition-transform group-hover:scale-150"></div>
                  
                  <div>
                    <div className="text-3xl font-display font-bold mb-1 text-ink group-hover:text-accent transition-colors">
                      {ward.wardNumberNew}
                    </div>
                    <div className="text-xs font-sans text-ink-light uppercase tracking-wider line-clamp-2 mb-3">
                      {ward.wardNameOfficial}
                    </div>
                  </div>
                  {ward.totalSpending && (
                    <div className="text-sm font-mono text-ink border-t border-border pt-2 mt-2">
                      {formatSpending(ward.totalSpending)}
                    </div>
                  )}
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-8 text-center border-t border-border/50 pt-6">
        <Link
          href="/wards"
          className="inline-flex items-center gap-2 text-ink hover:text-accent font-mono text-xs uppercase tracking-widest transition-colors"
        >
          View Full Map Registry
          <span className="text-lg leading-none">→</span>
        </Link>
      </div>
    </div>
  );
}
