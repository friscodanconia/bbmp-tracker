# Testing Agent Requirements - Location Search Quality Assurance

**Date Created:** October 8, 2025  
**Status:** Requirements Defined - Not Yet Implemented  
**Priority:** High (Prevents broken search experiences)

---

## Problem Statement

After implementing the ward alias system, we need an automated way to:
1. Verify that common searches work correctly
2. Identify which search patterns fail
3. Categorize failures by root cause
4. Suggest fixes (missing aliases, API issues, etc.)
5. Prevent regressions when adding new features

Currently, we discover broken searches reactively (users complain). We need **proactive testing**.

---

## Core Requirements

### 1. Test Scope - What to Test

**Priority Tier 1: High-Traffic Queries (Must Work)**
- All ward names (243 wards)
- All existing aliases (~179 currently in database)
- Top 50 most common Bangalore areas:
  - Koramangala, Indiranagar, HSR Layout, Jayanagar, etc.
  - Whitefield, Electronic City, Marathahalli, etc.
  - Major landmarks: Mantri Mall, MG Road, Brigade Road, etc.

**Priority Tier 2: Common Patterns (Should Work)**
- Major PIN codes (560001-560110)
- Popular apartment complexes:
  - Prestige properties
  - Brigade properties
  - Sobha properties
  - Purva properties
- Sub-areas and blocks:
  - "4th Block Koramangala"
  - "HSR Sector 3"
  - "JP Nagar 5th Phase"

**Priority Tier 3: Edge Cases (Nice to Work)**
- Common typos and misspellings
- Regional language variations
- Alternative address formats

**Negative Tests (Should Fail Gracefully)**
- Locations outside Bangalore
- Invalid PIN codes
- Nonsense queries
- Very generic terms ("road", "layout")

### 2. Success Criteria - What Counts as "Passing"

A query is considered **PASSING** if:
- Returns a valid ward (ward_uid, ward_number, ward_name)
- Ward has work orders (count > 0)
- Response time < 2 seconds
- No errors or crashes

A query is considered **ACCEPTABLE** if:
- Returns a ward (even if no work orders)
- Shows appropriate "no results" message

A query is considered **FAILING** if:
- Returns 404 "location not found" (should be mapped)
- Returns 500 server error
- Times out (>5 seconds)
- Returns wrong ward (if we can verify correctness)

### 3. Failure Categorization

When a query fails, categorize by:

**Category A: Missing Alias**
- Geocoding works (Google returns lat/lng)
- Ward mapping fails (no matching ward/alias)
- Fix: Add alias to database

**Category B: Geocoding Failure**
- Google Places API fails to geocode
- Returns generic "Bangalore" without specifics
- Fix: Possibly nothing (area too obscure)

**Category C: API/Infrastructure Error**
- 500 errors
- Timeouts
- Database connection issues
- Fix: Debug backend code

**Category D: Expected Failure (Outside Scope)**
- Location outside Bangalore
- Invalid query
- Fix: None needed (working as intended)

### 4. Agent Output & Reporting

The testing agent should produce:

**Summary Report:**
```
=== Location Search Quality Report ===
Date: 2025-10-08
Total Queries Tested: 500

✅ PASSING: 425 (85%)
⚠️  ACCEPTABLE: 50 (10%)
❌ FAILING: 25 (5%)

By Category:
- Ward Names: 243/243 (100%) ✅
- Aliases: 165/179 (92%) ⚠️
- PIN Codes: 42/60 (70%) ❌
- Apartments: 30/50 (60%) ❌
- Landmarks: 15/25 (60%) ❌
```

**Detailed Failure Log:**
```
FAILING QUERIES (25):

Category A: Missing Alias (18 queries)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. "Whitefield"
   - Google geocodes to: 12.9698, 77.7500
   - Address parts: ["whitefield", "bengaluru", "karnataka"]
   - Ward mapping: FAILED (no match)
   - Suggested fix: INSERT INTO ward_aliases (ward_uid, alias, alias_type) 
                    VALUES ('<ward-61-uid>', 'Whitefield', 'locality')

2. "Electronic City Phase 1"
   - Google geocodes to: 12.8456, 77.6603
   - Address parts: ["electronic city phase 1", "bengaluru"]
   - Ward mapping: FAILED (no match)
   - Suggested fix: Add alias "Electronic City Phase 1" to appropriate ward

...

Category B: Geocoding Failure (5 queries)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. "That new mall near the airport"
   - Google geocodes: FAILED (too vague)
   - Fix: None (user needs to be more specific)

...

Category C: API Error (2 queries)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. "Koramangala 4th Block"
   - Google geocodes: SUCCESS
   - Ward mapping: 500 Internal Server Error
   - Fix: Debug ward mapping logic
```

**Actionable SQL Script (Auto-generated):**
```sql
-- Auto-generated fixes for missing aliases
-- Run this to fix 18 failing queries

INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES
  ('37fea678-65d3-4b12-ab67-b895740161b2', 'Whitefield', 'locality', 'en'),
  ('37fea678-65d3-4b12-ab67-b895740161b2', 'ITPL', 'landmark', 'en'),
  -- ... etc
ON CONFLICT DO NOTHING;
```

### 5. How the Agent Should Run

