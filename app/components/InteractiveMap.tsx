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
        <div className={`${className} bg-paper flex items-center justify-center`}>
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ink mx-auto mb-2"></div>
            <p className="text-ink-light font-mono text-xs uppercase tracking-wider">Loading map...</p>
          </div>
        </div>
      ) : (
        <div className={`${className} relative overflow-hidden border border-border`}>
          <iframe
            src={mapUrl}
            className="w-full h-full border-0 grayscale hover:grayscale-0 transition-all duration-500"
            title={`Map of ${lat}, ${lng}`}
            onLoad={() => setIsLoading(false)}
          />
          
          {/* Overlay with location info */}
          <div className="absolute top-2 left-2 bg-canvas/90 border border-border px-2 py-1 rounded text-xs font-mono text-ink">
            📍 {lat.toFixed(6)}, {lng.toFixed(6)}
          </div>
          
          {/* Link to full map */}
          <div className="absolute bottom-2 right-2">
            <a
              href={osmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-ink text-canvas text-xs px-3 py-1.5 rounded-full hover:bg-accent transition font-mono"
            >
              View Full Map →
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
