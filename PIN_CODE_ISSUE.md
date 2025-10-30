# PIN Code Search Issue

## Problem
User searches for PIN code "560066" but gets an error: "Hmm, we couldn't find that location"

## Root Cause Analysis

### What Happens:
1. ✅ User enters "560066"
2. ✅ Google Places API successfully geocodes it to lat/lng (12.9716, 77.5946)
3. ✅ Returns formatted address: "560066, Bengaluru, Karnataka, India"
4. ❌ Ward mapping tries to match ["560066", "bengaluru", "karnataka", "india"] against ward names
5. ❌ No matches found → returns 404 error

### Why It Fails:
- Our `ward_aliases` table doesn't have PIN code mappings
- Ward matching relies on ward names appearing in the address
- PIN codes are just numbers - they don't match ward names like "Koramangala", "Indiranagar", etc.

## Solutions

### Option 1: Add PIN Code Mappings (Recommended)
Add PIN codes to the `ward_aliases` table:

```sql
-- Example PIN code to ward mappings
INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang) VALUES
  -- Koramangala area
  ('8929c577-19e5-4589-869f-a7bf5c9ca230', '560095', 'pincode', 'en'),
  ('8929c577-19e5-4589-869f-a7bf5c9ca230', '560034', 'pincode', 'en'),
  ('8929c577-19e5-4589-869f-a7bf5c9ca230', '560047', 'pincode', 'en'),
  
  -- Indiranagar area  
  ('<indiranagar-ward-uid>', '560038', 'pincode', 'en'),
  ('<indiranagar-ward-uid>', '560008', 'pincode', 'en'),
  
  -- HSR Layout area
  ('<hsr-ward-uid>', '560102', 'pincode', 'en'),
  ('<hsr-ward-uid>', '560068', 'pincode', 'en');
```

### Option 2: Use Spatial Queries (Future Enhancement)
- Store ward boundaries as PostGIS polygons
- Use ST_Contains to check if coordinates fall within ward boundaries
- Requires GIS data for all 243 wards

### Option 3: Improve Error Messaging (Quick Fix - Already Done)
- Show clearer error message
- Suggest using area names instead of PIN codes
- Provide quick-action buttons with working examples

## Current Status

✅ **Fixed ward mapping bugs** (removed incorrect hardcoded mappings)
✅ **Improved error handling** (better messages, suggestions)
⏳ **PIN code mappings** (need to add to database)
⏳ **Spatial queries** (future enhancement with PostGIS)

## Testing with PIN Codes

Common Bangalore PIN codes that SHOULD work (once we add mappings):
- 560001 - Bangalore GPO (Central Bangalore)
- 560008 - Indiranagar
- 560034 - Koramangala
- 560038 - Indiranagar
- 560047 - Koramangala
- 560066 - ???? (Need to identify which ward)
- 560068 - HSR Layout
- 560095 - Koramangala
- 560102 - HSR Layout

## Recommendation

**For now: Don't suggest PIN codes in popular searches**
- Our QA fixed this - removed "560034" and "560066" 
- Only suggest area names we know work: Koramangala, Indiranagar, etc.

**Next sprint: Add PIN code support**
1. Research Bangalore PIN code to ward mappings
2. Create migration script to populate `ward_aliases`
3. Update ward mapping logic to check aliases
4. Then we can add PIN codes back to popular searches

## Files Involved
- `/lib/ward-mapping.ts` - Ward mapping logic (FIXED)
- `/app/api/location-to-ward/route.ts` - API endpoint (already handles 404 correctly)
- `/app/components/LocationSearch.tsx` - UI (shows good error message)
- `ward_aliases` table - Needs PIN code data

---

**Status**: Known limitation, workaround in place, enhancement planned
**Date**: October 8, 2025



