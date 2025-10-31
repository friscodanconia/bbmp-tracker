'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

interface InteractiveWardExplorerProps {
  className?: string;
}

export function InteractiveWardExplorer({ className = '' }: InteractiveWardExplorerProps) {
  // Simplified version - can be enhanced with actual map integration later
  // For now, shows a visual grid of popular wards that can be clicked
  
  const popularWards = [
    { id: 87, name: 'Koramangala', spending: '45.2 Cr', color: 'blue' },
    { id: 88, name: 'Domlur', spending: '38.7 Cr', color: 'green' },
    { id: 89, name: 'Konena Agrahara', spending: '52.1 Cr', color: 'purple' },
  ];

  return (
    <div className={`bg-white rounded-xl shadow-lg border border-gray-200 p-6 ${className}`}>
      <h3 className="text-xl font-bold text-gray-900 mb-4">Explore Wards</h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {popularWards.map((ward, index) => (
          <motion.div
            key={ward.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.05, y: -4 }}
          >
            <Link href={`/ward/${ward.id}`}>
              <div className={`bg-gradient-to-br from-${ward.color}-500 to-${ward.color}-600 text-white rounded-lg p-4 cursor-pointer transition-shadow hover:shadow-xl`}>
                <div className="text-sm font-medium opacity-90 mb-1">Ward {ward.id}</div>
                <div className="text-lg font-bold mb-1">{ward.name}</div>
                <div className="text-sm opacity-90">₹{ward.spending}</div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
      <Link href="/wards" className="mt-4 inline-block text-blue-600 hover:text-blue-700 font-medium text-sm">
        View All 243 Wards →
      </Link>
    </div>
  );
}

