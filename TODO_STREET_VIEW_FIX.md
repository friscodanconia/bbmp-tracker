# TODO: Fix Street View API Restriction Issue

**Date Created:** October 24, 2025  
**Priority:** Medium  
**Status:** Pending

---

## Issue Description

Street View thumbnails and modal are not displaying in the application because the Google API key has HTTP referrer restrictions that block localhost requests.

**Error Message:**
```
API_KEY_HTTP_REFERRER_BLOCKED
Requests from referer <empty> are blocked.
```

---

## What Works

✅ Ward Comparison Dashboard (fully functional)  
✅ Ward search functionality  
✅ Work orders display  
✅ All 39 Koramangala work orders have GPS coordinates (100% coverage)  
✅ Street View component code is correct  
✅ API key exists: `AIzaSyDRNZM2Ooxg4n0bKgVUJS-TVBoW3kzySH0`  

---

## What Needs Fixing

❌ Google API key is blocking localhost requests  
❌ Street View thumbnails not showing on work order cards  
❌ Street View modal not opening when clicked  

---

## Solution: Update Google API Key Restrictions

### Option 1: Add Localhost to Allowed Referrers (Recommended for Development)

1. Go to [Google Cloud Console - API Credentials](https://console.cloud.google.com/apis/credentials)
2. Find API key ending in `...3kzySH0`
3. Click **"Edit"** (pencil icon)
4. Under **"Application restrictions"** → **"HTTP referrers"**
5. Click **"+ ADD AN ITEM"**
6. Add these referrers:
   ```
   http://localhost:3000/*
   http://localhost:3001/*
   http://localhost/*
   ```
7. Click **"Save"**
8. Wait 1-2 minutes for changes to propagate
9. Refresh browser and test search for "Koramangala"

### Option 2: Temporarily Remove Restrictions (For Testing Only)

1. Go to same API key settings
2. Under **"Application restrictions"**
3. Select **"None"** 
   - ⚠️ **WARNING:** Only use for local development
   - ⚠️ Re-enable restrictions before deploying to production
4. Click **"Save"**
5. Test immediately

---

## How to Test After Fix

1. Open browser: `http://localhost:3000`
2. Search for **"Koramangala"**
3. You should see:
   - ✅ Ward Comparison card showing rank/percentile
   - ✅ List of 39 work orders
   - ✅ **Street View thumbnail images** on each work order card
   - ✅ "Location available" badge on cards with GPS
4. Click on a Street View thumbnail
5. Verify modal opens with interactive Street View

---

## Additional Notes

- **API Key Location:** `.env.local` file (`NEXT_PUBLIC_GOOGLE_PLACES_API_KEY`)
- **GPS Coverage:** 7.76% overall (1,039 / 13,382 work orders)
- **Koramangala Coverage:** 100% (39 / 39 work orders)
- **Component Path:** `app/components/StreetView.tsx`

---

## Before Production Deployment

⚠️ **Important Security Steps:**

1. Add your production domain to API key restrictions:
   ```
   https://yourdomain.com/*
   https://*.yourdomain.com/*
   ```

2. Remove localhost entries from production API key

3. Consider creating separate API keys:
   - Development key (allows localhost)
   - Production key (allows only production domain)

---

## Related Files Modified Today

1. ✅ `app/api/wards/[id]/comparison/route.ts` - Ward comparison API
2. ✅ `app/components/WardComparison.tsx` - Full comparison dashboard
3. ✅ `app/components/LocationSearch.tsx` - Mini comparison in search results
4. ✅ `app/ward/[id]/page.tsx` - Ward detail page integration
5. ✅ Database: Added "Koramangala" alias to ward_aliases table

---

**Last Updated:** October 24, 2025  
**Next Steps:** Fix API restrictions → Test Street View → Verify all features work

