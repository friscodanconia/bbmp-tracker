# Google Places API Setup Guide

This guide will help you set up Google Places API for real-time landmark search in the BBMP Tracker.

## Prerequisites

- Google Cloud Platform account
- Billing enabled on your Google Cloud project
- Basic understanding of API keys and restrictions

## Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a project" → "New Project"
3. Enter project name: `bbmp-tracker-places`
4. Click "Create"

## Step 2: Enable Places API

1. In the Google Cloud Console, go to "APIs & Services" → "Library"
2. Search for "Places API"
3. Click on "Places API" (not Places API New)
4. Click "Enable"

## Step 3: Create API Key

1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "API Key"
3. Copy the generated API key
4. Click "Restrict Key" to secure it

## Step 4: Restrict API Key

### Application Restrictions
- Choose "HTTP referrers (web sites)"
- Add referrers:
  - `http://localhost:3000/*` (for development)
  - `https://bbmp-tracker.vercel.app/*` (for production)
  - `https://your-domain.com/*` (if you have a custom domain)

### API Restrictions
- Choose "Restrict key"
- Select "Places API" from the list
- Click "Save"

## Step 5: Configure Environment Variables

Add the API key to your `.env.local` file:

```bash
# Google Places API
GOOGLE_PLACES_API_KEY=your_api_key_here
```

## Step 6: Test the Integration

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Test the API endpoint:
   ```bash
   curl "http://localhost:3000/api/places-search?q=Apartment%20Complex"
   ```

3. Test the integrated search:
   ```bash
   curl "http://localhost:3000/api/lookup?q=Your%20Apartment%20Name"
   ```

## Step 7: Monitor Usage and Costs

### Google Places API Pricing (as of 2024)
- **Text Search**: $0.0032 per request
- **Place Details**: $0.0032 per request
- **Autocomplete**: $0.00283 per request

### Cost Estimation
- **100 searches/day**: ~$0.32/day (~$10/month)
- **1000 searches/day**: ~$3.20/day (~$100/month)
- **10,000 searches/day**: ~$32/day (~$1000/month)

### Monitoring
1. Go to "APIs & Services" → "Dashboard"
2. Monitor "Places API" usage
3. Set up billing alerts for cost control

## Step 8: Production Considerations

### Rate Limiting
- Google Places API has rate limits
- Implement client-side debouncing (already done)
- Consider server-side caching for popular searches

### Caching Strategy
```typescript
// Example: Cache popular searches for 1 hour
const cacheKey = `places:${query}`;
const cached = await redis.get(cacheKey);
if (cached) return JSON.parse(cached);

const result = await searchPlaces(query);
await redis.setex(cacheKey, 3600, JSON.stringify(result));
```

### Error Handling
- Handle API quota exceeded
- Fallback to database search
- Graceful degradation

## Step 9: Security Best Practices

### API Key Security
- Never commit API keys to version control
- Use environment variables
- Rotate keys regularly
- Monitor usage for anomalies

### Request Validation
- Validate input queries
- Sanitize user input
- Implement rate limiting

## Step 10: Troubleshooting

### Common Issues

1. **"API key not valid"**
   - Check API key is correct
   - Verify API restrictions
   - Ensure Places API is enabled

2. **"Quota exceeded"**
   - Check billing is enabled
   - Monitor usage in console
   - Consider upgrading quota

3. **"Request denied"**
   - Check referrer restrictions
   - Verify domain is allowed
   - Check API restrictions

### Debug Mode
Enable debug logging in your API route:

```typescript
console.log('Places API request:', {
  query,
  url: placesUrl,
  status: placesData.status,
  resultsCount: placesData.results?.length
});
```

## Step 11: Alternative Solutions

If Google Places API is not suitable:

### OpenStreetMap Nominatim (Free)
```typescript
const osmUrl = `https://nominatim.openstreetmap.org/search?q=${query}+Bangalore&format=json&limit=5`;
```

### Mapbox Geocoding API
```typescript
const mapboxUrl = `https://api.mapbox.com/geocoding/v5/mapbox.places/${query}.json?access_token=${MAPBOX_TOKEN}&country=IN&proximity=77.5946,12.9716`;
```

## Support

For issues with this setup:
1. Check Google Cloud Console for API status
2. Review API documentation: [Places API](https://developers.google.com/maps/documentation/places/web-service)
3. Check billing and quota limits
4. Test with a simple curl request

## Cost Optimization Tips

1. **Implement Caching**: Cache results for 1-24 hours
2. **Debounce Requests**: Wait for user to stop typing
3. **Limit Results**: Only fetch top 5 results
4. **Use Autocomplete**: More efficient than text search
5. **Monitor Usage**: Set up billing alerts

## Example Usage

```typescript
// Search for apartment complexes
const results = await fetch('/api/lookup?q=Prestige%20Apartments');

// Search for tech parks
const results = await fetch('/api/lookup?q=Manyata%20Tech%20Park');

// Search for hospitals
const results = await fetch('/api/lookup?q=Apollo%20Hospital');
```

The integration will automatically:
1. Search your database first (469 landmarks)
2. Fall back to Google Places API if no results
3. Map coordinates to BBMP wards
4. Return comprehensive results with ward information
