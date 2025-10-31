'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { WardSummaryCards } from './WardSummaryCards';
import { CategoryBreakdown } from './CategoryBreakdown';
import { StreetViewThumbnail, StreetViewModal } from './StreetView';
import Link from 'next/link';

interface WorkOrder {
  workOrderId: string;
  workOrderNumber: string;
  description: string;
  category: string;
  sanctionedAmount: number;
  workOrderDate: string;
  contractorName?: string;
  verificationStatus?: string;
  locationLat?: number;
  locationLng?: number;
}

interface YearOverYearData {
  fy2022: { count: number; spending: number };
  fy2023: { count: number; spending: number };
  changePercent: number | null;
}

interface CategoryData {
  category: string;
  count: number;
  totalSpent: number;
}

interface ContractorData {
  name: string;
  count: number;
  totalSpent: number;
}

interface SummaryData {
  totalSpending: number;
  completionRate: number;
  completedCount: number;
  categoryBreakdown: CategoryData[];
  yearOverYear: YearOverYearData;
  topContractors: ContractorData[];
  dataLastUpdated: string;
}

interface SearchContext {
  originalQuery: string;
  mappingMethod: string;
  matchedAlias: string | null;
}

interface LocationSearchResult {
  ward: {
    wardUid: string;
    wardNumberNew: number;
    wardNameOfficial: string;
    zone: string;
  };
  searchContext?: SearchContext;
  workOrders: WorkOrder[];
  totalWorkOrders: number;
  summary: SummaryData;
  message: string;
}

interface AutocompletePrediction {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText: string;
  types: string[];
}

