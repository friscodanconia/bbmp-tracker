/**
 * Centralized API configuration to prevent port mismatches
 */

export function getApiBaseUrl(): string {
  if (typeof window === 'undefined') {
    // Server-side: use environment variable or default domain
    return process.env.NODE_ENV === 'production' 
      ? process.env.NEXT_PUBLIC_SITE_URL || 'https://namma.city'
      : 'http://localhost:3000';
  } else {
    // Client-side: use current origin in production, localhost in dev
    return process.env.NODE_ENV === 'production' 
      ? window.location.origin
      : 'http://localhost:3000';
  }
}

export const API_BASE = getApiBaseUrl();
