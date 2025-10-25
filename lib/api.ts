/**
 * Centralized API configuration to prevent port mismatches
 */

export function getApiBaseUrl(): string {
  if (typeof window === 'undefined') {
    // Server-side: use localhost:3000 for development
    return process.env.NODE_ENV === 'production' 
      ? '' // Use relative URLs in production (works with any domain)
      : 'http://localhost:3000';
  } else {
    // Client-side: use current origin in production, localhost in dev
    return process.env.NODE_ENV === 'production' 
      ? window.location.origin
      : 'http://localhost:3000';
  }
}

export const API_BASE = getApiBaseUrl();
