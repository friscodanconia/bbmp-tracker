/**
 * Centralized API configuration to prevent port mismatches
 */

export function getApiBaseUrl(): string {
  if (typeof window === 'undefined') {
    // Server-side: use localhost:3000 for development
    return process.env.NODE_ENV === 'production' 
      ? 'https://bbmp-tracker.vercel.app' 
      : 'http://localhost:3000';
  } else {
    // Client-side: use relative URLs or environment-based URLs
    return process.env.NODE_ENV === 'production' 
      ? 'https://bbmp-tracker.vercel.app' 
      : 'http://localhost:3000';
  }
}

export const API_BASE = getApiBaseUrl();
