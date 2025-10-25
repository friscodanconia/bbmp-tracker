'use client';

import { useState } from 'react';
import { LocationSearch } from './LocationSearch';
import NaturalLanguageSearch from './NaturalLanguageSearch';

type TabType = 'search' | 'ask';

export default function SearchTabSwitcher() {
  const [activeTab, setActiveTab] = useState<TabType>('ask');

  return (
    <div>
      {/* Tab Switcher */}
      <div className="flex justify-center mb-6">
        <div className="inline-flex bg-gray-100 rounded-lg p-1 shadow-inner">
          <button
            onClick={() => setActiveTab('search')}
            className={`px-6 py-2.5 rounded-md text-sm font-semibold transition-all ${
              activeTab === 'search'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Quick Search
            </div>
          </button>
          <button
            onClick={() => setActiveTab('ask')}
            className={`px-6 py-2.5 rounded-md text-sm font-semibold transition-all ${
              activeTab === 'ask'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
              Ask AI
              <span className="ml-1 px-2 py-0.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs rounded-full font-bold">
                NEW
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="min-h-[200px]">
        {activeTab === 'search' ? (
          <LocationSearch />
        ) : (
          <NaturalLanguageSearch />
        )}
      </div>
    </div>
  );
}

