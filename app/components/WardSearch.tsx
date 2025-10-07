'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface SearchResult {
  wardUid: string;
  wardNumberNew: number;
  wardNameOfficial: string;
  zone: string;
  matchType: string;
  matchValue: string;
  area?: string;
}

export function WardSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const searchWards = async () => {
      if (query.length < 2) {
        setResults([]);
        setShowResults(false);
        return;
      }

      setIsLoading(true);
      try {
        const API_BASE = process.env.NODE_ENV === 'production' 
          ? 'https://bbmp-tracker.vercel.app' 
          : 'http://localhost:3000';
        
        const response = await fetch(`${API_BASE}/api/lookup?q=${encodeURIComponent(query)}`);
        if (response.ok) {
          const data = await response.json();
          setResults(data.results || []);
          setShowResults(true);
        }
      } catch (error) {
        console.error('Search error:', error);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    };

    const timeoutId = setTimeout(searchWards, 300);
    return () => clearTimeout(timeoutId);
  }, [query]);

  const handleWardSelect = (wardUid: string) => {
    router.push(`/ward/${wardUid}`);
    setShowResults(false);
    setQuery('');
  };

  const handleDirectNavigation = () => {
    const wardNumber = parseInt(query);
    if (!isNaN(wardNumber) && wardNumber >= 1 && wardNumber <= 243) {
      // Find the ward by number and navigate
      const ward = results.find(r => r.wardNumberNew === wardNumber);
      if (ward) {
        handleWardSelect(ward.wardUid);
      }
    }
  };

  return (
    <div className="relative max-w-md mx-auto">
      <div className="flex gap-2 mb-4">
        <div className="relative flex-1">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter ward number, PIN code, or street name..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center text-lg"
                onFocus={() => setShowResults(true)}
                onBlur={() => setTimeout(() => setShowResults(false), 200)}
              />
          
          {/* Search Results Dropdown */}
          {showResults && (results.length > 0 || isLoading) && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
              {isLoading ? (
                <div className="p-3 text-center text-gray-500">Searching...</div>
              ) : (
                results.map((result) => (
                  <button
                    key={result.wardUid}
                    onClick={() => handleWardSelect(result.wardUid)}
                    className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                  >
                    <div className="font-medium text-gray-900">
                      Ward {result.wardNumberNew} - {result.wardNameOfficial}
                    </div>
                    <div className="text-sm text-gray-500">
                      {result.zone && `Zone: ${result.zone}`}
                      {result.area && ` • ${result.area}`}
                      {result.matchType === 'alias' && ` • Matched: ${result.matchValue}`}
                      {result.matchType === 'pin_code' && ` • PIN: ${result.matchValue}`}
                      {result.matchType === 'pin_code_fallback' && ` • Suggested for PIN: ${result.matchValue}`}
                      {result.matchType === 'street_name' && ` • Street: ${result.matchValue}`}
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
        
        <button 
          onClick={handleDirectNavigation}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
        >
          Go
        </button>
      </div>
      
      <div className="text-center">
        <p className="text-sm text-gray-500 mb-2">Don't know your ward number?</p>
        <a
          href="/wards"
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          Browse all 243 wards →
        </a>
      </div>
    </div>
  );
}
