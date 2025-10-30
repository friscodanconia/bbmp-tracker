'use client';

import { useEffect, useState } from 'react';

interface WardComparisonProps {
  wardId: string;
}

interface ComparisonData {
  ward: {
    wardUid: string;
    wardNumber: number;
    wardName: string;
    zone: string | null;
  };
  currentStats: {
    totalWorkOrders: number;
    totalSpending: number;
    avgWorkOrderAmount: number;
    verifiedCount: number;
    categoryCount: number;
    latestWorkOrderDate: string | null;
  };
  comparison: {
    similarWards: {
      count: number;
      zone: string;
      averages: {
        totalWorkOrders: number;
        totalSpending: number;
        avgWorkOrderAmount: number;
        verifiedCount: number;
      };
    };
    cityWide: {
      totalWards: number;
      averages: {
        totalWorkOrders: number;
        totalSpending: number;
        avgWorkOrderAmount: number;
        verifiedCount: number;
      };
    };
    percentiles: {
      workOrders: number;
      spending: number;
    };
    rankings: {
      workOrders: {
        rank: number;
        total: number;
      };
      spending: {
        rank: number;
        total: number;
      };
    };
    benchmarks: {
      best: {
        workOrders: {
          ward: string;
          wardNumber: number;
          value: number;
        };
        spending: {
          ward: string;
          wardNumber: number;
          value: number;
        };
      };
      worst: {
        workOrders: {
          ward: string;
          wardNumber: number;
          value: number;
        };
      };
    };
  };
}

