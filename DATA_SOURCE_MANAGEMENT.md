# Data Source Management & Transparency

## Overview
This document outlines how BBMP Work Tracker manages and displays data from multiple sources with full transparency.

## Data Sources

### 1. **OpenCity (Official BBMP Data)** 🏛️
- **Type**: Primary, Official
- **Confidence**: Official
- **Update Frequency**: Quarterly (6-12 month lag)
- **Coverage**: Complete historical data (2010-2024)
- **Badge Color**: Green
- **Status**: ✅ Active
- **Monitoring**: Automated via GitHub Actions (weekly)

**What we show:**
```typescript
<DataSourceBadge source="opencity" confidence="official" />
```

### 2. **Tender Portals** 📋
- **Type**: Secondary, Official
- **Confidence**: Official
- **Update Frequency**: Real-time
- **Coverage**: Upcoming/recently awarded work orders
- **Badge Color**: Blue
- **Status**: 🔄 Planned (Phase 2)

**Sources:**
- e-procurement.gov.in
- BBMP tender portal
- Karnataka government procurement portal

**What we show:**
```typescript
<DataSourceBadge 
  source="tender" 
  confidence="official"
  sourceUrl="https://eprocure.gov.in/..."
/>
```

### 3. **RTI Responses** 📝
- **Type**: Secondary, Official
- **Confidence**: Official
- **Update Frequency**: On-demand
- **Coverage**: Fill data gaps
- **Badge Color**: Purple
- **Status**: 📋 Filed (pending response)

**What we show:**
```typescript
<DataSourceBadge source="rti" confidence="official" />
```

### 4. **News Sources** 📰
- **Type**: Tertiary, Unofficial
- **Confidence**: Verified (if multiple sources) or Unverified
- **Update Frequency**: Real-time
- **Coverage**: Major projects, announcements
- **Badge Color**: Yellow
- **Status**: ⏸️ On Hold (low priority)

**Criteria for inclusion:**
- ✅ Must mention specific work order number
- ✅ Must include ward number and amount
- ✅ Prefer 2+ independent sources
- ✅ Only major projects (>₹1 Crore)
- ❌ No social media posts
- ❌ No blog posts

**What we show:**
```typescript
<DataSourceBadge 
  source="news" 
  confidence="verified" // or "unverified"
  sourceUrl="https://timesofindia.com/..."
/>
```

---

## UI Transparency

### Work Order Cards
Every work order displays its data source:

```tsx
// In LocationSearch, WorkOrdersList, etc.
<div className="flex items-center justify-between">
  <h3>{workOrder.description}</h3>
  <DataSourceBadge 
    source={workOrder.dataSource || 'opencity'}
    confidence={workOrder.dataConfidence}
    sourceUrl={workOrder.dataSourceUrl}
  />
</div>
```

### List View
```tsx
<DataSourceIcon source={workOrder.dataSource} />
```

### Data Quality Filters
Users can filter by data source:
- ✅ Show only official sources (OpenCity + Tender + RTI)
- ⚠️ Include verified news sources
- 🔍 Show all (including unverified)

---

## Database Schema Addition

```sql
ALTER TABLE work_orders 
ADD COLUMN data_source VARCHAR(20) DEFAULT 'opencity',
ADD COLUMN data_source_url TEXT,
ADD COLUMN data_confidence VARCHAR(20) DEFAULT 'official';

-- Update existing records
UPDATE work_orders 
SET data_source = 'opencity', 
    data_confidence = 'official' 
WHERE data_source IS NULL;

-- Create index for filtering
CREATE INDEX idx_work_orders_data_source ON work_orders(data_source);
```

---

## Implementation Phases

### ✅ Phase 1: Foundation (Current)
- [x] OpenCity data ingestion
- [x] GitHub Actions monitoring
- [x] DataSourceBadge component
- [x] Documentation

### 🔄 Phase 2: Tender Integration (Next 2 weeks)
- [ ] Build tender portal scraper
- [ ] ETL pipeline for tender data
- [ ] UI updates to show tender awards
- [ ] Database schema migration

### 📋 Phase 3: RTI Integration (When response received)
- [ ] Parse RTI response data
- [ ] Validate against existing data
- [ ] Update database
- [ ] Add RTI badge to UI

### ⏸️ Phase 4: News Integration (On Hold)
- [ ] News scraper (Times of India, Deccan Herald)
- [ ] Multi-source verification logic
- [ ] Confidence scoring algorithm
- [ ] User reporting mechanism

---

## Transparency Principles

### 1. **Always Show Source**
Every piece of data MUST display its source. No exceptions.

### 2. **Clear Confidence Levels**
- **Official** ✓: From government sources
- **Verified** ~: Cross-checked from multiple sources
- **Unverified** !: Single source, not confirmed

