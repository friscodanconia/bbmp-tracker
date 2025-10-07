# Google Maps API Setup Guide

## Overview
This guide explains how to configure Google Maps and Street View APIs for the BBMP Work Tracker verification system.

## Required APIs
1. **Street View Static API** - For street-level imagery
2. **Maps Static API** - For satellite imagery
3. **Geocoding API** - For address validation (optional)

## Setup Steps

### 1. Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable billing for the project

### 2. Enable Required APIs
1. Navigate to "APIs & Services" > "Library"
2. Enable the following APIs:
   - **Street View Static API**
   - **Maps Static API**
   - **Geocoding API** (optional)

### 3. Create API Key
1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "API Key"
3. Copy the generated API key

### 4. Configure API Key Restrictions
1. Click on the created API key to edit
2. Under "Application restrictions":
   - Select "HTTP referrers"
   - Add your domain(s): `localhost:3000/*`, `bbmp-tracker.vercel.app/*`
3. Under "API restrictions":
   - Select "Restrict key"
   - Choose the APIs you enabled
4. Click "Save"

### 5. Update Environment Variables
Add the API key to your `.env.local` file:

```bash
# Google Maps APIs
GOOGLE_STREET_VIEW_API_KEY=your_api_key_here
GOOGLE_GEOCODING_API_KEY=your_api_key_here
```

## API Usage & Pricing

### Street View Static API
- **Free tier**: 25,000 requests/month
- **Cost**: $7.00 per 1,000 requests after free tier
- **Use case**: Street-level imagery for work order verification

### Maps Static API
- **Free tier**: 25,000 requests/month
- **Cost**: $2.00 per 1,000 requests after free tier
- **Use case**: Satellite imagery for work order verification

### Geocoding API
- **Free tier**: 40,000 requests/month
- **Cost**: $5.00 per 1,000 requests after free tier
- **Use case**: Address validation and geocoding

## Implementation Details

### API Key Security
- API key is served through `/api/google-maps-key` endpoint
- Key is not exposed to client-side code directly
- Server-side validation and rate limiting

### Fallback System
- If API key is not configured, shows fallback UI
- Interactive map using OpenStreetMap as backup
- Graceful degradation for better UX

### Error Handling
- API quota exceeded
- Invalid coordinates
- Network failures
- API key restrictions

## Monitoring & Optimization

### Usage Monitoring
1. Go to Google Cloud Console > "APIs & Services" > "Dashboard"
2. Monitor API usage and costs
3. Set up billing alerts

### Optimization Tips
1. **Caching**: Cache API responses to reduce calls
2. **Image sizing**: Use appropriate image sizes
3. **Rate limiting**: Implement client-side rate limiting
4. **Fallbacks**: Use OpenStreetMap for non-critical views

## Troubleshooting

### Common Issues
1. **403 Forbidden**: Check API key restrictions
2. **Quota exceeded**: Monitor usage and upgrade plan
3. **Invalid coordinates**: Validate lat/lng before API calls
4. **CORS errors**: Ensure proper domain restrictions

### Debug Steps
1. Check API key in Google Cloud Console
2. Verify API enablement
3. Test API key with curl:
   ```bash
   curl "https://maps.googleapis.com/maps/api/streetview?size=400x400&location=12.9716,77.5946&key=YOUR_API_KEY"
   ```

## Security Best Practices
1. **Restrict API key** to specific domains
2. **Monitor usage** regularly
3. **Rotate keys** periodically
4. **Use environment variables** for sensitive data
5. **Implement rate limiting** on server side

## Cost Estimation
For a typical BBMP Work Tracker deployment:
- **Street View**: ~1,000 requests/month = $0 (within free tier)
- **Satellite**: ~1,000 requests/month = $0 (within free tier)
- **Total**: $0/month for typical usage

## Support
- [Google Maps Platform Documentation](https://developers.google.com/maps/documentation)
- [Google Cloud Support](https://cloud.google.com/support)
- [BBMP Tracker Issues](https://github.com/your-repo/issues)
