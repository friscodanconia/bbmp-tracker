'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

interface StreetViewProps {
  lat: number | string; // Database returns decimals as strings
  lng: number | string; // Database returns decimals as strings
  heading?: number;
  pitch?: number;
  className?: string;
  interactive?: boolean;
  size?: 'thumbnail' | 'medium' | 'large';
}

export function StreetViewThumbnail({ 
  lat, 
  lng, 
  heading = 0, 
  className = '',
  size = 'thumbnail'
}: StreetViewProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY;
  
  if (!apiKey) return null;
  
  // Convert to numbers if they're strings (from database decimal fields)
  const latitude = typeof lat === 'string' ? parseFloat(lat) : lat;
  const longitude = typeof lng === 'string' ? parseFloat(lng) : lng;
  
  // Size mapping for Street View images
  const sizeMap = {
    thumbnail: '400x300',
    medium: '600x400',
    large: '800x600',
  };
  
  // Static Street View image
  const imageUrl = `https://maps.googleapis.com/maps/api/streetview?size=${sizeMap[size]}&location=${latitude},${longitude}&heading=${heading}&pitch=0&key=${apiKey}`;
  
  return (
    <motion.div 
      className={`relative overflow-hidden rounded-lg ${className}`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.02 }}
    >
      <img
        src={imageUrl}
        alt="Street View"
        className="w-full h-full object-cover"
        loading="lazy"
      />
      <div className="absolute bottom-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded text-xs font-medium text-gray-700 flex items-center gap-1">
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
        Street View
      </div>
    </motion.div>
  );
}

export function StreetViewModal({ lat, lng, onClose }: StreetViewProps & { onClose: () => void }) {
  const [isLoading, setIsLoading] = useState(true);
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY;
  
  if (!apiKey) return null;
  
  // Convert to numbers if they're strings (from database decimal fields)
  const latitude = typeof lat === 'string' ? parseFloat(lat) : lat;
  const longitude = typeof lng === 'string' ? parseFloat(lng) : lng;
  
  // Full panorama URL
  const panoramaUrl = `https://www.google.com/maps/embed/v1/streetview?key=${apiKey}&location=${latitude},${longitude}&heading=0&pitch=0&fov=80`;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={onClose}>
      <div className="relative w-full max-w-6xl h-[80vh] bg-white rounded-xl shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/70 to-transparent p-4 flex items-center justify-between">
          <div className="text-white">
            <h3 className="font-semibold text-lg">Street View</h3>
            <p className="text-sm text-gray-200">Location: {latitude.toFixed(6)}, {longitude.toFixed(6)}</p>
          </div>
          <button
            onClick={onClose}
            className="bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full p-2 transition-colors"
            aria-label="Close"
          >
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        {/* Loading indicator */}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-gray-600">Loading Street View...</p>
            </div>
          </div>
        )}
        
        {/* Iframe */}
        <iframe
          src={panoramaUrl}
          className="w-full h-full"
          loading="lazy"
          onLoad={() => setIsLoading(false)}
          title="Google Street View"
        />
        
        {/* Instructions */}
        <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 text-sm text-gray-700">
          <div className="flex items-start gap-2">
            <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="font-medium">How to use:</p>
              <p className="text-xs text-gray-600 mt-1">Drag to look around • Double-click to zoom in • Arrow keys to navigate</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