### 3. **Linkable Sources**
When possible, link to the original source document/page.

### 4. **User Control**
Users can:
- Filter by data source
- See source distribution in stats
- Report incorrect data
- Download with source attribution

### 5. **Audit Trail**
```typescript
interface DataSourceMetadata {
  source: 'opencity' | 'tender' | 'news' | 'rti' | 'manual';
  sourceUrl?: string;
  confidence: 'official' | 'verified' | 'unverified';
  scrapedAt?: Date;
  verifiedAt?: Date;
  verifiedBy?: string; // 'system' | 'admin' | 'user'
  crossReferences?: string[]; // URLs to corroborating sources
}
```

---

## Migration Script

```python
# scripts/add_data_source_columns.py
import os
import psycopg2
from dotenv import load_dotenv

load_dotenv()
DATABASE_URL = os.getenv('DATABASE_URL')

def migrate():
    conn = psycopg2.connect(DATABASE_URL)
    cursor = conn.cursor()
    
    # Add columns
    cursor.execute("""
        ALTER TABLE work_orders 
        ADD COLUMN IF NOT EXISTS data_source VARCHAR(20) DEFAULT 'opencity',
        ADD COLUMN IF NOT EXISTS data_source_url TEXT,
        ADD COLUMN IF NOT EXISTS data_confidence VARCHAR(20) DEFAULT 'official';
    """)
    
    # Update existing records
    cursor.execute("""
        UPDATE work_orders 
        SET data_source = 'opencity', 
            data_confidence = 'official' 
        WHERE data_source IS NULL;
    """)
    
    # Create index
    cursor.execute("""
        CREATE INDEX IF NOT EXISTS idx_work_orders_data_source 
        ON work_orders(data_source);
    """)
    
    conn.commit()
    cursor.close()
    conn.close()
    print("✅ Migration complete!")

if __name__ == '__main__':
    migrate()
```

---

## Example Usage

### In Work Order Detail Page
```tsx
<div className="bg-white rounded-lg shadow p-6">
  <div className="flex items-center justify-between mb-4">
    <h1 className="text-2xl font-bold">{workOrder.description}</h1>
    <DataSourceBadge 
      source={workOrder.dataSource}
      confidence={workOrder.dataConfidence}
      sourceUrl={workOrder.dataSourceUrl}
    />
  </div>
  
  {workOrder.dataSource !== 'opencity' && (
    <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-4">
      <p className="text-sm text-yellow-800">
        <strong>Note:</strong> This data is from {workOrder.dataSource} 
        and may not be officially confirmed by BBMP.
        {workOrder.dataSourceUrl && (
          <a 
            href={workOrder.dataSourceUrl} 
            target="_blank" 
            className="ml-1 underline"
          >
            View source →
          </a>
        )}
      </p>
    </div>
  )}
  
  {/* Rest of work order details */}
</div>
```

### In Search Results
```tsx
{workOrders.map((order) => (
  <div key={order.id} className="border rounded p-4">
    <div className="flex items-start justify-between">
      <div className="flex-1">
        <h3 className="font-medium">{order.description}</h3>
        <p className="text-sm text-gray-600">{order.ward} • ₹{order.amount}</p>
      </div>
      <DataSourceIcon source={order.dataSource} />
    </div>
  </div>
))}
```

### Stats Dashboard
```tsx
<div className="bg-white rounded-lg shadow p-6">
  <h2 className="text-lg font-semibold mb-4">Data Sources</h2>
  <div className="space-y-2">
    <div className="flex justify-between">
      <span className="flex items-center gap-2">
        <DataSourceIcon source="opencity" />
        OpenCity (Official)
      </span>
      <span className="font-medium">13,382</span>
    </div>
    <div className="flex justify-between">
      <span className="flex items-center gap-2">
        <DataSourceIcon source="tender" />
        Tender Portal
      </span>
      <span className="font-medium">247</span>
    </div>
    <div className="flex justify-between">
      <span className="flex items-center gap-2">
        <DataSourceIcon source="rti" />
        RTI Response
      </span>
      <span className="font-medium">156</span>
    </div>
  </div>
</div>
```

---

## Monitoring & Alerts

### GitHub Actions Alert on New Data
When new data is found, create an issue with:
- ✅ Data source
- ✅ Number of new/updated records
- ✅ Confidence level
- ✅ Required actions (review, ingest, verify)

### Data Quality Checks
- ✅ Duplicate detection across sources
- ✅ Amount validation (unusually high/low)
- ✅ Date validation (future dates, very old dates)
- ✅ Ward number validation
- ✅ Contractor name normalization

---

**Document Version**: 1.0  
**Last Updated**: January 7, 2025  
**Status**: ✅ Active - Phase 1 Complete

