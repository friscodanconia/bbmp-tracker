'use client';

import { useState } from 'react';
import { LocationSearch } from './LocationSearch';
import NaturalLanguageSearch from './NaturalLanguageSearch';

type TabType = 'search' | 'ask';

export default function SearchTabSwitcher() {
  const [activeTab, setActiveTab] = useState<TabType>('search');

  return (
    <div>
      {/* Tabs with clear differentiation */}
      <div className="max-w-3xl mx-auto mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={() => setActiveTab('search')}
            className={`text-left rounded-xl border p-4 transition-all ${
              activeTab === 'search'
                ? 'border-blue-300 bg-blue-50 shadow-sm'
                : 'border-gray-200 hover:border-blue-200 hover:bg-blue-50/40'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-white text-xs font-bold ${
                activeTab === 'search' ? 'bg-blue-600' : 'bg-gray-400'
              }`}>S</span>
              <span className={`font-semibold ${activeTab === 'search' ? 'text-blue-800' : 'text-gray-800'}`}>Quick Search</span>
            </div>
            <p className="text-sm text-gray-600">Type an area, PIN, or landmark to get instant ward results.</p>
          </button>

          <button
            onClick={() => setActiveTab('ask')}
            className={`text-left rounded-xl border p-4 transition-all ${
              activeTab === 'ask'
                ? 'border-purple-300 bg-purple-50 shadow-sm'
                : 'border-gray-200 hover:border-purple-200 hover:bg-purple-50/40'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-white text-xs font-bold ${
                activeTab === 'ask' ? 'bg-purple-600' : 'bg-gray-400'
              }`}>AI</span>
              <span className={`font-semibold ${activeTab === 'ask' ? 'text-purple-900' : 'text-gray-800'}`}>Ask AI</span>
              <span className="ml-1 px-2 py-0.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-[10px] leading-4 rounded-full font-bold">NEW</span>
            </div>
            <p className="text-sm text-gray-600">Chat about spending, compare wards, or filter projects by category.</p>
          </button>
        </div>
      </div>

      {/* Content Area with subtle mode banner */}
      <div className="min-h-[200px]">
        {activeTab === 'search' ? (
          <>
            <div className="mb-3 text-xs text-blue-800 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 inline-flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              Quick Search mode
            </div>
            <LocationSearch />
          </>
        ) : (
          <>
            <div className="mb-3 text-xs text-purple-900 bg-purple-50 border border-purple-200 rounded-lg px-3 py-2 inline-flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
              Ask AI mode
            </div>
            <NaturalLanguageSearch />
          </>
        )}
      </div>
    </div>
  );
}