export function LocationSearch() {
  const [address, setAddress] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<LocationSearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [predictions, setPredictions] = useState<AutocompletePrediction[]>([]);
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [isLoadingPredictions, setIsLoadingPredictions] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [streetViewLocation, setStreetViewLocation] = useState<{lat: number, lng: number} | null>(null);
  const [comparisonData, setComparisonData] = useState<any>(null);
  const [isLoadingComparison, setIsLoadingComparison] = useState(false);
  const autocompleteRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Fetch autocomplete predictions with debouncing
  useEffect(() => {
    if (address.length < 3) {
      setPredictions([]);
      setShowAutocomplete(false);
      return;
    }

    setIsLoadingPredictions(true);
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/places-autocomplete?input=${encodeURIComponent(address)}`
        );
        const data = await response.json();
        if (data.predictions) {
          setPredictions(data.predictions);
          setShowAutocomplete(true);
        }
      } catch (error) {
        console.error('Autocomplete error:', error);
        setPredictions([]);
      } finally {
        setIsLoadingPredictions(false);
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(timer);
  }, [address]);

  // Close autocomplete when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (autocompleteRef.current && !autocompleteRef.current.contains(event.target as Node)) {
        setShowAutocomplete(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handlePredictionSelect = (prediction: AutocompletePrediction) => {
    setAddress(prediction.description);
    setShowAutocomplete(false);
    // Auto-trigger search after selection
    setTimeout(() => {
      handleSearch();
    }, 100);
  };

  const handleSearch = async () => {
    if (!address.trim()) return;

    setIsLoading(true);
    setError(null);
    setResult(null);
    setShowAutocomplete(false); // Close autocomplete when searching

    try {
      const response = await fetch('/api/location-to-ward', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ address: address.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to find ward');
      }

      setResult(data);
      
      // Fetch comparison data for the ward
      if (data.ward && data.ward.wardNumberNew) {
        setIsLoadingComparison(true);
        try {
          const compResponse = await fetch(`/api/wards/${data.ward.wardNumberNew}/comparison`);
          if (compResponse.ok) {
            const compData = await compResponse.json();
            setComparisonData(compData);
          }
        } catch (compErr) {
          console.error('Failed to fetch comparison:', compErr);
        } finally {
          setIsLoadingComparison(false);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Search Input */}
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 mb-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">
            Find BBMP Work Orders Near You
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Enter your address, area name, or landmark to see BBMP work orders in your ward
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 max-w-3xl mx-auto">
          <div className="relative flex-1" ref={autocompleteRef}>
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSearch();
                }
              }}
              onFocus={() => address.length >= 3 && predictions.length > 0 && setShowAutocomplete(true)}
              placeholder="e.g., Koramangala, Indiranagar, 560034, Mantri Classic..."
              className="w-full pl-12 pr-4 py-4 text-lg text-gray-900 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder:text-gray-400"
              disabled={isLoading}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck="false"
              style={{ WebkitAppearance: 'none' }}
            />
            
            {/* Autocomplete Dropdown */}
            {showAutocomplete && predictions.length > 0 && (
              <div className="absolute z-50 w-full mt-2 bg-white rounded-xl shadow-2xl border border-gray-200 max-h-96 overflow-y-auto">
                {isLoadingPredictions && (
                  <div className="px-4 py-3 text-sm text-gray-500 flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Loading suggestions...
                  </div>
                )}
                {predictions.map((prediction, index) => (
                  <button
                    key={prediction.placeId || index}
                    onClick={() => handlePredictionSelect(prediction)}
                    className="w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors border-b border-gray-100 last:border-0 flex items-start gap-3 group"
                  >
                    <svg className="w-5 h-5 text-gray-400 group-hover:text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 group-hover:text-blue-600 truncate">
                        {prediction.mainText}
                      </div>
                      {prediction.secondaryText && (
                        <div className="text-sm text-gray-500 truncate">
                          {prediction.secondaryText}
                        </div>
                      )}
                    </div>
                  </button>
                ))}
                <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 text-xs text-gray-500 flex items-center gap-1">
                  <span>Powered by</span>
                  <span className="font-semibold">Google</span>
                </div>
              </div>
            )}
          </div>
          <motion.button
            onClick={handleSearch}
            disabled={isLoading || !address.trim()}
            className="px-8 py-4 bg-blue-600 text-white font-semibold text-lg rounded-xl hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Searching...
              </span>
            ) : 'Search'}
          </motion.button>
        </div>

        {/* Quick suggestions - compact on mobile with horizontal scroll */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-sm font-medium text-gray-900 mb-4 text-center">Popular Searches</p>
          <div className="flex gap-2 overflow-x-auto flex-nowrap -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap sm:justify-center pb-2">
            {[
              'Koramangala', 
              'Indiranagar', 
              'HSR Layout', 
              'Jayanagar', 
              'Malleshwaram',
              'BTM Layout',
              'Kengeri',
              'Yelahanka'
            ].map((item) => (
              <motion.button
                key={item}
                onClick={() => setAddress(item)}
                className="flex-shrink-0 px-4 py-2 text-sm bg-gray-100 hover:bg-blue-100 text-gray-800 hover:text-blue-700 rounded-full transition-all border border-gray-300 hover:border-blue-300 font-medium"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {item}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mt-6 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div className="flex-1">
                <h4 className="text-yellow-900 font-semibold text-lg mb-2">
                  Hmm, we couldn't find that location
                </h4>
                <p className="text-yellow-800 text-sm mb-4">
                  The address "{address}" might be outside Bangalore or not recognized by our system.
                </p>
                
                <div className="bg-white rounded-lg p-4 mb-4 border border-yellow-100">
                  <p className="text-sm font-medium text-gray-900 mb-2">💡 Try these tips:</p>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 font-bold">•</span>
                      <span><strong>Use well-known area names:</strong> Koramangala, Indiranagar, Jayanagar</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 font-bold">•</span>
                      <span><strong>Try a landmark:</strong> Mantri Mall, Apollo Hospital, MG Road</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 font-bold">•</span>
                      <span><strong>Include "Bangalore":</strong> Add "Bangalore" or "Bengaluru" to your search</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-600 font-bold">•</span>
                      <span><strong>Be more specific:</strong> "4th Block Koramangala" instead of just "4th Block"</span>
                    </li>
                  </ul>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      setAddress('Koramangala');
                      setError(null);
                    }}
                    className="px-3 py-1.5 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg text-sm font-medium transition-colors"
                  >
                    Try "Koramangala"
                  </button>
                  <button
                    onClick={() => {
                      setAddress('Indiranagar');
                      setError(null);
                    }}
                    className="px-3 py-1.5 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg text-sm font-medium transition-colors"
                  >
                    Try "Indiranagar"
                  </button>
                  <button
                    onClick={() => {
                      setAddress('Jayanagar 4th Block');
                      setError(null);
                    }}
                    className="px-3 py-1.5 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg text-sm font-medium transition-colors"
                  >
                    Try "Jayanagar 4th Block"
                  </button>
                </div>

                <div className="mt-4 pt-4 border-t border-yellow-200">
                  <p className="text-sm text-gray-600">
                    Still having trouble?{' '}
                    <a href="/wards" className="text-blue-600 hover:text-blue-700 font-medium underline">
                      Browse all 243 wards manually
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Search Context Banner */}
          {result.searchContext && (
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="flex-1">
                  <p className="text-sm text-gray-800">
                    <span className="font-semibold text-green-800">"{result.searchContext.originalQuery}"</span>
                    {result.searchContext.matchedAlias ? (
                      <>
                        {' '}matched as <span className="font-semibold text-green-800">{result.searchContext.matchedAlias}</span> in{' '}
                      </>
                    ) : (
                      ' is located in '
                    )}
                    <span className="font-semibold text-green-800">
                      Ward {result.ward.wardNumberNew} - {result.ward.wardNameOfficial}
                    </span>
                  </p>
                  {result.searchContext.mappingMethod !== 'geocoding' && (
                    <p className="text-xs text-green-700 mt-1">
                      💡 Mapped using {result.searchContext.mappingMethod === 'alias' ? 'local database alias' : 'geocoding'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Ward Info Header */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl shadow-lg border border-blue-200 p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                  <h3 className="text-2xl font-bold text-gray-900">
                    BBMP Work Orders in {result.ward.wardNameOfficial}
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 font-semibold">
                    Ward {result.ward.wardNumberNew}
                  </span>
                  {result.ward.zone && (
                    <span className="text-gray-600">Zone: {result.ward.zone}</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Mini Ward Comparison */}
          {isLoadingComparison ? (
            <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
              <div className="animate-pulse flex items-center gap-3">
                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
              </div>
            </div>
          ) : comparisonData ? (
            <div className="bg-gradient-to-br from-white to-blue-50 rounded-xl shadow-md border-2 border-blue-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                    📊 How Does Your Ward Compare?
                  </h3>
                  <p className="text-sm text-gray-600">
                    Compared to {comparisonData.comparison.cityWide.totalWards} wards across Bangalore
                  </p>
                </div>
                <Link 
                  href={`/ward/${result.ward.wardNumberNew}`}
                  className="text-sm font-medium text-blue-600 hover:text-blue-700 underline whitespace-nowrap"
                >
                  View Full Analysis →
                </Link>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {/* Work Orders Comparison */}
                <div className="bg-white rounded-lg p-4 border border-gray-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Work Orders</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      comparisonData.comparison.percentiles.workOrders >= 75 
                        ? 'bg-green-100 text-green-700' 
                        : comparisonData.comparison.percentiles.workOrders >= 50
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {comparisonData.comparison.percentiles.workOrders >= 75 ? '⚡ Above Avg' : 
                       comparisonData.comparison.percentiles.workOrders >= 50 ? '○ Average' : '⚠️ Below Avg'}
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900 mb-1">
                    {comparisonData.currentStats.totalWorkOrders}
                  </p>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span>Rank #{comparisonData.comparison.rankings.workOrders.rank} of {comparisonData.comparison.rankings.workOrders.total}</span>
                  </div>
                  <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
                    <div
                      className="bg-blue-600 h-1.5 rounded-full"
                      style={{ width: `${comparisonData.comparison.percentiles.workOrders}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {comparisonData.comparison.percentiles.workOrders}th percentile
                  </p>
                </div>

                {/* Spending Comparison */}
                <div className="bg-white rounded-lg p-4 border border-gray-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-600">Total Spending</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      comparisonData.comparison.percentiles.spending >= 75 
                        ? 'bg-green-100 text-green-700' 
                        : comparisonData.comparison.percentiles.spending >= 50
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {comparisonData.comparison.percentiles.spending >= 75 ? '⚡ Above Avg' : 
                       comparisonData.comparison.percentiles.spending >= 50 ? '○ Average' : '⚠️ Below Avg'}
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900 mb-1">
                    ₹{(comparisonData.currentStats.totalSpending / 10000000).toFixed(1)} Cr
                  </p>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span>Rank #{comparisonData.comparison.rankings.spending.rank} of {comparisonData.comparison.rankings.spending.total}</span>
                  </div>
                  <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
                    <div
                      className="bg-green-600 h-1.5 rounded-full"
                      style={{ width: `${comparisonData.comparison.percentiles.spending}%` }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {comparisonData.comparison.percentiles.spending}th percentile
                  </p>
                </div>
              </div>

              {comparisonData.comparison.percentiles.workOrders < 50 && (
                <div className="mt-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
                  <p className="text-sm text-amber-800">
                    💡 <strong>Note:</strong> This ward has received fewer work orders than average. 
                    This data can be useful when engaging with your local corporator or RWA.
                  </p>
                </div>
              )}
            </div>
          ) : null}

          {/* Summary Cards */}
          {result.summary && (
            <WardSummaryCards 
              summary={result.summary} 
              totalProjects={result.totalWorkOrders} 
            />
          )}

          {/* Category Breakdown */}
          {result.summary && result.summary.categoryBreakdown.length > 0 && (
            <CategoryBreakdown
              categories={result.summary.categoryBreakdown}
              onCategorySelect={setSelectedCategory}
              selectedCategory={selectedCategory}
            />
          )}

          {/* Contractor Insights */}
          {result.summary && result.summary.topContractors.length > 0 && (
            <details className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <summary className="cursor-pointer font-semibold text-gray-900 flex items-center justify-between">
                <span>Top Contractors</span>
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </summary>
              <div className="mt-4 space-y-3">
                {result.summary.topContractors.map((contractor, index) => (
                  <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div>
                      <div className="font-medium text-gray-900">{contractor.name}</div>
                      <div className="text-sm text-gray-500">{contractor.count} projects</div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-gray-900">
                        {formatAmount(contractor.totalSpent)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </details>
          )}

          {/* Work Orders List */}
          {result.workOrders.length > 0 ? (
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">
                  {selectedCategory ? `${selectedCategory} Projects` : 'All Projects'}
                </h3>
                <span className="text-sm text-gray-600">
                  {(selectedCategory 
                    ? result.workOrders.filter(wo => wo.category === selectedCategory).length 
                    : result.workOrders.length)} of {result.totalWorkOrders} projects
                </span>
              </div>

              {(selectedCategory 
                ? result.workOrders.filter(wo => wo.category === selectedCategory) 
                : result.workOrders
              ).length > 0 ? (
                <div className="space-y-4">
              {(selectedCategory 
                ? result.workOrders.filter(wo => wo.category === selectedCategory) 
                : result.workOrders
              ).map((workOrder) => (
                <div
                  key={workOrder.workOrderId}
                  className="group bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-xl hover:border-blue-300 transition-all"
                >
                  {/* Enhanced Street View Display - Larger card with better interaction */}
                  {workOrder.locationLat && workOrder.locationLng && (
                    <div 
                      className="relative h-64 sm:h-72 cursor-pointer overflow-hidden"
                      onClick={(e) => {
                        e.stopPropagation();
                        setStreetViewLocation({ lat: workOrder.locationLat!, lng: workOrder.locationLng! });
                      }}
                    >
                      <StreetViewThumbnail 
                        lat={workOrder.locationLat} 
                        lng={workOrder.locationLng}
                        size="medium"
                        className="h-full w-full"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end justify-center pb-4">
                        <div className="bg-white/95 backdrop-blur-sm px-4 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:scale-105">
                          <p className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                            </svg>
                            Click to explore Street View
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div 
                    className="p-6 cursor-pointer"
                    onClick={() => router.push(`/work-order/${workOrder.workOrderId}`)}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1 pr-4">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-mono text-gray-500 bg-gray-100 px-2 py-1 rounded">
                            #{workOrder.workOrderNumber}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(workOrder.workOrderDate).toLocaleDateString('en-IN', { 
                              year: 'numeric', 
                              month: 'short', 
                              day: 'numeric' 
                            })}
                          </span>
                          {workOrder.locationLat && workOrder.locationLng && (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                              Location available
                            </span>
                          )}
                        </div>
                        <h5 className="font-semibold text-lg text-gray-900 group-hover:text-blue-600 transition-colors">
                          {workOrder.description.replace(/<[^>]*>/g, '').split('</a>').pop()?.trim() || workOrder.description}
                        </h5>
                      </div>
                      <span className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-semibold ${
                        workOrder.verificationStatus === 'Verified' 
                          ? 'bg-green-100 text-green-800 border border-green-200'
                          : workOrder.verificationStatus === 'Partially_Verified'
                          ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                          : 'bg-gray-100 text-gray-800 border border-gray-200'
                      }`}>
                        {workOrder.verificationStatus?.replace(/_/g, ' ') || 'Unverified'}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                        </svg>
                        <div>
                          <p className="text-xs text-gray-500">Category</p>
                          <p className="text-sm font-medium text-gray-900">{workOrder.category}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                          <p className="text-xs text-gray-500">Amount</p>
                          <p className="text-sm font-semibold text-gray-900">{formatAmount(workOrder.sanctionedAmount)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                        <div>
                          <p className="text-xs text-gray-500">Contractor</p>
                          <p className="text-sm font-medium text-gray-900">{workOrder.contractorName || 'N/A'}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-sm text-gray-500">Click to view full details</span>
                      <svg className="w-5 h-5 text-blue-600 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              ))}
              
              <div className="mt-8 text-center">
                <button
                  onClick={() => router.push(`/ward/${result.ward.wardUid}`)}
                  className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                  </svg>
                  View All Work Orders in Ward {result.ward.wardNumberNew}
                </button>
              </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl border-2 border-dashed border-gray-300 p-12 text-center">
                  <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No Projects Found in {selectedCategory}</h3>
                  <p className="text-gray-600">Try selecting a different category or view all projects.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl border-2 border-dashed border-gray-300 p-12 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Work Orders Found</h3>
              <p className="text-gray-600">This ward currently has no recorded work orders in our database.</p>
            </div>
          )}
        </div>
      )}

      {/* Example Searches - hide on mobile to avoid duplication and vertical push */}
      {!result && !error && (
        <div className="hidden md:block bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border-2 border-blue-200 shadow-sm">
          <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Popular Searches
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <h5 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                <span>📍</span>
                <span>Area Names</span>
              </h5>
              <div className="flex flex-nowrap gap-2 overflow-x-auto pb-2">
                {['Koramangala', 'Indiranagar', 'HSR Layout', 'Jayanagar', 'Malleshwaram'].map(area => (
                  <button
                    key={area}
                    onClick={() => {
                      setAddress(area);
                      setError(null);
                    }}
                    className="flex-shrink-0 px-3 py-2 text-sm bg-gray-50 hover:bg-blue-100 text-gray-800 hover:text-blue-700 rounded-full transition-colors border border-gray-300 hover:border-blue-300 font-medium"
                  >
                    {area}
                  </button>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <h5 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                <span>🏢</span>
                <span>Landmarks & Addresses</span>
              </h5>
              <div className="flex flex-nowrap gap-2 overflow-x-auto pb-2">
                {[
                  { label: 'Mantri Square Mall', value: 'Mantri Square' },
                  { label: 'Apollo Hospital', value: 'Apollo Hospital Bangalore' },
                  { label: 'Brigade Road', value: 'Brigade Road Bangalore' },
                  { label: 'MG Road', value: 'MG Road Bangalore' },
                  { label: 'Whitefield (PIN: 560066)', value: '560066' }
                ].map(item => (
                  <button
                    key={item.value}
                    onClick={() => {
                      setAddress(item.value);
                      setError(null);
                    }}
                    className="flex-shrink-0 px-3 py-2 text-sm bg-gray-50 hover:bg-blue-100 text-gray-800 hover:text-blue-700 rounded-full transition-colors border border-gray-300 hover:border-blue-300 font-medium"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Street View Modal */}
      {streetViewLocation && (
        <StreetViewModal
          lat={streetViewLocation.lat}
          lng={streetViewLocation.lng}
          onClose={() => setStreetViewLocation(null)}
        />
      )}
    </div>
  );
}
