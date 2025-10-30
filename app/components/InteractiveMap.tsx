'use client';

import { useState, useEffect } from 'react';

interface InteractiveMapProps {
  lat: number;
  lng: number;
  zoom?: number;
  className?: string;
}

export function InteractiveMap({ 
  lat, 
  lng, 
  zoom = 15,
  className = "w-full h-64 rounded-lg"
}: InteractiveMapProps) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(false);
  }, []);

  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${lng-0.01},${lat-0.01},${lng+0.01},${lat+0.01}&layer=mapnik&marker=${lat},${lng}`;
  const osmUrl = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}&zoom=${zoom}&layers=M`;

  return (
    <div className="relative">
      {isLoading ? (
        <div className={`${className} bg-gray-100 flex items-center justify-center`}>
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-gray-500 text-sm">Loading map...</p>
          </div>
        </div>
      ) : (
        <div className={`${className} relative overflow-hidden border border-gray-200`}>
          <iframe
            src={mapUrl}
            className="w-full h-full border-0"
            title={`Map of ${lat}, ${lng}`}
            onLoad={() => setIsLoading(false)}
          />
          
          {/* Overlay with location info */}
          <div className="absolute top-2 left-2 bg-white bg-opacity-90 px-2 py-1 rounded text-xs">
            📍 {lat.toFixed(6)}, {lng.toFixed(6)}
          </div>
          
          {/* Link to full map */}
          <div className="absolute bottom-2 right-2">
            <a
              href={osmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-blue-600 text-white text-xs px-2 py-1 rounded hover:bg-blue-700 transition"
            >
              View Full Map →
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
