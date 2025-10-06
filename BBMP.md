# Product Requirements Document: BBMP Work Tracker

## 1. Executive Summary

**Product Name:** BBMP Work Tracker  
**Version:** 1.0 (MVP)  
**Document Owner:** Product Team  
**Last Updated:** October 5, 2025  
**Status:** Draft for Review

### Vision Statement
BBMP Work Tracker is a civic technology platform that brings transparency and accountability to Bangalore's municipal spending by making BBMP work orders, contractor performance, and ward-level expenditure visible, searchable, and verifiable by every citizen.

### Problem in One Sentence
Bangalore residents have no visibility into how their tax money is spent by BBMP, which work orders are issued, whether work is actually completed, or if wards receive equitable funding.

### Solution in One Sentence
A public dashboard that aggregates BBMP work order data, verifies completion using satellite imagery and street view, and enables citizens to track spending, compare wards, and hold authorities accountable.

---

## 2. Problem Statement

### Current State
The Bruhat Bengaluru Mahanagara Palike (BBMP) issues thousands of work orders annually for roads, drains, parks, waste management, and infrastructure. However:

**Lack of Transparency:**
- Work order data exists but is scattered across departments
- No unified platform for citizens to search or track work
- Budget allocations and spending patterns are opaque
- Citizens can't easily see what work is planned or completed in their area

**Accountability Issues:**
- No public visibility into contractor performance
- Same contractors get repeat work despite poor quality
- No mechanism to verify if work was actually completed
- Ward-level spending disparities are hidden

**Citizen Frustration:**
- Residents complain about roads but don't know if work is sanctioned
- RWAs can't make data-backed arguments to authorities
- Journalists lack tools to investigate municipal spending patterns
- Urban researchers have limited access to granular civic data

### Impact
- **Wasted Public Money:** Unverified work orders, inflated costs, incomplete projects
- **Inequitable Development:** Some wards receive disproportionate funding
- **Citizen Disengagement:** Lack of information breeds apathy and distrust
- **Poor Quality:** No public pressure on underperforming contractors
- **Corruption Enabler:** Opacity allows for fraudulent billing and ghost projects

### Target Users
1. **Primary:** Bangalore residents (especially property taxpayers)
2. **Secondary:** Resident Welfare Associations (RWAs), civic activists, journalists
3. **Tertiary:** Urban researchers, NGOs, policy advocates

---

## 3. Goals and Objectives

### Primary Goal
Enable 50,000 Bangalore residents to access transparent, verified information about BBMP work orders and spending in their wards within 12 months, resulting in at least 100 documented cases of citizen action (RTIs, complaints, media coverage).

### Success Criteria
1. **Transparency:** 100% of OpenCity BBMP work orders (2013-2024) searchable and visualized
2. **Verification:** 30%+ of recent work orders verified using satellite/street view imagery
3. **Engagement:** 50,000 unique users, 10,000 monthly active users by Month 12
4. **Impact:** 100+ documented cases of citizens using data for advocacy, complaints, or RTIs
5. **Media Coverage:** Featured in at least 5 major news outlets as a civic tech success story
6. **Trust:** 70%+ of surveyed users rate data as "reliable" or "very reliable"

