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

export default function WardSearch() {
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
          ? window.location.origin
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
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent text-center text-lg bg-canvas text-ink font-mono placeholder:text-ink-light/50"
                onFocus={() => setShowResults(true)}
                onBlur={() => setTimeout(() => setShowResults(false), 200)}
              />
          
          {/* Search Results Dropdown */}
          {showResults && (results.length > 0 || isLoading) && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-canvas border border-border rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
              {isLoading ? (
                <div className="p-3 text-center text-ink-light font-mono text-sm">Searching...</div>
              ) : (
                results.map((result) => (
                  <button
                    key={result.wardUid}
                    onClick={() => handleWardSelect(result.wardUid)}
                    className="w-full px-4 py-3 text-left hover:bg-paper border-b border-border last:border-b-0 transition-colors"
                  >
                    <div className="font-medium text-ink font-display">
                      Ward {result.wardNumberNew} - {result.wardNameOfficial}
                    </div>
                    <div className="text-sm text-ink-light font-sans">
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
          className="px-6 py-3 bg-ink text-canvas rounded-lg hover:bg-ink-light transition font-medium font-mono"
        >
          Go
        </button>
      </div>
      
      <div className="text-center">
        <p className="text-sm text-ink-light mb-2 font-sans">Don't know your ward number?</p>
        <a
          href="/wards"
          className="text-accent hover:text-ink text-sm font-medium transition-colors font-mono"
        >
          Browse all 243 wards →
        </a>
      </div>
    </div>
  );
}
