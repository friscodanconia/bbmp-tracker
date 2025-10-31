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
      <div className={`bg-white rounded-xl shadow-lg border border-gray-200 p-6 ${className}`}>
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className={`h-24 bg-gray-200 rounded ${i === 5 ? 'hidden md:block' : ''}`}></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (wards.length === 0) {
    return null;
  }

  // Color gradients for visual variety
  const gradients = [
    'from-blue-500 to-blue-600',
    'from-green-500 to-green-600',
    'from-purple-500 to-purple-600',
    'from-orange-500 to-orange-600',
    'from-indigo-500 to-indigo-600',
    'from-pink-500 to-pink-600',
  ];

  const formatSpending = (amount?: number) => {
    if (!amount) return 'N/A';
    const cr = amount / 10000000;
    return `₹${cr.toFixed(1)} Cr`;
  };

  return (
    <div className={`bg-white rounded-xl shadow-lg border border-gray-200 p-6 ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-gray-900">Explore Wards</h3>
        <Link 
          href="/wards" 
          className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center gap-1"
        >
          View All
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {wards.slice(0, 5).map((ward, index) => {
          // Hide 5th ward on mobile (show only 4)
          const isMobileHidden = index === 4;
          return (
            <motion.div
              key={ward.wardUid}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.05, y: -4 }}
              whileTap={{ scale: 0.95 }}
              className={isMobileHidden ? 'hidden md:block' : ''}
            >
              <Link href={`/ward/${ward.wardUid}`}>
                <div
                  className={`bg-gradient-to-br ${gradients[index % gradients.length]} text-white rounded-lg p-4 cursor-pointer transition-shadow hover:shadow-xl h-full flex flex-col justify-between`}
                  onMouseEnter={() => setSelectedWard(ward.wardUid)}
                  onMouseLeave={() => setSelectedWard(null)}
                >
                  <div>
                    <div className="text-2xl font-bold mb-1">{ward.wardNumberNew}</div>
                    <div className="text-xs opacity-90 line-clamp-2 mb-2">
                      {ward.wardNameOfficial}
                    </div>
                  </div>
                  {ward.totalSpending && (
                    <div className="text-xs opacity-90 mt-2 pt-2 border-t border-white/20">
                      {formatSpending(ward.totalSpending)}
                    </div>
                  )}
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-6 text-center">
        <Link
          href="/wards"
          className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-sm"
        >
          Browse all 243 wards
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </Link>
      </div>
    </div>
  );
}
