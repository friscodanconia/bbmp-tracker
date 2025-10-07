'use client';

import { useState, useEffect } from 'react';

interface SatelliteImageProps {
  lat: number;
  lng: number;
  zoom?: number;
  date?: string;
  className?: string;
}

export function SatelliteImage({ 
  lat, 
  lng, 
  zoom = 18,
  date,
  className = "w-full h-64 rounded-lg"
}: SatelliteImageProps) {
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
      <div className={`${className} bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center border-2 border-dashed border-green-200`}>
        <div className="text-center p-4">
          <div className="text-green-600 text-4xl mb-2">🛰️</div>
          <p className="text-green-800 font-medium">Loading Satellite View...</p>
          <p className="text-green-600 text-sm mt-1">Fetching API credentials</p>
          <p className="text-xs text-green-500 mt-2">{lat.toFixed(6)}, {lng.toFixed(6)}</p>
        </div>
      </div>
    );
  }

  // Use Google Maps Static API for satellite imagery
  const satelliteUrl = `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=${zoom}&size=600x400&maptype=satellite&key=${apiKey}`;

  return (
    <div className="relative">
      {isLoading && (
        <div className={`${className} bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center border-2 border-dashed border-green-200`}>
          <div className="text-center p-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-2"></div>
            <p className="text-green-800 font-medium">Loading Satellite View...</p>
            <p className="text-green-600 text-sm mt-1">Fetching imagery from Google</p>
          </div>
        </div>
      )}
      
      <img
        src={satelliteUrl}
        alt={`Satellite view of ${lat}, ${lng}`}
        className={`${className} ${isLoading ? 'hidden' : 'block'}`}
        onLoad={() => setIsLoading(false)}
        onError={() => {
          setIsLoading(false);
          setHasError(true);
        }}
      />
      
      {hasError && !isLoading && (
        <div className={`${className} bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center border-2 border-dashed border-gray-200`}>
          <div className="text-center p-4">
            <div className="text-gray-500 text-4xl mb-2">🛰️</div>
            <p className="text-gray-700 font-medium">Satellite imagery unavailable</p>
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
        <div className="absolute top-2 right-2 bg-green-600 text-white text-xs px-2 py-1 rounded shadow-md">
          🛰️ Satellite
        </div>
      )}
    </div>
  );
}
