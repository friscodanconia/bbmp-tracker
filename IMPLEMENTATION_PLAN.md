# BBMP Work Tracker - MVP Implementation Plan

## Status: Ready to Build
- ✅ Environment configured (`/.env.local` with Supabase Transaction Pooler)
- ✅ Postgres + PostGIS verified and working
- ✅ Git repo initialized
- ⏭️ Redis deferred to Phase 2
- 🚀 Ready to scaffold and implement

---

## Tech Stack (Confirmed)

### Frontend
- **Framework:** Next.js 14+ (App Router, TypeScript, Tailwind CSS)
- **Maps:** Mapbox GL JS (token ready)
- **Charts:** Recharts (simple, declarative)
- **UI:** Tailwind CSS + Headless UI (accessible components)

### Backend
- **Runtime:** Next.js API routes (server-side)
- **Database:** Supabase Postgres 15 + PostGIS 3.3.7 (verified working)
- **ORM:** Drizzle ORM or Prisma (lightweight, type-safe)
- **Search:** Postgres full-text search (tsvector + GIN index)
- **Caching:** Deferred (Phase 2: add Redis/Upstash)

### Data Pipeline
- **Language:** Python 3.11 (for ETL, geocoding, satellite processing)
- **Libraries:** pandas, requests, fuzzywuzzy, psycopg2
- **Scheduler:** GitHub Actions cron or Vercel Cron (quarterly)

### Infrastructure
- **Hosting:** Vercel (frontend + API routes)
- **Database:** Supabase (Postgres + Storage)
- **Storage:** Supabase Storage (for satellite tiles, verification images)
- **Monitoring:** Sentry (errors), Plausible (analytics, privacy-focused)

---

## Database Schema (PostgreSQL + PostGIS)

### Core Tables

#### `wards`
```sql
CREATE TABLE wards (
  ward_uid UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ward_number_new INTEGER NOT NULL,
  ward_number_old INTEGER,
  ward_name_official TEXT NOT NULL,
  corporation TEXT, -- For future 368-ward scheme
  zone TEXT,
  boundary GEOMETRY(Polygon, 4326), -- PostGIS
  area_sq_km DECIMAL(10, 4),
  population INTEGER,
  valid_from DATE NOT NULL,
  valid_to DATE,
  source_doc TEXT,
  source_version TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_wards_number_new ON wards(ward_number_new);
CREATE INDEX idx_wards_boundary ON wards USING GIST(boundary);
CREATE INDEX idx_wards_valid_period ON wards(valid_from, valid_to);
```

#### `contractors`
```sql
CREATE TABLE contractors (
  contractor_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  canonical_name TEXT NOT NULL UNIQUE,
  name_variants TEXT[], -- All spelling variations
  total_work_orders INTEGER DEFAULT 0,
  total_amount_received DECIMAL(15, 2) DEFAULT 0,
  verified_quality_score DECIMAL(3, 2), -- 0-1 scale
  first_work_date DATE,
  last_work_date DATE,
  top_categories JSONB, -- [{category, count, amount}]
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_contractors_canonical_name ON contractors(canonical_name);
```

#### `work_orders`
```sql
CREATE TABLE work_orders (
  work_order_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  work_order_number TEXT NOT NULL UNIQUE,
  ward_uid UUID REFERENCES wards(ward_uid),
  ward_number_old INTEGER,
  ward_number_new INTEGER,
  description TEXT NOT NULL,
  category TEXT NOT NULL, -- Roads, Drains, Parks, SWM, Buildings, Other
  contractor_id UUID REFERENCES contractors(contractor_id),
  work_order_date DATE NOT NULL,
  completion_date DATE,
  sanctioned_amount DECIMAL(15, 2) NOT NULL,
  payment_status TEXT, -- Paid, Pending, Partial, Unknown
  location_address TEXT,
  location_point GEOMETRY(Point, 4326), -- PostGIS
  location_confidence DECIMAL(3, 2), -- 0-1
  verification_status TEXT DEFAULT 'Unverified', -- Verified, Partially_Verified, Unverified, Disputed
  verification_details JSONB, -- {satellite_check, street_view_check, user_reports}
  search_vector tsvector, -- Full-text search
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_work_orders_ward ON work_orders(ward_uid);
CREATE INDEX idx_work_orders_contractor ON work_orders(contractor_id);
CREATE INDEX idx_work_orders_date ON work_orders(work_order_date DESC);
CREATE INDEX idx_work_orders_category ON work_orders(category);
CREATE INDEX idx_work_orders_location ON work_orders USING GIST(location_point);
CREATE INDEX idx_work_orders_search ON work_orders USING GIN(search_vector);
CREATE INDEX idx_work_orders_verification ON work_orders(verification_status);
```

#### `ward_aliases` (for search)
```sql
CREATE TABLE ward_aliases (
  alias_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ward_uid UUID REFERENCES wards(ward_uid) ON DELETE CASCADE,
  alias TEXT NOT NULL,
  alias_type TEXT, -- colloquial, historical, locality
  lang TEXT DEFAULT 'en',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ward_aliases_alias ON ward_aliases(alias);
CREATE INDEX idx_ward_aliases_ward ON ward_aliases(ward_uid);
```

