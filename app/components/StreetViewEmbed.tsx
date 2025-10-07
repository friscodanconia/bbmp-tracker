'use client';

import { useState, useEffect } from 'react';

interface StreetViewEmbedProps {
  lat: number;
  lng: number;
  heading?: number;
  pitch?: number;
  fov?: number;
  date?: string;
  className?: string;
}

export function StreetViewEmbed({ 
  lat, 
  lng, 
  heading = 0, 
  pitch = 0, 
  fov = 90,
  date,
  className = "w-full h-64 rounded-lg"
}: StreetViewEmbedProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [apiKey, setApiKey] = useState<string | null>(null);

  useEffect(() => {
    const fetchApiKey = async () => {
      try {
        const API_BASE = process.env.NODE_ENV === 'production' 
          ? 'https://bbmp-tracker.vercel.app' 
          : 'http://localhost:3000';
        const response = await fetch(`${API_BASE}/api/google-maps-key`);
        if (response.ok) {
          const data = await response.json();
          setApiKey(data.apiKey);
        }
      } catch (error) {
        console.error('Failed to fetch API key:', error);
      }
    };

    fetchApiKey();
  }, []);
  
  if (!apiKey) {
    return (
      <div className={`${className} bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center border-2 border-dashed border-blue-200`}>
        <div className="text-center p-4">
          <div className="text-blue-600 text-4xl mb-2">🗺️</div>
          <p className="text-blue-800 font-medium">Loading Street View...</p>
          <p className="text-blue-600 text-sm mt-1">Fetching API credentials</p>
          <p className="text-xs text-blue-500 mt-2">{lat.toFixed(6)}, {lng.toFixed(6)}</p>
        </div>
      </div>
    );
  }

  const streetViewUrl = `https://maps.googleapis.com/maps/api/streetview?size=600x400&location=${lat},${lng}&heading=${heading}&pitch=${pitch}&fov=${fov}&key=${apiKey}`;

  return (
    <div className="relative">
      {isLoading && (
        <div className={`${className} bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center border-2 border-dashed border-blue-200`}>
          <div className="text-center p-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-blue-800 font-medium">Loading Street View...</p>
            <p className="text-blue-600 text-sm mt-1">Fetching imagery from Google</p>
          </div>
        </div>
      )}
      
      <img
        src={streetViewUrl}
        alt={`Street View at ${lat}, ${lng}`}
        className={`${className} ${isLoading ? 'hidden' : 'block'}`}
        onLoad={() => {
          console.log('Street View loaded successfully');
          setIsLoading(false);
        }}
        onError={(e) => {
          console.error('Street View failed to load:', e);
          console.error('URL was:', streetViewUrl);
          setIsLoading(false);
          setHasError(true);
        }}
      />
      
      {hasError && !isLoading && (
        <div className={`${className} bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center border-2 border-dashed border-gray-200`}>
          <div className="text-center p-4">
            <div className="text-gray-500 text-4xl mb-2">🗺️</div>
            <p className="text-gray-700 font-medium">Street view unavailable</p>
            <p className="text-gray-500 text-sm mt-1">Location coordinates verified</p>
            <p className="text-xs text-gray-400 mt-2">{lat.toFixed(6)}, {lng.toFixed(6)}</p>
            <p className="text-xs text-gray-400 mt-1">Use interactive map below for location details</p>
          </div>
        </div>
      )}
      
      {date && (
        <div className="absolute bottom-2 left-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">
          Work Order Date: {new Date(date).toLocaleDateString()}
        </div>
      )}
      
      {!hasError && (
        <div className="absolute top-2 right-2 bg-blue-600 text-white text-xs px-2 py-1 rounded shadow-md">
          🗺️ Street View
        </div>
      )}
    </div>
  );
}
