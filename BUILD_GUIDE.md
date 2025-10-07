# BBMP Work Tracker - Build Guide

## Current Status
✅ Next.js 14 initialized with TypeScript + Tailwind
✅ Dependencies installed (Supabase, Drizzle ORM, Mapbox, Recharts)
✅ Database connection configured
✅ Environment variables set (`.env.local`)
✅ Git repo initialized

## What I've Created For You
- `/lib/db.ts` - Database connection with Drizzle ORM
- This build guide

## Next Steps to Complete MVP

### Phase 1: Database Setup (Week 1)

#### 1.1 Create Database Schema
Create `/drizzle/schema.ts`:
```typescript
import { pgTable, uuid, text, integer, decimal, date, timestamp, jsonb, geometry } from 'drizzle-orm/pg-core';

export const wards = pgTable('wards', {
  wardUid: uuid('ward_uid').primaryKey().defaultRandom(),
  wardNumberNew: integer('ward_number_new').notNull(),
  wardNumberOld: integer('ward_number_old'),
  wardNameOfficial: text('ward_name_official').notNull(),
  corporation: text('corporation'),
  zone: text('zone'),
  // PostGIS geometry - use raw SQL for this
  areaS

qKm: decimal('area_sq_km', { precision: 10, scale: 4 }),
  population: integer('population'),
  validFrom: date('valid_from').notNull(),
  validTo: date('valid_to'),
  sourceDoc: text('source_doc'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('created_at').defaultNow(),
});

// Add other tables: contractors, work_orders, ward_aliases, etl_runs
```

#### 1.2 Run Migrations
```bash
# Generate migration
npx drizzle-kit generate:pg

# Run migration against Supabase
npx drizzle-kit push:pg
```

#### 1.3 Seed Ward Data
Download BPAC 243 wards list and boundaries from OpenCity, then:
```bash
node scripts/seed-wards.js
```

### Phase 2: API Routes (Week 2)

Create these API endpoints in `/app/api/`:

#### `/app/api/wards/route.ts`
```typescript
import { db } from '@/lib/db';
import { wards } from '@/drizzle/schema';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sortBy = searchParams.get('sort_by') || 'ward_number_new';
  
  const results = await db.select().from(wards).orderBy(wards[sortBy]);
  
  return NextResponse.json({ wards: results });
}
```

Create similar routes for:
- `/api/wards/[id]/route.ts`
- `/api/wards/[id]/work-orders/route.ts`
- `/api/work-orders/[id]/route.ts`
- `/api/contractors/[id]/route.ts`
- `/api/search/route.ts`
- `/api/analytics/ward-comparison/route.ts`
- `/api/analytics/heatmap/route.ts`

### Phase 3: Frontend Pages (Week 3-4)

#### Homepage `/app/page.tsx`
```typescript
export default function Home() {
  return (
    <main className="min-h-screen p-8">
      <h1 className="text-4xl font-bold mb-4">BBMP Work Tracker</h1>
      <p className="text-xl mb-8">Bangalore's Municipal Spending, Transparent</p>
      
      {/* Search bar */}
      {/* Quick stats */}
      {/* Recent work orders */}
    </main>
  );
}
```

#### Ward Dashboard `/app/ward/[id]/page.tsx`
```typescript
export default async function WardPage({ params }: { params: { id: string } }) {
  const ward = await fetch(`/api/wards/${params.id}`).then(r => r.json());
  
  return (
    <div>
      <h1>{ward.wardNameOfficial}</h1>
      {/* Stats cards */}
      {/* Map */}
      {/* Work orders list */}
    </div>
  );
}
```

Create similar pages for:
- `/app/work-order/[id]/page.tsx`
- `/app/contractor/[id]/page.tsx`
- `/app/search/page.tsx`
- `/app/how-it-works/page.tsx`

### Phase 4: ETL Pipeline (Week 5-6)

Create Python scripts in `/scripts/`:

#### `/scripts/ingest_opencity.py`
```python
import requests
import pandas as pd
import psycopg2
from datetime import datetime

DATABASE_URL = os.getenv('DATABASE_URL')

def download_opencity_csv(fiscal_year):
    # Download from OpenCity
    url = f"https://data.opencity.in/dataset/bbmp-work-orders-{fiscal_year}"
    # Parse and return DataFrame
    
def load_to_db(df):
    conn = psycopg2.connect(DATABASE_URL)
    # INSERT INTO work_orders ...
```

#### `/scripts/normalize_contractors.py`
```python
from fuzzywuzzy import fuzz
import re

def canonicalize_name(raw_name):
    # Standardize contractor names
    
def fuzzy_match(new_name, existing):
    # Match to existing contractors
```

#### `/scripts/geocode.py`
```python
import googlemaps

gmaps = googlemaps.Client(key=GOOGLE_GEOCODING_API_KEY)

def geocode_batch(addresses):
    # Batch geocode with caching
```

### Phase 5: Components (Week 7-8)

#### `/app/components/WardMap.tsx`
```typescript
'use client';
import mapboxgl from 'mapbox-gl';
import { useEffect, useRef } from 'react';

export function WardMap({ wards, metric }: Props) {
  const mapContainer = useRef(null);
  
  useEffect(() => {
    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: [77.5946, 12.9716], // Bangalore
      zoom: 10,
    });
    
    // Add choropleth layer
  }, []);
  
  return <div ref={mapContainer} className="h-96 w-full" />;
}
```

#### `/app/components/VerificationBadge.tsx`
```typescript
export function VerificationBadge({ status, confidence }: Props) {
  const config = {
    Verified: { icon: '✓', color: 'green' },
    Unverified: { icon: '⚠', color: 'gray' },
    // ...
  };
  
  return <span className={`badge-${config[status].color}`}>...</span>;
}
```

### Phase 6: Testing & Deployment (Week 9-10)

#### Local Testing
```bash
npm run dev
# Visit http://localhost:3000
```

#### Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables in Vercel dashboard
```

## Quick Start Commands

```bash
# Install dependencies (already done)
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Environment Variables Checklist

Ensure these are set in Vercel:
- `DATABASE_URL`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_MAPBOX_TOKEN`
- `GOOGLE_GEOCODING_API_KEY`
- `GOOGLE_STREET_VIEW_API_KEY`
- `ALLOWED_ORIGINS`

## Resources

- Next.js Docs: https://nextjs.org/docs
- Drizzle ORM: https://orm.drizzle.team/docs/overview
- Mapbox GL JS: https://docs.mapbox.com/mapbox-gl-js/
- Recharts: https://recharts.org/
- BPAC 243 Wards: https://bpac.in/wp-content/uploads/2022/08/List-of-243-BBMP-Wards.pdf
- OpenCity: https://data.opencity.in/dataset/bbmp-ward-information

## Need Help?

Refer to `IMPLEMENTATION_PLAN.md` for detailed architecture and code examples.

## Current Progress

- [x] Next.js initialized
- [x] Dependencies installed
- [x] Database connection configured
- [ ] Database schema created
- [ ] Migrations run
- [ ] Wards seeded
- [ ] API routes built
- [ ] Frontend pages created
- [ ] ETL pipeline implemented
- [ ] Components added
- [ ] Deployed to staging

**Next immediate action:** Create the database schema in `/drizzle/schema.ts` and run migrations.
