'use client';

interface YearOverYearData {
  fy2022: { count: number; spending: number };
  fy2023: { count: number; spending: number };
  changePercent: number | null;
}

interface SummaryCardProps {
  summary: {
    totalSpending: number;
    completionRate: number;
    completedCount: number;
    categoryBreakdown: Array<{ category: string; count: number; totalSpent: number }>;
    yearOverYear: YearOverYearData;
    topContractors: Array<{ name: string; count: number; totalSpent: number }>;
    dataLastUpdated: string;
  };
  totalProjects: number;
}

export function WardSummaryCards({ summary, totalProjects }: SummaryCardProps) {
  const formatCurrency = (amount: number) => {
    const formatted = new Intl.NumberFormat('en-IN', { 
      maximumFractionDigits: 0 
    }).format(amount);
    return `₹${formatted}`;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {/* Card 1: Total Spending */}
      <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl p-6 shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium opacity-90">Total Spending</h3>
          <svg className="w-8 h-8 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-3xl font-bold mb-1">{formatCurrency(summary.totalSpending)}</p>
        {summary.yearOverYear.changePercent !== null && (
          <p className="text-sm opacity-90">
            <span className={summary.yearOverYear.changePercent >= 0 ? 'text-green-200' : 'text-red-200'}>
              {summary.yearOverYear.changePercent >= 0 ? '↑' : '↓'} 
              {Math.abs(summary.yearOverYear.changePercent).toFixed(1)}%
            </span>
            {' '}vs 2022-23
          </p>
        )}
      </div>

      {/* Card 2: Project Count & Completion */}
      <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-xl p-6 shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium opacity-90">Projects</h3>
          <svg className="w-8 h-8 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <p className="text-3xl font-bold mb-1">{totalProjects}</p>
        <div className="text-sm opacity-90">
          {summary.completedCount > 0 ? (
            <span>{summary.completedCount} completed ({summary.completionRate.toFixed(0)}%)</span>
          ) : (
            <span>No completion dates available</span>
          )}
        </div>
      </div>

      {/* Card 3: Top Category */}
      <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-xl p-6 shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium opacity-90">Top Spending</h3>
          <svg className="w-8 h-8 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
        </div>
        {summary.categoryBreakdown[0] && (
          <>
            <p className="text-xl font-bold mb-1">
              {summary.categoryBreakdown[0].category}
            </p>
            <p className="text-sm opacity-90">
              {formatCurrency(summary.categoryBreakdown[0].totalSpent)} 
              <span className="opacity-75"> • {summary.categoryBreakdown[0].count} projects</span>
            </p>
          </>
        )}
      </div>

      {/* Card 4: Data Freshness */}
      <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-xl p-6 shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium opacity-90">Data Status</h3>
          <svg className="w-8 h-8 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-lg font-semibold mb-1">Last Updated</p>
        <p className="text-sm opacity-90 mb-3">{summary.dataLastUpdated}</p>
        <button className="text-xs text-white/90 hover:text-white font-medium flex items-center gap-1 underline">
          Want older data?
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}

