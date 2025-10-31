type WindowKey = string;

interface Bucket {
  tokens: number;
  updatedAt: number;
}

const buckets = new Map<WindowKey, Bucket>();

export interface RateLimitOptions {
  windowMs: number; // e.g., 60_000 for 1 minute
  max: number; // max requests in the window
  keyPrefix?: string; // optional namespace per route
}

export function getClientKey(req: Request, keyPrefix = 'global'): string {
  const forwarded = req.headers.get('x-forwarded-for') || '';
  const ip = forwarded.split(',')[0].trim() || 'unknown';
  return `${keyPrefix}:${ip}`;
}

export function rateLimit(key: string, opts: RateLimitOptions): { allowed: boolean; remaining: number; resetMs: number } {
  const now = Date.now();
  const bucket = buckets.get(key) || { tokens: 0, updatedAt: now };

  // Reset window if elapsed
  const elapsed = now - bucket.updatedAt;
  if (elapsed > opts.windowMs) {
    bucket.tokens = 0;
    bucket.updatedAt = now;
  }

  bucket.tokens += 1;
  buckets.set(key, bucket);

  const allowed = bucket.tokens <= opts.max;
  const resetMs = Math.max(0, opts.windowMs - (now - bucket.updatedAt));
  const remaining = Math.max(0, opts.max - bucket.tokens);

  return { allowed, remaining, resetMs };
}


