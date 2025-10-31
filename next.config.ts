import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === 'production';

const securityHeaders = [
  // See https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Referrer-Policy
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // See https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // See https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Frame-Options
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  // See https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-XSS-Protection
  { key: 'X-XSS-Protection', value: '0' },
  // Permissions-Policy: keep minimal
  { key: 'Permissions-Policy', value: 'geolocation=(self), camera=()' },
  // HSTS (only meaningful on HTTPS)
  ...(isProd
    ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' }]
    : []),
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'maps.googleapis.com' },
      { protocol: 'https', hostname: 'maps.gstatic.com' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
    ],
  },
  headers: async () => [
    {
      source: '/:path*',
      headers: securityHeaders,
    },
  ],
};

export default nextConfig;