**Option 1: On-Demand Script (MVP)**
```bash
npm run test-search-quality
# Or
python3 scripts/test_search_quality.py
```

**Option 2: Automated CI/CD (Future)**
- GitHub Action runs weekly
- Posts results as GitHub Issue
- Fails CI if success rate drops below 80%

**Option 3: Real-Time Monitoring (Future)**
- Log all user searches
- Flag failures in real-time
- Weekly digest of new failures

**Option 4: Pre-Deployment Gate (Future)**
- Run before every deployment
- Must pass threshold to deploy
- Prevents regressions

---

## Technical Implementation Plan

### Test Data Sources

1. **Database-Driven Tests**
   - Query all ward names from `wards` table
   - Query all aliases from `ward_aliases` table
   - Auto-generate test cases

2. **Curated Test Suite**
   - Manually curated list of important searches
   - Stored in JSON/CSV file
   - Includes expected ward mappings for validation

3. **Historical User Queries (Future)**
   - Parse actual user search logs
   - Test queries that real users tried
   - Prioritize by frequency

### Test Execution Flow

```
For each test query:
  1. Call Google Places API to geocode
     - Record: lat/lng, formatted address
  
  2. Call our ward mapping logic
     - Record: matched ward (if any)
     - Record: which alias matched (if any)
  
  3. Call /api/location-to-ward endpoint
     - Record: HTTP status, response time
     - Record: work orders count
  
  4. Categorize result:
     - PASS: Returns valid ward with data
     - ACCEPTABLE: Returns ward, no data
     - FAIL: 404, 500, timeout, or wrong ward
  
  5. For failures, diagnose:
     - Did geocoding work?
     - Did ward mapping work?
     - What address parts were tried?
     - Which part should have matched but didn't?
     - Generate fix suggestion
```

### Test Configuration File

**File:** `test-queries.json`
```json
{
  "version": "1.0",
  "testSuites": [
    {
      "name": "Ward Names (Critical)",
      "source": "database",
      "query": "SELECT ward_name_official FROM wards",
      "priority": "P0",
      "expectedSuccessRate": 100
    },
    {
      "name": "Database Aliases",
      "source": "database", 
      "query": "SELECT DISTINCT alias FROM ward_aliases",
      "priority": "P0",
      "expectedSuccessRate": 95
    },
    {
      "name": "Popular Areas",
      "source": "file",
      "file": "test-data/popular-areas.csv",
      "priority": "P1",
      "expectedSuccessRate": 85
    },
    {
      "name": "PIN Codes",
      "source": "file",
      "file": "test-data/pin-codes.csv", 
      "priority": "P1",
      "expectedSuccessRate": 70
    },
    {
      "name": "Apartments",
      "source": "file",
      "file": "test-data/apartments.csv",
      "priority": "P2", 
      "expectedSuccessRate": 60
    },
    {
      "name": "Edge Cases",
      "source": "file",
      "file": "test-data/edge-cases.csv",
      "priority": "P3",
      "expectedSuccessRate": 40
    }
  ]
}
```

---

## Open Questions for Tomorrow

1. **Test scope - What queries should the agent test?**
   - Suggested: All aliases + top 100 common patterns + curated test suite

2. **What should the agent report on failures?**
   - Suggested: Full diagnostic with address parsing trace + auto-generated SQL fixes

3. **How should the agent run?**
   - Start with: On-demand script
   - Future: Add CI/CD automation

4. **Success metrics - What counts as "passing"?**
   - Suggested: Returns ward with work orders + <2s response time

5. **Ward Validation:**
   - Do we have ground truth data to verify correct ward mappings?
   - Or just verify "returns ANY ward" without checking correctness?

6. **Regression Prevention:**
   - Should we snapshot current results as baseline?
   - Alert if new code breaks previously working queries?

---

## Success Metrics for the Testing Agent

The testing agent itself should:
- ✅ Run in < 5 minutes for full test suite
- ✅ Identify 100% of actual failures (no false negatives)
- ✅ Minimize false positives (<5%)
- ✅ Auto-generate actionable fixes for 80%+ of failures
- ✅ Prevent regressions (detect when working queries break)
- ✅ Provide clear, actionable output for developers

---

## Next Steps (For Tomorrow)

1. Review and refine requirements
2. Choose implementation approach:
   - Python script (easier to iterate)
   - TypeScript/Node (better integration)
   - Both (Python for testing, Node for integration)

3. Build MVP:
   - Test all ward names (243 queries)
   - Test all aliases (179 queries)
   - Generate failure report with fixes

4. Iterate based on results:
   - Add more test cases
   - Improve failure categorization
   - Refine fix suggestions

5. Automate:
   - Add to npm scripts
   - Consider CI/CD integration
   - Set up monitoring

---

## Related Files

- `/scripts/insert_smart_aliases.py` - Current alias insertion script
- `/scripts/test_popular_searches.py` - Basic validation of popular searches (exists)
- `/lib/ward-mapping.ts` - Core ward mapping logic to test
- `/app/api/location-to-ward/route.ts` - API endpoint to test

---

**Status:** Requirements documented, ready for implementation  
**Estimated Effort:** 4-6 hours for MVP, 2-3 days for full automation  
**Expected Impact:** Catch 95%+ of search failures before users encounter them



