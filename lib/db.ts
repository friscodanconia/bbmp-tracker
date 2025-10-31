import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

// Lazily initialize the DB so builds don't crash when env vars are missing.
// We only throw when a request actually tries to use the DB.
let cached: ReturnType<typeof drizzle> | null = null;

function initDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL environment variable is not set');
  }
  const client = postgres(url, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
  });
  return drizzle(client);
}

// Export a proxy so existing imports (`import { db }`) continue to work.
// The underlying connection is created upon first use.
export const db = new Proxy({}, {
  get(_target, prop) {
    if (!cached) {
      cached = initDb();
    }
    // @ts-ignore - dynamic property pass-through to drizzle instance
    return cached[prop];
  }
}) as unknown as ReturnType<typeof drizzle>;