#### `etl_runs` (audit trail)
```sql
CREATE TABLE etl_runs (
  run_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_type TEXT NOT NULL, -- opencity_ingest, geocoding, verification
  fiscal_year TEXT,
  status TEXT, -- pending, running, completed, failed
  records_processed INTEGER DEFAULT 0,
  records_failed INTEGER DEFAULT 0,
  error_log JSONB,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);
```

---

## API Endpoints (Next.js App Router)

### Public REST API

#### Wards
- `GET /api/wards` - List all wards with summary stats
  - Query: `?sort_by=spending&order=desc&limit=10&offset=0`
- `GET /api/wards/[ward_id]` - Ward details
- `GET /api/wards/[ward_id]/work-orders` - Work orders in ward
  - Query: `?fy=2023-24&category=Roads&page=1&page_size=20`

#### Work Orders
- `GET /api/work-orders/[id]` - Work order detail with verification
- `GET /api/search` - Full-text search
  - Query: `?q=koramangala+road&category=Roads&page=1`

#### Contractors
- `GET /api/contractors/[id]` - Contractor profile with work history

#### Analytics
- `GET /api/analytics/ward-comparison` - Compare multiple wards
  - Query: `?wards=87,88,89&fy=2023-24`
- `GET /api/analytics/heatmap` - Ward spending heatmap data
  - Query: `?metric=spending&fy=2023-24`

#### Export
- `GET /api/export` - CSV download with filters
  - Query: mirrors search/list filters

---

## Frontend Pages (Next.js App Router)

### Page Structure
```
app/
├── page.tsx                    # Homepage (search + highlights)
├── ward/
│   └── [id]/
│       └── page.tsx            # Ward dashboard
├── work-order/
│   └── [id]/
│       └── page.tsx            # Work order detail
├── contractor/
│   └── [id]/
│       └── page.tsx            # Contractor profile
├── search/
│   └── page.tsx                # Search results
├── how-it-works/
│   └── page.tsx                # Methodology + transparency
├── api/
│   ├── wards/
│   ├── work-orders/
│   ├── contractors/
│   ├── search/
│   ├── analytics/
│   └── export/
└── components/
    ├── WardMap.tsx             # Mapbox choropleth
    ├── SpendingChart.tsx       # Recharts time-series
    ├── VerificationBadge.tsx   # Status indicator
    ├── StreetViewEmbed.tsx     # Google Street View
    └── DataReliabilityNotice.tsx
```

---

## ETL Pipeline (Python)

### Step 1: OpenCity Scraper
```python
# scripts/ingest_opencity.py
import requests, pandas as pd, psycopg2
from datetime import datetime

def download_opencity_csv(fiscal_year):
    """Download BBMP work orders CSV from OpenCity"""
    url = f"https://data.opencity.in/dataset/bbmp-work-orders-{fiscal_year}/resource/..."
    response = requests.get(url)
    # Save to storage: raw/opencity/{fy}/{date}/work_orders.csv
    # Return DataFrame

def validate_schema(df):
    """Check required fields exist"""
    required = ['work_order_number', 'ward_number', 'description', 
                'contractor_name', 'work_order_date', 'sanctioned_amount']
    # Raise if missing

def load_to_staging(df, conn):
    """Load raw data to staging table"""
    # INSERT INTO raw_work_orders ...
```

### Step 2: Contractor Normalization
```python
# scripts/normalize_contractors.py
from fuzzywuzzy import fuzz
import re

def canonicalize_contractor_name(raw_name):
    """Standardize contractor name"""
    # Lowercase, strip punctuation, remove suffixes
    clean = re.sub(r'\b(pvt|ltd|private|limited)\b', '', raw_name.lower())
    clean = re.sub(r'[^\w\s]', '', clean).strip()
    return clean

def fuzzy_match_contractors(new_name, existing_contractors):
    """Find best match using Levenshtein distance"""
    best_match = None
    best_score = 0
    for existing in existing_contractors:
        score = fuzz.ratio(new_name, existing['canonical_name'])
        if score > best_score and score >= 85:  # Threshold
            best_match = existing
            best_score = score
    return best_match
```

### Step 3: Geocoding
```python
# scripts/geocode_work_orders.py
import googlemaps
from shapely.geometry import Point, shape

gmaps = googlemaps.Client(key=GOOGLE_GEOCODING_API_KEY)

def geocode_address(address, ward_boundary):
    """Geocode and validate within ward"""
    result = gmaps.geocode(address)
    if not result:
        return None, 0.0
    
    lat, lng = result[0]['geometry']['location'].values()
    point = Point(lng, lat)
    
    # Validate inside ward boundary
    if ward_boundary and not shape(ward_boundary).contains(point):
        return (lat, lng), 0.5  # Low confidence
    
    return (lat, lng), 0.9  # High confidence
```

