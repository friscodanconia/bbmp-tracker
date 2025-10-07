'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface SearchFilters {
  query: string;
  category: string;
  minAmount: string;
  maxAmount: string;
  verificationStatus: string;
  dateFrom: string;
  dateTo: string;
  contractor: string;
}

interface SearchResult {
  wardUid: string;
  wardNumberNew: number;
  wardNameOfficial: string;
  zone: string;
  matchType: string;
  matchValue: string;
  area?: string;
  landmarkName?: string;
  landmarkType?: string;
  description?: string;
  placeName?: string;
  placeAddress?: string;
  placeTypes?: string[];
  placeRating?: number;
  wardMatch?: boolean;
  source?: string;
  location?: { lat: number; lng: number };
}

interface LookupResponse {
  query: string;
  type: string;
  results: SearchResult[];
  count: number;
  suggestions?: string[];
}

export function AdvancedSearch() {
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    category: '',
    minAmount: '',
    maxAmount: '',
    verificationStatus: '',
    dateFrom: '',
    dateTo: '',
    contractor: '',
  });
  
  const [results, setResults] = useState<SearchResult[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const router = useRouter();

  // Categories from the database
  const categories = [
    'Road Works',
    'Drainage',
    'Water Supply',
    'Street Lighting',
    'Parks & Gardens',
    'Building Construction',
    'Maintenance',
    'Others'
  ];

  const verificationStatuses = [
    'Verified',
    'Partially_Verified',
    'Unverified',
    'Disputed'
  ];

  useEffect(() => {
    const searchWards = async () => {
      if (filters.query.length < 2) {
        setResults([]);
        setShowResults(false);
        return;
      }

      setIsLoading(true);
      try {
        const API_BASE = process.env.NODE_ENV === 'production' 
          ? 'https://bbmp-tracker.vercel.app' 
          : 'http://localhost:3000';
        
        const response = await fetch(`${API_BASE}/api/lookup?q=${encodeURIComponent(filters.query)}`);
        if (response.ok) {
          const data: LookupResponse = await response.json();
          setResults(data.results || []);
          setSuggestions(data.suggestions || []);
          setShowResults(true);
        }
      } catch (error) {
        console.error('Search error:', error);
        setResults([]);
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    };

    const timeoutId = setTimeout(searchWards, 300);
    return () => clearTimeout(timeoutId);
  }, [filters.query]);

  const handleWardSelect = (wardUid: string, result?: SearchResult) => {
    // If it's a Google Places result, navigate to the place page
    if (result?.matchType === 'google_places') {
      const placeData = {
        placeName: result.placeName,
        placeAddress: result.placeAddress,
        placeTypes: result.placeTypes,
        placeRating: result.placeRating,
        location: result.location || { lat: 0, lng: 0 },
        wardUid: result.wardUid,
        wardNumberNew: result.wardNumberNew,
        wardNameOfficial: result.wardNameOfficial,
        zone: result.zone,
      };
      const encodedPlaceData = encodeURIComponent(JSON.stringify(placeData));
      router.push(`/place/${encodedPlaceData}`);
      setShowResults(false);
      setFilters(prev => ({ ...prev, query: '' }));
      return;
    }

    // For regular ward results, navigate to ward page
    const queryParams = new URLSearchParams();
    
    if (filters.category) queryParams.set('category', filters.category);
    if (filters.minAmount) queryParams.set('min_amount', filters.minAmount);
    if (filters.maxAmount) queryParams.set('max_amount', filters.maxAmount);
    if (filters.verificationStatus) queryParams.set('status', filters.verificationStatus);
    if (filters.dateFrom) queryParams.set('date_from', filters.dateFrom);
    if (filters.dateTo) queryParams.set('date_to', filters.dateTo);
    if (filters.contractor) queryParams.set('contractor', filters.contractor);
    
    const queryString = queryParams.toString();
    const url = queryString ? `/ward/${wardUid}?${queryString}` : `/ward/${wardUid}`;
    
    router.push(url);
    setShowResults(false);
    setFilters(prev => ({ ...prev, query: '' }));
  };

  const handleDirectNavigation = () => {
    const wardNumber = parseInt(filters.query);
    if (!isNaN(wardNumber) && wardNumber >= 1 && wardNumber <= 243) {
      const ward = results.find(r => r.wardNumberNew === wardNumber);
      if (ward) {
        handleWardSelect(ward.wardUid, ward);
      }
    }
  };

  const clearFilters = () => {
    setFilters({
      query: '',
      category: '',
      minAmount: '',
      maxAmount: '',
      verificationStatus: '',
      dateFrom: '',
      dateTo: '',
      contractor: '',
    });
  };

  const hasActiveFilters = Object.values(filters).some(value => value !== '');

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Main Search Bar */}
      <div className="relative mb-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={filters.query}
              onChange={(e) => setFilters(prev => ({ ...prev, query: e.target.value }))}
              placeholder="Search by ward number, PIN code, street name, or landmark..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
              onFocus={() => setShowResults(true)}
              onBlur={() => setTimeout(() => setShowResults(false), 200)}
            />
            
            {/* Search Results Dropdown */}
            {showResults && (results.length > 0 || suggestions.length > 0 || isLoading) && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-20 max-h-60 overflow-y-auto">
                {isLoading ? (
                  <div className="p-3 text-center text-gray-500">Searching...</div>
                ) : results.length > 0 ? (
                  results.map((result) => (
                    <button
                      key={result.wardUid}
                      onClick={() => handleWardSelect(result.wardUid, result)}
                      className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                    >
                      <div className="font-medium text-gray-900">
                        Ward {result.wardNumberNew} - {result.wardNameOfficial}
                        {result.matchType === 'landmark' && (
                          <span className="ml-2 text-blue-600 text-sm">
                            📍 {result.landmarkName}
                          </span>
                        )}
                        {result.matchType === 'fuzzy_match' && (
                          <span className="ml-2 text-orange-600 text-sm">
                            🔍 Similar
                          </span>
                        )}
                        {result.matchType === 'partial_landmark' && (
                          <span className="ml-2 text-purple-600 text-sm">
                            🏢 Partial Match
                          </span>
                        )}
                        {result.matchType === 'google_places' && (
                          <span className="ml-2 text-green-600 text-sm">
                            🏢 {result.placeName}
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-500">
                        {result.zone && `Zone: ${result.zone}`}
                        {result.area && ` • ${result.area}`}
                        {result.matchType === 'alias' && ` • Matched: ${result.matchValue}`}
                        {result.matchType === 'pin_code' && ` • PIN: ${result.matchValue}`}
                        {result.matchType === 'pin_code_fallback' && ` • Suggested for PIN: ${result.matchValue}`}
                        {result.matchType === 'street_name' && ` • Street: ${result.matchValue}`}
                        {result.matchType === 'landmark' && (
                          <>
                            {result.landmarkType && ` • ${result.landmarkType}`}
                            {result.description && ` • ${result.description}`}
                          </>
                        )}
                        {result.matchType === 'fuzzy_match' && ` • Similar to: ${result.matchValue}`}
                        {result.matchType === 'partial_landmark' && (
                          <>
                            {result.landmarkType && ` • ${result.landmarkType}`}
                            {result.description && ` • ${result.description}`}
                          </>
                        )}
                        {result.matchType === 'google_places' && (
                          <>
                            {result.placeAddress && ` • ${result.placeAddress}`}
                            {result.placeTypes && result.placeTypes.length > 0 && ` • ${result.placeTypes.slice(0, 2).join(', ')}`}
                            {result.placeRating && ` • ⭐ ${result.placeRating}`}
                            {result.wardMatch === false && ` • Nearby ward`}
                          </>
                        )}
                      </div>
                    </button>
                  ))
                ) : suggestions.length > 0 ? (
                  <div className="p-4">
                    <div className="text-sm font-medium text-gray-700 mb-2">No results found. Try:</div>
                    <ul className="space-y-1">
                      {suggestions.map((suggestion, index) => (
                        <li key={index} className="text-sm text-gray-600">• {suggestion}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            )}
          </div>
          
          <button 
            onClick={handleDirectNavigation}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
          >
            Go
          </button>
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-3 rounded-lg transition font-medium ${
              showFilters || hasActiveFilters
                ? 'bg-blue-100 text-blue-700 border-2 border-blue-300'
                : 'bg-gray-100 text-gray-700 border-2 border-gray-300'
            }`}
          >
            <span className="hidden sm:inline">Filters</span>
            <span className="sm:hidden">⚙️</span>
            {hasActiveFilters && (
              <span className="ml-1 bg-blue-600 text-white text-xs px-1.5 py-0.5 rounded-full">
                {Object.values(filters).filter(v => v !== '').length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Advanced Filters */}
      {showFilters && (
        <div className="bg-white border border-gray-200 rounded-lg p-4 mb-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Advanced Filters</h3>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                Clear All
              </button>
            )}
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                value={filters.category}
                onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            {/* Amount Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Min Amount (₹ Lakhs)
              </label>
              <input
                type="number"
                value={filters.minAmount}
                onChange={(e) => setFilters(prev => ({ ...prev, minAmount: e.target.value }))}
                placeholder="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max Amount (₹ Lakhs)
              </label>
              <input
                type="number"
                value={filters.maxAmount}
                onChange={(e) => setFilters(prev => ({ ...prev, maxAmount: e.target.value }))}
                placeholder="No limit"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Verification Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Verification Status
              </label>
              <select
                value={filters.verificationStatus}
                onChange={(e) => setFilters(prev => ({ ...prev, verificationStatus: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Statuses</option>
                {verificationStatuses.map(status => (
                  <option key={status} value={status}>
                    {status.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                From Date
              </label>
              <input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => setFilters(prev => ({ ...prev, dateFrom: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                To Date
              </label>
              <input
                type="date"
                value={filters.dateTo}
                onChange={(e) => setFilters(prev => ({ ...prev, dateTo: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Contractor */}
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Contractor Name
              </label>
              <input
                type="text"
                value={filters.contractor}
                onChange={(e) => setFilters(prev => ({ ...prev, contractor: e.target.value }))}
                placeholder="Search by contractor name..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2 justify-center">
        <a
          href="/wards"
          className="text-blue-600 hover:text-blue-800 text-sm font-medium px-3 py-2 rounded-lg hover:bg-blue-50 transition"
        >
          Browse All Wards →
        </a>
        <button
          onClick={() => router.push('/wards?sort=spending')}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium px-3 py-2 rounded-lg hover:bg-blue-50 transition"
        >
          Top Spending Wards →
        </button>
        <button
          onClick={() => router.push('/wards?sort=verified')}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium px-3 py-2 rounded-lg hover:bg-blue-50 transition"
        >
          Most Verified →
        </button>
      </div>
    </div>
  );
}
