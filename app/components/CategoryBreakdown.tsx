'use client';

import { motion } from 'framer-motion';
import { CategoryIconBadge, getCategoryIcon } from './CategoryIcons';

interface Category {
  category: string;
  count: number;
  totalSpent: number;
}

interface CategoryBreakdownProps {
  categories: Category[];
  onCategorySelect: (category: string | null) => void;
  selectedCategory: string | null;
}

export function CategoryBreakdown({ 
  categories, 
  onCategorySelect, 
  selectedCategory 
}: CategoryBreakdownProps) {
  const maxSpent = Math.max(...categories.map(c => c.totalSpent));
  
  const formatCurrency = (amount: number) => {
    const formatted = new Intl.NumberFormat('en-IN', { 
      notation: 'compact',
      maximumFractionDigits: 1 
    }).format(amount);
    return `₹${formatted}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 mb-8"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900">Spending by Category</h3>
        {selectedCategory && (
          <motion.button
            onClick={() => onCategorySelect(null)}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Clear filter
          </motion.button>
        )}
      </div>

      {/* Desktop: Bar Chart */}
      <div className="hidden md:block space-y-3">
        {categories.map((cat, index) => {
          const iconConfig = getCategoryIcon(cat.category);
          const isSelected = selectedCategory === cat.category;
          
          return (
            <motion.button
              key={cat.category}
              onClick={() => onCategorySelect(isSelected ? null : cat.category)}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ x: 4 }}
              className={`w-full text-left group transition-all ${
                isSelected 
                  ? 'ring-2 ring-blue-500 rounded-lg p-2' 
                  : 'p-2 hover:bg-gray-50 rounded-lg'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-3">
                  <div className={`${iconConfig.bgColor} ${iconConfig.color} p-2 rounded-lg`}>
                    {iconConfig.icon}
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {cat.category}
                  </span>
                </div>
                <span className="text-sm text-gray-600">
                  {formatCurrency(cat.totalSpent)} • {cat.count} projects
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <motion.div
                  className={`bg-gradient-to-r ${isSelected ? 'from-blue-600 to-blue-700' : 'from-blue-500 to-blue-600'} h-3 rounded-full transition-all group-hover:from-blue-600 group-hover:to-blue-700`}
                  initial={{ width: 0 }}
                  animate={{ width: `${(cat.totalSpent / maxSpent) * 100}%` }}
                  transition={{ delay: index * 0.05 + 0.2, duration: 0.5 }}
                />
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Mobile: Pill Chips */}
      <div className="md:hidden">
        <div className="flex overflow-x-auto gap-2 pb-4 -mx-6 px-6 snap-x">
          {categories.map((cat, index) => {
            const iconConfig = getCategoryIcon(cat.category);
            const isSelected = selectedCategory === cat.category;
            
            return (
              <motion.button
                key={cat.category}
                onClick={() => onCategorySelect(isSelected ? null : cat.category)}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                whileTap={{ scale: 0.95 }}
                className={`flex-shrink-0 px-4 py-3 rounded-xl border-2 transition-all snap-start min-w-[140px] ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 bg-white'
                }`}
              >
                <div className={`${iconConfig.bgColor} ${iconConfig.color} p-2 rounded-lg w-fit mb-2`}>
                  {iconConfig.icon}
                </div>
                <div className="text-sm font-semibold text-gray-900 mb-1">
                  {cat.category}
                </div>
                <div className="text-xs text-gray-600">
                  {formatCurrency(cat.totalSpent)}
                </div>
                <div className="text-xs text-gray-500">{cat.count} projects</div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