export function WardComparison({ wardId }: WardComparisonProps) {
  const [data, setData] = useState<ComparisonData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchComparison() {
      try {
        const response = await fetch(`/api/wards/${wardId}/comparison`);
        if (!response.ok) {
          throw new Error('Failed to fetch comparison data');
        }
        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    }

    fetchComparison();
  }, [wardId]);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <p className="text-red-600">Failed to load comparison data</p>
      </div>
    );
  }

  const { currentStats, comparison } = data;
  const workOrdersDiff = ((currentStats.totalWorkOrders - comparison.similarWards.averages.totalWorkOrders) / comparison.similarWards.averages.totalWorkOrders) * 100;
  const spendingDiff = ((currentStats.totalSpending - comparison.similarWards.averages.totalSpending) / comparison.similarWards.averages.totalSpending) * 100;

  const getStatusColor = (percentile: number) => {
    if (percentile >= 75) return 'text-green-600 bg-green-50';
    if (percentile >= 50) return 'text-yellow-600 bg-yellow-50';
    if (percentile >= 25) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };

  const getStatusIcon = (percentile: number) => {
    if (percentile >= 75) return '✓';
    if (percentile >= 50) return '○';
    if (percentile >= 25) return '◐';
    return '⚠';
  };

  const getStatusText = (percentile: number) => {
    if (percentile >= 75) return 'Above Average';
    if (percentile >= 50) return 'Average';
    if (percentile >= 25) return 'Below Average';
    return 'Well Below Average';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Ward Performance Analysis</h2>
        <p className="text-gray-600">
          Compare this ward&apos;s civic infrastructure investment with {comparison.similarWards.count} similar wards
          {data.ward.zone && ` in ${data.ward.zone}`}
        </p>
      </div>

      {/* Overall Status Banner */}
      <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">Overall Assessment</h3>
            <p className="text-sm text-gray-600">
              Based on work orders and spending compared to similar wards
            </p>
          </div>
          <div className="flex gap-4">
            <div className={`px-4 py-2 rounded-lg font-semibold ${getStatusColor(comparison.percentiles.workOrders)}`}>
              {getStatusIcon(comparison.percentiles.workOrders)} {getStatusText(comparison.percentiles.workOrders)}
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics Comparison */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {/* Work Orders Comparison */}
        <div className="border border-gray-200 rounded-lg p-5">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-sm font-medium text-gray-600 mb-1">Work Orders</h3>
              <p className="text-3xl font-bold text-gray-900">{currentStats.totalWorkOrders}</p>
            </div>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${workOrdersDiff >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {workOrdersDiff >= 0 ? '↑' : '↓'} {Math.abs(workOrdersDiff).toFixed(0)}%
            </div>
          </div>
          
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Similar wards average:</span>
              <span className="font-semibold">{Math.round(comparison.similarWards.averages.totalWorkOrders)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">City-wide average:</span>
              <span className="font-semibold">{Math.round(comparison.cityWide.averages.totalWorkOrders)}</span>
            </div>
            <div className="pt-3 border-t border-gray-200">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Your ward ranks:</span>
                <span className="font-bold text-blue-600">
                  #{comparison.rankings.workOrders.rank} of {comparison.rankings.workOrders.total}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${comparison.percentiles.workOrders}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {comparison.percentiles.workOrders}th percentile
              </p>
            </div>
          </div>
        </div>

        {/* Spending Comparison */}
        <div className="border border-gray-200 rounded-lg p-5">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-sm font-medium text-gray-600 mb-1">Total Spending</h3>
              <p className="text-3xl font-bold text-gray-900">
                ₹{(currentStats.totalSpending / 10000000).toFixed(2)} Cr
              </p>
            </div>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${spendingDiff >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {spendingDiff >= 0 ? '↑' : '↓'} {Math.abs(spendingDiff).toFixed(0)}%
            </div>
          </div>
          
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Similar wards average:</span>
              <span className="font-semibold">
                ₹{(comparison.similarWards.averages.totalSpending / 10000000).toFixed(2)} Cr
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">City-wide average:</span>
              <span className="font-semibold">
                ₹{(comparison.cityWide.averages.totalSpending / 10000000).toFixed(2)} Cr
              </span>
            </div>
            <div className="pt-3 border-t border-gray-200">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Your ward ranks:</span>
                <span className="font-bold text-blue-600">
                  #{comparison.rankings.spending.rank} of {comparison.rankings.spending.total}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${comparison.percentiles.spending}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {comparison.percentiles.spending}th percentile
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Benchmarks Section */}
      <div className="border-t border-gray-200 pt-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Bangalore Benchmarks</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-green-50 rounded-lg p-4 border border-green-200">
            <p className="text-sm text-gray-600 mb-2">🏆 Most Work Orders</p>
            <p className="font-semibold text-gray-900">
              {comparison.benchmarks.best.workOrders.ward}
            </p>
            <p className="text-2xl font-bold text-green-700 mt-1">
              {comparison.benchmarks.best.workOrders.value} projects
            </p>
          </div>
          
          <div className="bg-green-50 rounded-lg p-4 border border-green-200">
            <p className="text-sm text-gray-600 mb-2">💰 Highest Spending</p>
            <p className="font-semibold text-gray-900">
              {comparison.benchmarks.best.spending.ward}
            </p>
            <p className="text-2xl font-bold text-green-700 mt-1">
              ₹{(comparison.benchmarks.best.spending.value / 10000000).toFixed(2)} Cr
            </p>
          </div>
        </div>

        {comparison.percentiles.workOrders < 50 && (
          <div className="mt-4 p-4 bg-amber-50 rounded-lg border border-amber-200">
            <div className="flex items-start gap-3">
              <span className="text-2xl">💡</span>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">What This Means</h4>
                <p className="text-sm text-gray-700">
                  Your ward has received {currentStats.totalWorkOrders} work orders, which is{' '}
                  {Math.abs(workOrdersDiff).toFixed(0)}% {workOrdersDiff >= 0 ? 'more' : 'less'} than similar wards. 
                  {workOrdersDiff < -20 && (
                    <span className="font-semibold">
                      {' '}This data can be valuable when engaging with your local corporator or RWA.
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Data Freshness Notice */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>
            Data from BBMP work orders (2022-24). Last updated: March 2024
            {currentStats.latestWorkOrderDate && (
              <> • Latest work order in this ward: {new Date(currentStats.latestWorkOrderDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}</>
            )}
          </span>
        </div>
      </div>

      {/* Action Section */}
      <div className="mt-6 flex gap-3">
        <button
          onClick={() => {
            const text = `Ward Performance Report\n\n${data.ward.wardName} (Ward #${data.ward.wardNumber})\n\nWork Orders: ${currentStats.totalWorkOrders}\nSimilar Wards Average: ${Math.round(comparison.similarWards.averages.totalWorkOrders)}\nRank: #${comparison.rankings.workOrders.rank} of ${comparison.rankings.workOrders.total}\n\nTotal Spending: ₹${(currentStats.totalSpending / 10000000).toFixed(2)} Cr\nSimilar Wards Average: ₹${(comparison.similarWards.averages.totalSpending / 10000000).toFixed(2)} Cr\n\nSource: BBMP Tracker (bbmp-tracker.vercel.app)`;
            navigator.clipboard.writeText(text);
            alert('Comparison data copied to clipboard!');
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          📋 Copy for RWA Meeting
        </button>
        <button
          onClick={() => window.print()}
          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
        >
          🖨️ Print Report
        </button>
      </div>
    </div>
  );
}