### Non-Goals (Out of Scope for MVP)
- Real-time work order updates (BBMP doesn't provide APIs)
- Filing complaints directly through the app
- Integration with BBMP's official systems
- Mobile app (web-first for MVP)
- Coverage of other municipal bodies (only BBMP for MVP)
- Predictive analytics or AI features

---

## 4. User Personas

### Primary Persona: "Concerned Citizen Ramesh"
- **Age:** 42, Property owner in Malleshwaram
- **Situation:** Pays property tax, frustrated by potholed roads near his home
- **Pain Points:** 
  - Complains to BBMP but gets no response
  - Doesn't know if work is sanctioned or budget allocated
  - Feels his tax money is wasted but can't prove it
- **Goals:** Understand if his ward gets fair share of funding, find evidence for complaints
- **Tech Savviness:** Medium, comfortable with web browsing

### Secondary Persona: "RWA President Priya"
- **Age:** 38, Active in resident welfare association
- **Situation:** Represents 500+ families, constantly negotiating with BBMP
- **Pain Points:**
  - Can't make data-backed arguments to authorities
  - Doesn't know which contractors are reliable
  - Struggles to compare her ward with neighbors
- **Goals:** Arm herself with facts for BBMP meetings, hold councilors accountable
- **Tech Savviness:** High, uses multiple civic apps

### Tertiary Persona: "Investigative Journalist Karthik"
- **Age:** 29, Works for local news outlet
- **Situation:** Investigates corruption and civic issues
- **Pain Points:**
  - Manual data collection is time-consuming
  - Hard to spot patterns across thousands of work orders
  - Needs verifiable evidence for stories
- **Goals:** Find newsworthy stories about spending patterns, contractor issues, ward disparities
- **Tech Savviness:** High, data-savvy

---

## 5. User Stories

### Epic 1: Ward-Level Transparency
- **US-101:** As a resident, I want to see all work orders in my ward so I know what work is planned/completed
- **US-102:** As a taxpayer, I want to see total spending in my ward so I can judge if it's fair
- **US-103:** As a citizen, I want to compare my ward's spending with neighboring wards so I can identify disparities
- **US-104:** As a resident, I want to filter work by category (roads, drains, parks) so I can focus on what matters to me
- **US-105:** As a user, I want to see ward boundaries on a map so I can confirm which ward I'm in

### Epic 2: Work Order Search & Discovery
- **US-201:** As a citizen, I want to search for work by street name so I can find relevant projects near me
- **US-202:** As a user, I want to see work order details (cost, contractor, date, description) so I understand the project
- **US-203:** As a researcher, I want to filter work by date range so I can analyze spending patterns over time
- **US-204:** As an activist, I want to download ward-level data as CSV so I can do my own analysis
- **US-205:** As a user, I want to sort work orders by cost so I can identify expensive projects

### Epic 3: Contractor Accountability
- **US-301:** As a citizen, I want to see all work done by a specific contractor so I can assess their track record
- **US-302:** As an RWA member, I want to see contractor ratings/history so I can identify problematic vendors
- **US-303:** As a user, I want to see how much money each contractor has received so I can spot patterns
- **US-304:** As a researcher, I want to identify contractors who get repeat work despite complaints

### Epic 4: Verification & Quality
- **US-401:** As a skeptical citizen, I want to see before/after photos of completed work so I can verify it happened
- **US-402:** As a user, I want to report if work shown as "completed" is actually incomplete/poor quality
- **US-403:** As a resident, I want to see verification status (verified/unverified/disputed) so I know what to trust
- **US-404:** As a researcher, I want to see which work orders lack verification so I can prioritize investigation

### Epic 5: Insights & Analytics
- **US-501:** As a citizen, I want to see ward rankings by spending so I can identify outliers
- **US-502:** As a journalist, I want to see spending trends over time so I can spot anomalies
- **US-503:** As a user, I want to see top spending categories in my ward so I understand priorities
- **US-504:** As an analyst, I want to calculate per-capita spending by ward so I can compare fairly

---

## 6. Functional Requirements

### 6.1 Data Ingestion & Storage

#### FR-101: BBMP Work Order Import
**Data Source:** OpenCity BBMP Work Orders (2013-2024)
**Format:** CSV files

**Required Fields:**
- Work Order Number (unique ID)
- Ward Number (1-198 old numbering, 1-243 new numbering if available)
- Work Description
- Work Category (Roads, Drains, Parks, etc.)
- Contractor Name
- Work Order Date
- Sanctioned Amount (â‚¹)
- Completion Status (if available)
- Payment Status (if available)

**Processing Steps:**
1. Download CSV from OpenCity quarterly
2. Standardize contractor names (fuzzy matching to merge duplicates)
3. Geocode locations where possible (extract street names, areas)
4. Map old ward numbers to new ward numbers (post-2022 reorganization)
5. Store in PostgreSQL with full-text search enabled

#### FR-102: Ward Boundary Data
**Data Source:** BBMP Ward GIS Shapefiles (OpenCity or BBMP website)

**Requirements:**
- Store ward boundaries as GeoJSON
- Support both old (198) and new (243) ward structures
- Enable map-based ward selection
- Calculate ward area for per-sq-km spending metrics

#### FR-103: Budget & Population Data
**Data Source:** BBMP Budget Documents (PDFs), Census Data

**Requirements:**
- Extract total ward-wise budget allocations (manual entry if needed)
- Census population per ward (for per-capita calculations)
- Update annually

### 6.2 Search & Discovery

#### FR-201: Ward-Based Search
**Inputs:**
- Ward number (dropdown or map selection)
- Optional: Date range filter
- Optional: Work category filter

**Output:**
- Paginated list of all work orders in ward
- Summary statistics: Total spending, number of work orders, top categories
- Interactive map showing work locations (where geocoded)

#### FR-202: Text Search
**Functionality:**
- Full-text search across work descriptions
- Search by street name, area, landmark
- Autocomplete suggestions
- Fuzzy matching for typos

**Example Queries:**
- "80 Feet Road"
- "Malleswaram"
- "drainage"
- "pothole filling"

#### FR-203: Contractor Search
**Functionality:**
- Search by contractor name
- View all work orders awarded to contractor
- Show total amount paid to contractor over time
- Display contractor performance metrics (if available)

### 6.3 Visualization & Analytics

#### FR-301: Ward Comparison Dashboard
**Components:**
1. **Ward Selector:** Choose up to 5 wards to compare
2. **Metrics Compared:**
   - Total spending
   - Number of work orders
   - Spending per capita
   - Spending per sq km
   - Top categories (pie chart)
3. **Visualization:** Side-by-side bar charts and tables

#### FR-302: Spending Over Time
**Visualization:** Line chart showing:
- Monthly/Quarterly spending trends
- Breakdown by category (stacked area chart)
- Compare multiple wards on same chart

#### FR-303: Heat Map
**Display:** 
- Choropleth map of Bangalore wards
- Color intensity = spending amount (or per-capita spending)
- Click ward to see details
- Legend with min/max/average values

#### FR-304: Top Lists
**Rankings:**
1. Top 10 wards by total spending
2. Top 10 contractors by total earnings
3. Top 10 most expensive single work orders
4. Bottom 10 wards by spending (identify neglected areas)

### 6.4 Work Order Detail Page

#### FR-401: Work Order Card
**Display:**
- Work Order Number
- Description
- Ward & Location (map if geocoded)
- Category
- Contractor Name (clickable â†’ contractor profile)
- Date & Status
- Sanctioned Amount
- Verification Status (badge: âœ“ Verified / âš  Unverified / âš  Disputed)

#### FR-402: Verification Evidence
**Components:**
1. **Before/After Imagery:**
   - Satellite images (if available)
   - Google Street View embeds (if location geocoded)
   - User-uploaded photos (future feature)
2. **Verification Timeline:**
   - Data source: BBMP work order date
   - Satellite check date
   - Last verification date
3. **Confidence Score:**
   - High: Multiple verification sources
   - Medium: Single source (satellite or street view)
   - Low: No verification, only work order data

#### FR-403: Related Work Orders
**Display:**
- Other work in same ward
- Other work by same contractor
- Similar work orders (same category + area)

### 6.5 Data Export & Sharing

#### FR-501: CSV Export
**Functionality:**
- Export filtered work order results
- Include all fields or selected subset
- Generate download link

#### FR-502: Shareable Links
**Features:**
- Unique URL for each ward view
- Deep links to specific work orders
- Social media sharing (auto-generate Twitter/WhatsApp text)

#### FR-503: Embed Widgets
**Future Feature:**
- Embeddable ward dashboard for news sites
- RWA websites can embed "My Ward" widget

---

## 7. Data Sources & Reliability Framework

### 7.1 Primary Data Sources

#### Source 1: OpenCity BBMP Work Orders
**URL:** https://data.opencity.in/dataset/bbmp-work-orders-2023-24 (and previous years)

**Data Quality:**
- âœ… **Strengths:** Officially sourced from BBMP, structured format (CSV), covers 2013-2024
- âš ï¸ **Weaknesses:** 
  - May have data entry errors (typos in contractor names, locations)
  - Completion status often missing
  - Location data inconsistent (some entries have addresses, others don't)
  - Updated periodically, not real-time

**Reliability Score:** 7/10 (Government source but imperfect data quality)

**Update Frequency:** Quarterly (OpenCity updates every 3-6 months)

#### Source 2: BBMP Ward Boundaries (GIS Data)
**URL:** OpenCity or Karnataka GIS Portal

**Data Quality:**
- âœ… **Strengths:** Accurate geographic boundaries, officially maintained
- âš ï¸ **Weaknesses:** Ward reorganization in 2022 created confusion (old 198 vs new 243 wards)

**Reliability Score:** 9/10

#### Source 3: Satellite Imagery (Sentinel-2)
**Provider:** European Space Agency via Google Earth Engine

**Data Quality:**
- âœ… **Strengths:** Objective, unbiased, 10m resolution, free, revisits every 5 days
- âš ï¸ **Weaknesses:** 
  - Cloud cover during monsoon affects quality
  - Cannot verify indoor work (drainage pipes, building interiors)
  - Requires expertise to interpret

**Reliability Score:** 8/10 for outdoor infrastructure

#### Source 4: Google Street View
**Provider:** Google Maps Street View API

**Data Quality:**
- âœ… **Strengths:** Ground-level view, good for road work verification, free tier available
- âš ï¸ **Weaknesses:**
  - Coverage gaps (not all Bangalore streets mapped)
  - Images may be outdated (6 months to 2 years old)
  - Limited API quota (daily limits)

**Reliability Score:** 7/10 (Good where available, but incomplete coverage)

### 7.2 Data Reliability Improvement Strategy

#### Strategy 1: Data Cleaning & Standardization

**Problem:** Inconsistent contractor names, typos, missing data

**Solutions:**

**A. Contractor Name Normalization:**
```
Raw Data Examples:
- "ABC CONSTRUCTIONS PVT LTD"
- "ABC Construction Pvt. Ltd."
- "ABC Constructions"
- "abc constructions pvt ltd"

Standardization Process:
1. Convert to lowercase
2. Remove punctuation and "pvt ltd", "private limited" suffixes
3. Apply fuzzy matching (Levenshtein distance < 3)
4. Manual review of top 100 contractors
5. Create master contractor table with canonical names

Result: "ABC Constructions" (standardized)
```

**B. Location Geocoding:**
```
Process:
1. Extract address/location from work description
2. Use Google Geocoding API (within free tier: 40K requests/month)
3. Validate: Check if geocoded point falls within ward boundary
4. Manual review for failed geocodes
5. Store lat/lng with confidence score

Fallback: If no specific location, use ward centroid
```

**C. Missing Data Handling:**
```
Fields with Missing Data:
- Completion status: ~40% missing
- Payment status: ~60% missing
- Exact location: ~30% missing

Approach:
- Mark as "Status Unknown" (don't assume completed)
- Prioritize these for verification
- Use statistical imputation only for aggregates, not individual records
```

#### Strategy 2: Multi-Source Verification

**Verification Levels:**

**Level 1: Unverified (Default)**
- Only work order data available
- Display: âš ï¸ "Not yet verified"
- User Action: Can flag for priority verification

**Level 2: Partially Verified**
- One verification source available (satellite OR street view)
- Display: â— "Partially verified"
- Show verification date and source

**Level 3: Verified**
- Multiple sources confirm work (satellite + street view + user report)
- Display: âœ“ "Verified"
- High confidence in data accuracy

**Level 4: Disputed**
- User reports work incomplete or poor quality despite BBMP record
- Display: âš ï¸ "Disputed - User reported issues"
- Flag for investigation

**Verification Workflow:**
```
For each work order marked "Completed":

Step 1: Check if location geocoded
  â”œâ”€ NO â†’ Mark as "Unverified - Location Unknown"
  â””â”€ YES â†’ Proceed to Step 2

Step 2: Fetch latest satellite imagery (post-completion date)
  â”œâ”€ Check for visible changes (new road surface, cleared drain, etc.)
  â”œâ”€ Use change detection algorithms (NDVI, pixel difference)
  â””â”€ Confidence: Low (30%), Medium (60%), High (90%)

Step 3: Check Google Street View availability
  â”œâ”€ If Street View date > completion date
  â”‚   â””â”€ Manual review: Does it show completed work?
  â””â”€ If no recent Street View â†’ Skip

Step 4: Aggregate confidence
  â”œâ”€ Satellite High + Street View Confirmed = "Verified"
  â”œâ”€ Satellite Medium = "Partially Verified"
  â””â”€ Satellite Low + No Street View = "Unverified"

Step 5: Periodic re-checks (every 6 months)
  â””â”€ Ensure work hasn't degraded
```

#### Strategy 3: Crowdsourced Validation

**Feature: User Reports (Phase 2)**

**Functionality:**
- Users can upload photos with GPS tags
- Report: "Work completed" / "Work incomplete" / "Poor quality"
- Requires sign-in to prevent spam
- Moderator review before publishing

**Reputation System:**
```
User Contributions:
- Upload verified photo: +10 points
- Report confirmed by moderator: +5 points
- Report rejected (spam): -20 points

User Levels:
- New User (0-50 points): Reports go to moderation queue
- Trusted User (50-200 points): Reports published with "User Verified" badge
- Expert User (200+ points): Can help moderate other reports

RWA Accounts: Pre-verified, reports auto-published
```

**Quality Control:**
- Photos must have EXIF GPS data
- Photo timestamp must be within 3 months of check
- Multiple reports on same work order â†’ flag for investigation
- Moderators (civic volunteers) review flagged content weekly

#### Strategy 4: Data Freshness Management

**Update Schedule:**

**Quarterly Updates:**
- Download latest BBMP work order data from OpenCity
- Run data cleaning pipeline
- Update database with new records
- Mark outdated records

**Monthly Verification Runs:**
- Check for new satellite imagery (Sentinel-2 updates every 5 days)
- Queue unverified work orders for satellite analysis
- Process 1,000 work orders per month (prioritize recent + high-value)

**Real-Time User Contributions:**
- User reports published within 24 hours (after moderation)
- Photos added to work order detail pages immediately

**Data Staleness Indicators:**
```
Display on UI:
- "Data last updated: Oct 1, 2025" (site-wide banner)
- "This work order: Last verified Aug 15, 2025" (work order page)
- "Satellite image: Sep 28, 2025" (verification section)
```

#### Strategy 5: Transparency About Limitations

**What We Do:**

**Honest Disclosure:**
```
On every page, display:
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ â„¹ï¸ Data Reliability Notice          â”‚
â”‚                                     â”‚
â”‚ Our data comes from:                â”‚
â”‚ â€¢ BBMP work orders (via OpenCity)  â”‚
â”‚ â€¢ Satellite imagery                 â”‚
â”‚ â€¢ Google Street View                â”‚
â”‚ â€¢ User reports                      â”‚
â”‚                                     â”‚
â”‚ Limitations:                        â”‚
â”‚ â€¢ Work order data updated quarterly â”‚
â”‚ â€¢ Not all work can be satellite-    â”‚
â”‚   verified (e.g., underground)      â”‚
â”‚ â€¢ Street View may be outdated       â”‚
â”‚                                     â”‚
â”‚ If you see incorrect data,          â”‚
â”‚ please report it.                   â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

**Per-Record Confidence Scores:**
```
Work Order Detail Page:

Data Confidence: â— Medium

What this means:
âœ“ Work order data: From official BBMP records
âœ“ Location: Geocoded (95% confidence)
â— Verification: Single source (satellite only)
âœ— User validation: No user reports yet

Want to improve this? Upload a photo
```

**Methodology Documentation:**
- Dedicated "How It Works" page
- Explain data sources, cleaning process, verification methodology
- Open about limitations and error rates
- Link to data sources for verification

#### Strategy 6: Data Quality Metrics Dashboard

**Public Metrics (Transparency):**

```
Data Quality Dashboard:

Overall Statistics:
â”œâ”€ Total work orders: 47,382
â”œâ”€ Geocoded: 31,456 (66%)
â”œâ”€ Verified: 14,230 (30%)
â”œâ”€ Partially verified: 8,945 (19%)
â”œâ”€ Unverified: 24,207 (51%)
â””â”€ Disputed: 147 (0.3%)

Verification by Category:
â”œâ”€ Roads: 38% verified (easier to satellite-detect)
â”œâ”€ Drains: 12% verified (mostly underground)
â”œâ”€ Parks: 45% verified (clear visual changes)
â””â”€ Building repairs: 8% verified (hard to verify externally)

User Contributions:
â”œâ”€ Photos uploaded: 1,234
â”œâ”€ Active contributors: 89
â””â”€ Reports validated: 1,012 (82% accuracy)

Last Updated: Oct 5, 2025
Next Update: Jan 5, 2026
```

**Internal Quality Metrics (Track privately):**
- Geocoding accuracy (spot-check 100 random records monthly)
- False positive rate for verified work (manual review of 50 random)
- User report accuracy (moderator feedback loop)
- Data staleness (avg days since last verification)

#### Strategy 7: Expert Partnerships

**Collaborate with:**

**Civic Organizations:**
- Janaagraha (urban governance experts)
- Bangalore Political Action Committee (civic activists)
- Ask them to review data quality quarterly
- Incorporate their domain expertise

**Academic Institutions:**
- IISc Urban Planning dept
- IIIT Bangalore (remote sensing experts)
- Offer dataset for research
- Get peer review of methodology

**Media Organizations:**
- The Hindu, Deccan Herald
- Fact-check investigations using our data
- Cross-verify high-profile work orders

**Validation Process:**
```
High-Value Work Orders (>â‚¹50 lakhs):
1. Auto-flag for expert review
2. Reach out to RWA in that area
3. Request journalist to physically verify if investigating
4. Update record with expert validation status
```

### 7.3 Data Dispute Resolution

**When User Disputes Data:**

**Process:**
1. User submits dispute with evidence (photos, description)
2. Moderator reviews within 48 hours
3. If valid â†’ Mark work order as "Disputed"
4. Notify original data contributor (if user-submitted)
5. Attempt resolution:
   - Request additional verification
   - Check for BBMP updates
   - Physical inspection by volunteer (for major disputes)
6. Update record with resolution status

**Escalation:**
- Unresolved disputes after 30 days â†’ Flag for investigation
- Contact local RWA or councilor for clarification
- File RTI if work order shows completion but multiple users dispute
- Publish RTI response when received

### 7.4 Long-Term Data Reliability Roadmap

**Month 1-6 (MVP):**
- âœ… Ingest BBMP work orders
- âœ… Basic data cleaning
- âœ… Satellite verification for 10% of records
- âœ… Transparency disclaimers

**Month 7-12:**
- âœ… User reporting feature
- âœ… Increase verification to 30% of records
- âœ… Contractor standardization complete
- âœ… Street View integration

**Year 2:**
- âœ… Partner with civic organizations for validation
- âœ… 50%+ verification rate
- âœ… AI-assisted satellite change detection
- âœ… Crowdsourced photo database

**Year 3:**
- âœ… Real-time BBMP data feed (if API becomes available)
- âœ… Verified work order marketplace (NGOs can sponsor verification)
- âœ… Predictive quality scoring (ML model based on contractor history)

---

## 8. Technical Architecture

### 8.1 Technology Stack

**Frontend:**
- Framework: React.js with Next.js (server-side rendering for SEO)
- Maps: Mapbox GL JS (better styling than Google Maps for data viz)
- Charts: D3.js + Recharts
- UI Library: Material-UI or Tailwind CSS
- State Management: Redux Toolkit

**Backend:**
- Runtime: Node.js 18 LTS
- Framework: Express.js
- Database: PostgreSQL 15 with PostGIS (geospatial extension)
- Search: PostgreSQL full-text search (simple for MVP) or Elasticsearch (future)
- Caching: Redis (for expensive queries like heatmaps)
- Task Queue: Bull (for satellite image processing)

**Data Processing:**
- Python 3.11 (for satellite analysis)
- Libraries: 
  - `geopandas` (GIS operations)
  - `rasterio` (satellite image processing)
  - `scikit-image` (change detection)
  - `fuzzywuzzy` (contractor name matching)

**Infrastructure:**
- Hosting: AWS (Mumbai region) or Vercel (frontend) + Railway (backend)
- Database: RDS PostgreSQL (if AWS) or Neon (serverless Postgres)
- Storage: S3 (for satellite images, user uploads)
- CDN: CloudFront (for map tiles, images)
- Monitoring: Sentry (errors) + Plausible Analytics (privacy-focused)

**Third-Party APIs:**
- Google Earth Engine (satellite imagery) - FREE
- Google Maps Geocoding API - FREE tier: 40K/month
- Google Street View Static API - FREE tier: 28K/month
- None for core functionality exceed free limits

### 8.2 Data Models

#### WorkOrder
```javascript
{
  work_order_id: UUID,
  work_order_number: String, // From BBMP
  ward_number_old: Integer, // 1-198
  ward_number_new: Integer, // 1-243 (nullable if not mapped yet)
  description: Text,
  category: Enum['Roads', 'Drains', 'Parks', 'SWM', 'Buildings', 'Other'],
  contractor_id: UUID (FK â†’ Contractor),
  work_order_date: Date,
  completion_date: Date (nullable),
  sanctioned_amount: Decimal,
  payment_status: Enum['Paid', 'Pending', 'Partial', 'Unknown'],
  location: {
    address: String (nullable),
    lat: Float (nullable),
    lng: Float (nullable),
    geocode_confidence: Float (0-1)
  },
  verification_status: Enum['Unverified', 'Partially_Verified', 'Verified', 'Disputed'],
  verification_details: JSONB {
    satellite_check: {
      checked_date: Date,
      confidence: Float,
      image_url: String
    },
    street_view_check: {
      checked_date: Date,
      image_url: String
    },
    user_reports: [{
      user_id: UUID,
      report_type: Enum['Complete', 'Incomplete', 'Poor_Quality'],
      timestamp: Timestamp,
      photo_url: String
    }]
  },
  created_at: Timestamp,
  updated_at: Timestamp
}
```

#### Contractor
```javascript
{
  contractor_id: UUID,
  canonical_name: String, // Standardized name
  name_variants: Array[String], // All variations found in data
  total_work_orders: Integer,
  total_amount_received: Decimal,
  verified_quality_score: Float (nullable), // Based on verified completions
  first_work_date: Date,
  last_work_date: Date,
  top_categories: Array[String], // ["Roads", "Drains"]
  created_at: Timestamp
}
```

#### Ward
```javascript
{
  ward_id: UUID,
  ward_number_old: Integer,
  ward_number_new: Integer (nullable),
  ward_name: String,
  boundary: GeoJSON Polygon,
  area_sq_km: Float,
  population: Integer (from census),
  total_spending_all_time: Decimal (computed),
  spending_per_capita: Decimal (computed),
  spending_per_sq_km: Decimal (computed),
  top_categories: Array[{category: String, amount: Decimal}],
  created_at: Timestamp
}
```

#### UserReport
```javascript
{
  report_id: UUID,
  work_order_id: UUID (FK),
  user_id: UUID (FK),
  report_type: Enum['Complete', 'Incomplete', 'Poor_Quality', 'Photo_Upload'],
  description: Text,
  photo_url: String (nullable),
  photo_metadata: {
    gps_lat: Float,
    gps_lng: Float,
    timestamp: Timestamp
  },
  status: Enum['Pending', 'Approved', 'Rejected'],
  moderator_notes: Text (nullable),
  created_at: Timestamp,
  moderated_at: Timestamp (nullable)
}
```

### 8.3 Key APIs

**GET /api/wards**
- List all wards with summary stats
- Query params: `?sort_by=spending&order=desc`

**GET /api/wards/{ward_id}/work-orders**
- Get all work in ward
- Pagination, filters (date, category, amount)

**GET /api/work-orders/{work_order_id}**
- Full work order details
- Include verification data, related work

**GET /api/search**
- Full-text search across work orders
- Query param: `?q=80+feet+road+koramangala`

**GET /api/contractors/{contractor_id}**
- Contractor profile
- All work orders, total earnings, quality metrics

**GET /api/analytics/ward-comparison**
- Compare multiple wards
- Query: `?wards=87,88,89`

**GET /api/analytics/heatmap**
- Ward spending data for choropleth map
- Returns: `{ward_id, spending, per_capita, color_code}`

**POST /api/reports** (Authenticated)
- Submit user report/photo
- Request body: `{work_order_id, report_type, description, photo}`

---

## 9. User Experience & Flows

### 9.1 Homepage

**Hero Section:**
```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚  BBMP WORK TRACKER                           â”‚
â”‚  Bangalore's Municipal Spending, Transparent â”‚
â”‚                                              â”‚
â”‚  [Search by Ward] [Search by Location] [Map]â”‚
â”‚                                              â”‚
â”‚  ðŸ“Š 47,382 Work Orders Tracked              â”‚
â”‚  ðŸ’° â‚¹4,327 Crores Total Spending            â”‚
â”‚  âœ“  30% Verified                             â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

**Quick Stats:**
- Top spending wards (top 5)
- Recent high-value work orders
- Latest verifications

**Explainer Section:**
- "What is this?" â†’ Mission statement
- "How it works" â†’ Data sources + methodology
- "Get involved" â†’ Report work, spread awareness

### 9.2 Ward Dashboard

**URL:** `/ward/87` (Koramangala)

```
Ward 87 - Koramangala

Overview (2023-24):
â”œâ”€ Total Spending: â‚¹23.4 crores
â”œâ”€ Work Orders: 234
â”œâ”€ Per Capita: â‚¹1,847
â”œâ”€ Rank: #12 / 198 wards

Top Categories:
â”œâ”€ Roads: â‚¹18.2 Cr (78%)
â”œâ”€ Drains: â‚¹3.1 Cr (13%)
â””â”€ Parks: â‚¹2.1 Cr (9%)

[Compare with nearby wards] [Download data CSV]

Recent Work Orders:
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ 1. Road Resurfacing - 80 Feet Road      â”‚
â”‚    â‚¹12.4 lakhs | ABC Constructions      â”‚
â”‚    Status: âœ“ Verified (Satellite)       â”‚
â”‚    [View Details]                        â”‚
â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
â”‚ 2. Storm Water Drain Cleaning           â”‚
â”‚    â‚¹6.8 lakhs | XYZ Services            â”‚
â”‚    Status: âš  Unverified                 â”‚
â”‚    [View Details]                        â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜

[View all 234 work orders in this ward]

Ward Map:
[Interactive map showing ward boundary + work locations]
```

### 9.3 Work Order Detail Page

**URL:** `/work-order/WO2023-87-0142`

```
Work Order: WO2023-87-0142

Basic Details:
â”œâ”€ Description: Asphalting of 80 Feet Road from Junction A to B
â”œâ”€ Ward: 87 - Koramangala
â”œâ”€ Category: Roads
â”œâ”€ Contractor: ABC Constructions â†’ [View all work by contractor]
â”œâ”€ Work Order Date: Mar 15, 2023
â”œâ”€ Completion Date: Jun 22, 2023
â”œâ”€ Amount: â‚¹12.4 lakhs

Verification: âœ“ Verified
â”œâ”€ Satellite Check: âœ“ Completed (Jul 10, 2023)
â”‚   Confidence: High (92%)
â”‚   [View satellite images]
â”œâ”€ Street View: âœ“ Available
â”‚   [View Street View]
â””â”€ User Reports: 2 reports (both confirmed complete)

Location:
[Embedded map showing exact location]

Before/After Evidence:
[Side-by-side satellite images]
Date: Before Mar 2023 | After Jul 2023

User Reports:
â”œâ”€ Ramesh K. (Jul 5, 2023): "Work completed, good quality"
â”‚   [Photo: Freshly asphalted road]
â””â”€ RWA Koramangala (Jul 8, 2023): "Confirmed complete"

Related Work:
- Other road work in Ward 87
- Other work by ABC Constructions
- Similar projects in nearby wards

[âš  Report an issue with this data]
[ðŸ“¥ Download work order data]
[ðŸ”— Share this work order]
```

### 9.4 Contractor Profile

**URL:** `/contractor/abc-constructions`

```
ABC Constructions Pvt Ltd

Overview:
â”œâ”€ Total Work Orders: 87 (2013-2024)
â”œâ”€ Total Amount: â‚¹18.7 crores
â”œâ”€ Active Since: 2015
â”œâ”€ Top Category: Roads (72%)
â”œâ”€ Quality Score: 78/100 âœ“ (based on verified work)

Work Distribution:
[Bar chart showing work orders by year]

Top Wards:
â”œâ”€ Ward 87 - Koramangala: 12 projects, â‚¹3.2 Cr
â”œâ”€ Ward 154 - Indiranagar: 9 projects, â‚¹2.8 Cr
â””â”€ Ward 176 - Jayanagar: 7 projects, â‚¹1.9 Cr

Recent Work:
[List of last 10 work orders with verification status]

Verification Rate: 42% (36/87 verified)

User Feedback:
â”œâ”€ Positive: 28 reports
â”œâ”€ Negative: 4 reports
â””â”€ Most common: "Good quality but slow completion"

[View all work by this contractor]
[Download contractor data]
```

### 9.5 Search Results

**URL:** `/search?q=road+resurfacing+koramangala`

```
Search Results for "road resurfacing koramangala"

Filters:
[Ward: All â–¼] [Category: Roads â–¼] [Year: 2023-24 â–¼] [Amount: Any â–¼]

Found 23 work orders | Showing 1-10

1. Road Resurfacing - 80 Feet Road (Ward 87)
   â‚¹12.4 lakhs | ABC Constructions | âœ“ Verified
   Jun 2023 | [View Details]

2. Resurfacing of 5th Main Road (Ward 87)
   â‚¹8.9 lakhs | PQR Infra | âš  Unverified
   Apr 2023 | [View Details]

3. ...

[Load more results]

Export: [ðŸ“¥ Download as CSV]
```

---

## 10. Success Metrics & KPIs

### 10.1 Usage Metrics

**Acquisition:**
- Unique visitors: Target 50,000 by Month 12
- Registered users: Target 5,000 (for reporting features)
- Geographic spread: Coverage across all 198 wards

**Engagement:**
- Monthly Active Users (MAU): Target 10,000
- Avg session duration: Target 3-5 minutes (deep engagement)
- Pages per session: Target 4-6
- Return visitor rate: Target 40%

**Feature Usage:**
- Ward searches: Most used feature
- Work order detail views: Target 20K/month
- Contractor profile views: Target 5K/month
- CSV downloads: Target 500/month (power users)

### 10.2 Impact Metrics

**Transparency:**
- Total work orders made searchable: 47,382 (100% of available data)
- Verification rate: Target 30% by Month 6, 50% by Month 12
- Media mentions: Target 10 articles/year citing our data

**Civic Engagement:**
- RTI applications filed using our data: Track via user survey
- Complaints filed to BBMP citing our data: Track via user survey
- RWA/activist groups using platform: Target 50 organizations

**Accountability:**
- Work orders flagged as disputed: Track count
- Issues resolved after public exposure: Track via follow-up

**Trust:**
- User-reported data accuracy: Target 70%+ "reliable/very reliable"
- Expert validation: Get endorsements from 3+ civic organizations

### 10.3 Data Quality Metrics

**Completeness:**
- Geocoding rate: Target 70% of work orders
- Verification rate: 30% (15K work orders) by Month 6
- Contractor standardization: 100% of top 100 contractors

**Accuracy:**
- False positive rate for verifications: <5% (via spot checks)
- User report accuracy: >80% (moderator validation)
- Geocoding accuracy: >90% (manual spot checks)

**Freshness:**
- Data update lag: <90 days (quarterly updates)
- Verification lag: <180 days (for recent work orders)

---

## 11. Go-to-Market Strategy

### 11.1 Launch Phases

#### Phase 0: Soft Launch (Month 1-2)
**Audience:** 100 beta users (RWAs, activists, journalists)
**Goals:**
- Test usability
- Validate data quality
- Gather feedback
- Identify bugs

**Activities:**
- Personal outreach to civic organizations
- Private beta access codes
- Weekly feedback sessions

#### Phase 1: Public Launch (Month 3)
**Audience:** Bangalore residents, media

**Launch Activities:**
1. **Press Release:**
   - Target: The Hindu, Deccan Herald, Bangalore Mirror
   - Angle: "First-ever public BBMP spending tracker"
   - Embargo lift on launch day

2. **Social Media:**
   - Twitter thread with shocking stats ("Did you know Ward X spent 5x more than Ward Y?")
   - LinkedIn post for professional audience
   - WhatsApp forwards with key findings

3. **Community Outreach:**
   - Email 500+ RWAs with ward-specific data
   - Present at civic organization meetings
   - Offer workshops for activists

4. **Influencer Partnerships:**
   - Bangalore-focused Twitter accounts
   - Urban planning/civic tech influencers
   - Local YouTubers

#### Phase 2: Growth (Month 4-12)
**Strategies:**
- Weekly blog posts analyzing spending patterns
- Monthly "Exposed" series highlighting anomalies
- Partner with news outlets for investigations
- SEO optimization for ward-specific searches
- Word-of-mouth via solved cases

### 11.2 Marketing Channels

**Organic (Primary):**
1. **SEO:**
   - Target keywords: "BBMP work orders Ward X", "Bangalore road work status"
   - Long-tail: "Why is road not repaired in Koramangala"
   - Content: Ward pages, work order details (thousands of indexable pages)

2. **Social Media:**
   - Twitter: Daily stats, findings, user stories
   - LinkedIn: Professional/policy-oriented content
   - WhatsApp: Ward-level groups

3. **Community:**
   - RWA email lists
   - Citizen group forums
   - Reddit r/bangalore

4. **Media Coverage:**
   - Pitch investigative stories to journalists
   - Provide data for existing investigations
   - Op-eds about civic transparency

**Partnerships:**
- Janaagraha (civic organization)
- Citizen Matters (hyperlocal news)
- BPAC (activist network)
- Urban planning colleges

### 11.3 Messaging

**Primary Message:**
"Your tax money at work - now you can see it"

**Key Messages by Audience:**

**For Residents:**
- "Find out if your ward is getting its fair share"
- "See where your property tax is going"
- "Track work in your neighborhood"

**For Activists:**
- "Data-backed advocacy made easy"
- "Hold BBMP accountable with facts"
- "Find the story in the spending"

**For Journalists:**
- "Investigative goldmine: 10 years of BBMP data"
- "Spot patterns, anomalies, and stories"
- "Verified data you can trust"

---

## 12. Development Roadmap

### 12.1 MVP Timeline (12 Weeks)

#### Weeks 1-2: Data Pipeline
- Download OpenCity BBMP work orders
- Build data cleaning scripts
- Contractor name standardization
- Set up PostgreSQL database
- Initial data import

#### Weeks 3-4: Backend Foundation
- API development (search, ward, work order, contractor endpoints)
- Geocoding pipeline (Google API integration)
- Ward boundary data import

#### Weeks 5-6: Core Frontend
- Homepage with search
- Ward dashboard
- Work order detail page
- Contractor profile page

#### Weeks 7-8: Verification System
- Satellite imagery integration (Google Earth Engine)
- Street View API integration
- Verification status display
- Before/after image comparison

#### Weeks 9-10: Analytics & Visualization
- Ward comparison tool
- Spending charts (time series, pie, bar)
- Heatmap (choropleth)
- Export functionality (CSV)

#### Weeks 11: Testing & Polish
- User testing with beta group
- Bug fixes
- Performance optimization
- SEO setup

#### Week 12: Launch Prep
- Content creation (About, How It Works, FAQ)
- Press kit
- Beta launch to 100 users
- Monitoring setup

### 12.2 Post-MVP Roadmap (12 Months)

#### Months 4-6: Verification Scale-Up
- Batch process satellite verification for 10K work orders
- Implement AI-assisted change detection
- Add user reporting feature
- Build moderation dashboard

#### Months 7-9: Advanced Features
- Predictive quality scoring (ML based on contractor history)
- Email alerts for ward updates
- Embeddable widgets for RWA websites
- Mobile-responsive improvements

#### Months 10-12: Ecosystem Building
- API for third-party developers
- Data partnerships with research institutions
- Integrate user-uploaded work quality data
- Expand to BWSSB (water board) data

---

## 13. Risks & Mitigation

### 13.1 Data Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| **OpenCity stops updating data** | High | Low | Archive data periodically; develop direct BBMP scraper |
| **BBMP changes data format** | Medium | Medium | Flexible ETL pipeline; maintain format conversion scripts |
| **Data contains personal information** | High | Low | Review for PII before publishing; redact if found |
| **Geocoding quota exceeded** | Medium | Low | Cache geocoded locations; batch process monthly |

### 13.2 Legal & Compliance Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| **BBMP legal challenge** | High | Very Low | Only use public data; consult lawyer pre-launch |
| **Defamation claim by contractor** | Medium | Low | Only publish facts from official records; allow corrections |
| **Copyright claim on data** | Low | Very Low | Government data is public domain in India |

### 13.3 Technical Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| **Server costs exceed budget** | Medium | Medium | Start with serverless; optimize queries; add caching |
| **Satellite API rate limits** | Low | Medium | Batch processing; prioritize high-value work |
| **Site goes down during viral moment** | High | Low | CDN for static assets; database read replicas; load testing |

### 13.4 Product Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| **Low user adoption** | High | Medium | Focus on SEO; partner with RWAs; create viral content |
| **Users don't trust data** | High | Medium | Transparency about sources; expert validation; user verification |
| **Feature creep** | Medium | Medium | Strict MVP scope; prioritize ruthlessly |
| **Burnout (if solo founder)** | High | Medium | Build community of contributors; automate where possible |

---

## 14. Budget & Resources

### 14.1 Development Costs (MVP)

**If Self-Built (Solo/Small Team):**
- Infrastructure: â‚¹5,000/month Ã— 3 months = â‚¹15,000
- Domain + SSL: â‚¹2,000/year
- Third-party APIs: â‚¹0 (within free tiers)
- **Total MVP: â‚¹17,000** (~$200)

**If Hiring Developer:**
- Freelance developer (3 months part-time): â‚¹1,50,000
- Designer (UI/UX): â‚¹30,000
- Infrastructure: â‚¹15,000
- **Total MVP: â‚¹1,95,000** (~$2,300)

### 14.2 Operating Costs (Annual)

**Year 1 (after launch):**
- Infrastructure (hosting, DB): â‚¹60,000/year
- Domain renewal: â‚¹2,000
- APIs (if exceed free tier): â‚¹20,000
- Moderation (volunteer stipends): â‚¹30,000
- Contingency: â‚¹20,000
- **Total Year 1: â‚¹1,32,000** (~$1,600/year)

**Sustainability:**
- Grants from civic tech foundations
- Sponsorships from civic organizations
- Donations from users (voluntary)
- Research partnerships (universities pay for data access)

---

## 15. Open Questions

### 15.1 Product Questions
1. Should we include work orders before 2013 if we find the data?
   - **Recommendation:** Yes, but mark as "historical data" with lower verification priority

2. How to handle work orders with â‚¹0 or very low amounts?
   - **Recommendation:** Flag as "data quality issue"; may be data entry errors

3. Should we show contractor contact information?
   - **Recommendation:** No for MVP; only publicly available info (name, work history)

### 15.2 Data Questions
1. How to verify underground work (drains, sewage)?
   - **Recommendation:** User reports only; clearly mark as "Not satellite-verifiable"

2. What if satellite images are too cloudy?
   - **Recommendation:** Wait for next clear image (5-day revisit); don't force verification

3. How to handle ward reorganization (198 â†’ 243 wards)?
   - **Recommendation:** Map old to new where possible; show both numbers; let users search by either

### 15.3 Community Questions
1. How to incentivize user contributions without payment?
   - **Recommendation:** Leaderboard, badges, public recognition; "Civic Hero" status

2. What if users upload fake photos?
   - **Recommendation:** Require GPS EXIF data; moderator review; ban repeat offenders

3. How to handle politically sensitive findings?
   - **Recommendation:** Present facts neutrally; let data speak; no editorial commentary

---

## 16. Success Definition

**By Month 12, we will consider this project successful if:**

1. âœ… **50,000+ people** have used the platform
2. âœ… **10+ news investigations** have cited our data
3. âœ… **5+ civic organizations** actively use it for advocacy
4. âœ… **100+ documented cases** of citizens taking action (RTIs, complaints, campaigns)
5. âœ… **30%+ verification rate** for recent work orders
6. âœ… **At least 1 BBMP policy change** influenced by transparency pressure
7. âœ… **Self-sustaining** via grants/donations (â‚¹1.5L/year operating cost covered)

**Stretch Goals:**
- BBMP officially recognizes platform and starts providing data directly
- Expansion to other Karnataka cities (Mysuru, Mangaluru)
- Replication in other metros (Chennai, Pune, Hyderabad)

---

**Document Version:** 1.0  
**Last Updated:** October 5, 2025  
**Next Review:** After Beta Launch (Month 3)  
**Approval Required From:** Founder, Technical Lead, Civic Advisor