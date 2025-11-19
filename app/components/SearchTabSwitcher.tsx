'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import WardSearch from './WardSearch';
import NaturalLanguageSearch from './NaturalLanguageSearch';

export default function SearchTabSwitcher() {
  const [activeTab, setActiveTab] = useState<'ward' | 'ask'>('ward');

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="flex items-center justify-center gap-2 mb-8">
        <button
          onClick={() => setActiveTab('ward')}
          className={`px-6 py-2 rounded-full text-sm font-mono transition-all duration-300 ${
            activeTab === 'ward'
              ? 'bg-ink text-canvas shadow-lg scale-105'
              : 'bg-paper text-ink-light hover:bg-paper-hover'
          }`}
        >
          Ward Lookup
        </button>
        <button
          onClick={() => setActiveTab('ask')}
          className={`px-6 py-2 rounded-full text-sm font-mono transition-all duration-300 ${
            activeTab === 'ask'
              ? 'bg-ink text-canvas shadow-lg scale-105'
              : 'bg-paper text-ink-light hover:bg-paper-hover'
          }`}
        >
          Ask AI
        </button>
      </div>

      <div className="bg-white border border-border p-2 rounded-2xl shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-accent opacity-10"></div>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'ward' ? (
              <div className="p-4">
                <WardSearch />
              </div>
            ) : (
              <div className="p-4">
                <NaturalLanguageSearch />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