### Step 4: Ward Mapping (Period-Aware)
```python
# scripts/map_wards.py
def resolve_ward(work_order_date, ward_number, location_point=None):
    """Map work order to correct ward scheme"""
    if work_order_date < '2022-07-01':
        scheme = '198-era'
    else:
        scheme = '243-era'
    
    if location_point:
        # Spatial join (preferred)
        ward = query_ward_by_point(location_point, scheme)
    else:
        # Number lookup
        ward = query_ward_by_number(ward_number, scheme)
    
    return ward
```

---

## Verification System

### Street View Integration
```typescript
// components/StreetViewEmbed.tsx
export function StreetViewEmbed({ lat, lng, date }: Props) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_STREET_VIEW_API_KEY;
  const url = `https://maps.googleapis.com/maps/api/streetview?size=600x400&location=${lat},${lng}&key=${apiKey}`;
  
  return (
    <div className="relative">
      <img src={url} alt="Street View" />
      <p className="text-sm text-gray-500">Captured: {date || 'Unknown'}</p>
    </div>
  );
}
```

### Verification Badge
```typescript
// components/VerificationBadge.tsx
export function VerificationBadge({ status, confidence }: Props) {
  const config = {
    Verified: { icon: '✓', color: 'green', label: 'Verified' },
    Partially_Verified: { icon: '◐', color: 'yellow', label: 'Partially Verified' },
    Unverified: { icon: '⚠', color: 'gray', label: 'Unverified' },
    Disputed: { icon: '⚠', color: 'red', label: 'Disputed' }
  };
  
  const { icon, color, label } = config[status];
  
  return (
    <span className={`badge badge-${color}`}>
      {icon} {label} {confidence && `(${Math.round(confidence * 100)}%)`}
    </span>
  );
}
```

---

## Next Steps (Implementation Order)

### Week 1-2: Foundation
1. Initialize Next.js app with TypeScript + Tailwind
2. Run database migrations (create tables, indexes)
3. Seed 243-era wards from BPAC/OpenCity (boundaries + names)
4. Build basic API routes (wards list, ward detail)
5. Create homepage with search bar

### Week 3-4: Data Pipeline
1. Build OpenCity scraper (download latest 3 FYs)
2. Implement contractor normalization
3. Geocode work orders (batch with caching)
4. Load data into Postgres
5. Create QA dashboard (show stats, failed records)

### Week 5-6: Core Pages
1. Ward dashboard (stats, map, work order list)
2. Work order detail page (with verification section)
3. Contractor profile page
4. Search results page
5. Analytics endpoints (comparison, heatmap)

### Week 7-8: Visualization & Polish
1. Mapbox choropleth (ward spending heatmap)
2. Recharts time-series and category breakdowns
3. Street View embeds
4. Data reliability notices
5. CSV export functionality

### Week 9-10: Verification & Testing
1. Street View integration for geocoded orders
2. Verification status logic
3. End-to-end testing
4. Performance optimization (query tuning, indexes)
5. SEO (metadata, sitemap)

### Week 11-12: Launch Prep
1. Content: "How It Works", FAQ, About
2. Beta testing with 100 users (RWAs, activists)
3. Bug fixes
4. Deploy to Vercel staging
5. Public launch

---

## Deployment Checklist

### Vercel Setup
- Connect GitHub repo
- Add environment variables from `.env.local`
- Enable Postgres connection pooling (already using Transaction Pooler)
- Set build command: `npm run build`
- Set output directory: `.next`

### Domain & DNS
- Point custom domain to Vercel
- Update `ALLOWED_ORIGINS` in env

### Monitoring
- Add Sentry DSN for error tracking
- Add Plausible domain for analytics
- Set up uptime monitoring (UptimeRobot, Vercel Analytics)

### Security
- Ensure `.env.local` is gitignored
- Rotate Supabase Service Role key if exposed
- Enable CORS only for allowed origins
- Rate-limit public APIs (Vercel Edge Config or Upstash)

---

## Post-MVP Enhancements (Phase 2)

### Month 4-6
- Add Redis/Upstash for caching
- User reporting feature (photos, status updates)
- Satellite verification automation (Google Earth Engine)
- Email alerts for ward updates

### Month 7-12
- Mobile-responsive improvements
- Embeddable widgets for RWA websites
- API for third-party developers
- Expand to full decade (backfill 2013-2022)
- Prepare for 368-ward scheme (when official)

---

## Cost Estimate (MVP, 12 months)

### Infrastructure
- Vercel (Hobby): Free (or Pro $20/mo if needed)
- Supabase (Free tier): $0 (or Pro $25/mo if DB > 500MB)
- Domain: ₹2,000/year
- APIs (Google Geocoding, Street View): ₹0 (within free tier)
- **Total Year 1:** ~₹20,000 (~$240/year)

### Sustainability
- Civic tech grants (Omidyar, Mozilla, etc.)
- Donations (voluntary)
- Research partnerships (universities pay for data access)

---

## Summary

- **Status:** Ready to build. Postgres verified, env configured, repo initialized.
- **Timeline:** 12 weeks to MVP launch.
- **Next Action:** Scaffold Next.js app, run DB migrations, seed wards, build first API endpoint.

**Approve to proceed with scaffolding?**
