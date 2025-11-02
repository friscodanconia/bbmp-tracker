# How to Find Maps Static API in Google Cloud Console

## Alternative Names to Search For

The Maps Static API might be listed under different names in Google Cloud Console:

1. **"Maps Static API"** (official name)
2. **"Static Maps API"** (alternative name)
3. **"Maps Static"** (shortened)
4. **"Static Maps"** (without "API")

## Step-by-Step Instructions

### Method 1: Search in API Library

1. Go to **Google Cloud Console** → **APIs & Services** → **Library**
2. In the search bar, try these searches:
   - `Maps Static`
   - `Static Maps`
   - `maps static`
   - `staticmap`

### Method 2: Check Maps Category

1. Go to **APIs & Services** → **Library**
2. Look for **"Maps"** category/products filter
3. Filter by **"Maps"** products
4. Look for APIs with "Static" in the name

### Method 3: Check if Already Enabled

The Maps Static API might be **automatically enabled** when you enable Maps JavaScript API. Check your enabled APIs list for:
- Any API with "Static" in the name
- APIs that include "static" in their description

### Method 4: Direct API Link

Try accessing directly:
```
https://console.cloud.google.com/apis/library/maps-backend.googleapis.com
```

Or search for the API ID: `maps-backend.googleapis.com`

## Important Note

**You might not need this API!**

Looking at your code:
- `SatelliteImage.tsx` uses Maps Static API
- But this component might not be actively used

**Check if you actually need it:**
1. Is the SatelliteImage component being used in your app?
2. Are satellite images displaying correctly?
3. If they're working, the API might already be enabled under a different name

## Alternative Solution

If you can't find it and satellite images aren't critical:

1. **Remove or disable** the `SatelliteImage` component
2. **Use Street View only** (which you already have enabled)
3. **Or use OpenStreetMap** as a fallback

## Quick Test

To check if Maps Static API is working:

1. Try accessing a satellite image URL directly:
   ```
   https://maps.googleapis.com/maps/api/staticmap?center=12.9716,77.5946&zoom=15&size=400x400&maptype=satellite&key=YOUR_API_KEY
   ```

2. If it works → API is already enabled (maybe under a different name)
3. If it fails → You need to enable it

## If Still Can't Find It

1. Check if you're in the correct Google Cloud project
2. Verify billing is enabled (some APIs require billing)
3. Check if your account has permission to enable APIs
4. Try searching in the **Google Maps Platform** console instead of Google Cloud Console

