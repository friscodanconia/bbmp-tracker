'use client';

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
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900">Spending by Category</h3>
        {selectedCategory && (
          <button
            onClick={() => onCategorySelect(null)}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            Clear filter
          </button>
        )}
      </div>

      {/* Desktop: Bar Chart */}
      <div className="hidden md:block space-y-3">
        {categories.map((cat) => (
          <button
            key={cat.category}
            onClick={() => onCategorySelect(
              selectedCategory === cat.category ? null : cat.category
            )}
            className={`w-full text-left group transition-all ${
              selectedCategory === cat.category 
                ? 'ring-2 ring-blue-500 rounded-lg p-2' 
                : 'p-2'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-gray-900">
                {cat.category}
              </span>
              <span className="text-sm text-gray-600">
                {formatCurrency(cat.totalSpent)} • {cat.count} projects
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all group-hover:from-blue-600 group-hover:to-blue-700"
                style={{ width: `${(cat.totalSpent / maxSpent) * 100}%` }}
              />
            </div>
          </button>
        ))}
      </div>

      {/* Mobile: Pill Chips */}
      <div className="md:hidden">
        <div className="flex overflow-x-auto gap-2 pb-4 -mx-6 px-6 snap-x">
          {categories.map((cat) => (
            <button
              key={cat.category}
              onClick={() => onCategorySelect(
                selectedCategory === cat.category ? null : cat.category
              )}
              className={`flex-shrink-0 px-4 py-3 rounded-xl border-2 transition-all snap-start min-w-[140px] ${
                selectedCategory === cat.category
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <div className="text-sm font-semibold text-gray-900 mb-1">
                {cat.category}
              </div>
              <div className="text-xs text-gray-600">
                {formatCurrency(cat.totalSpent)}
              </div>
              <div className="text-xs text-gray-500">{cat.count} projects</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

