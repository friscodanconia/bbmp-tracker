# Location-to-Ward Mapping - Implementation Guide

## Overview
The BBMP Work Tracker now supports location-based search! Users can search for specific addresses, landmarks, or apartment complexes and see BBMP work orders for their ward.

## How It Works

### 1. User Input
Users enter any location in Bangalore:
- **Apartment complexes**: "Mantri Classic", "Prestige Pinewood"
- **Landmarks**: "Lalbagh", "Apollo Hospital"  
- **Area names**: "Koramangala", "Indiranagar"
- **Street addresses**: "4th Block Koramangala"

### 2. Geocoding (Google Places API)
- The `/api/location-to-ward` endpoint receives the address
- Uses Google Places Text Search API to geocode the address
- Returns coordinates and formatted address

### 3. Ward Mapping
- Uses the `mapPlaceToWard()` function from `/lib/ward-mapping.ts`
- Matches address to ward using:
  1. **Area mappings**: Predefined area-to-ward dictionary
  2. **Address parsing**: Searches for ward names in the formatted address
  3. **Database fallback**: Fuzzy matching on ward names

### 4. Work Orders Retrieval
- Fetches top 20 recent work orders for the mapped ward
- Sorted by work order date (most recent first)
- Returns ward details + work order list

## API Endpoint

### POST `/api/location-to-ward`

**Request Body:**
```json
{
  "address": "Mantri Classic"
}
```

**Success Response (200):**
```json
{
  "ward": {
    "wardUid": "8929c577-19e5-4589-869f-a7bf5c9ca230",
    "wardNumberNew": 87,
    "wardNameOfficial": "Koramangala",
    "zone": null
  },
  "workOrders": [
    {
      "workOrderId": "...",
      "description": "...",
      "category": "...",
      "sanctionedAmount": "...",
      "workOrderDate": "...",
      ...
    }
  ],
  "totalWorkOrders": 20,
  "message": "Found 20 work orders in Koramangala"
}
```

**Error Response (404):**
```json
{
  "error": "Could not determine ward for this location",
  "suggestions": [
    "Try entering a more specific address",
    "Include area name (e.g., \"Koramangala\", \"Indiranagar\")",
    "Try entering just the area name"
  ]
}
```

## UI Components

### LocationSearch Component
- Located at `/app/components/LocationSearch.tsx`
- Displayed on the homepage
- Features:
  - Search input for addresses
  - Loading states
  - Error handling
  - Work order list display
  - Click-through to individual work order pages

## Example Searches

### ✅ Working Examples
- "Mantri Classic" → Ward 87 (Koramangala)
- "Prestige Pinewood" → Ward 87 (Koramangala)
- "Koramangala" → Ward 87 (Koramangala)
- "Indiranagar" → Ward 89 (Indiranagar)
- "Lalbagh" → Ward 109 (Lalbagh)

### Area-to-Ward Mappings
The system currently has predefined mappings for 35+ areas:
- Koramangala, HSR, Haralur → Ward 87
- Domlur → Ward 88
- Indiranagar → Ward 89
- Jayanagar → Ward 90
- Basavanagudi → Ward 91
- Malleshwaram → Ward 92
- ... and more

## Configuration

### Required Environment Variables
Add to `.env.local`:
```bash
GOOGLE_PLACES_API_KEY=your_api_key_here
```

### Google Cloud Setup
1. Enable **Places API** in Google Cloud Console
2. Create API key
3. Restrict API key to Places API (Text Search)
4. Add billing information

## Files Modified/Created

### New Files
- `/app/api/location-to-ward/route.ts` - Main API endpoint
- `/app/components/LocationSearch.tsx` - Homepage search component
- `/lib/ward-mapping.ts` - Ward mapping utilities

### Modified Files
- `/app/page.tsx` - Added LocationSearch component to homepage
- `/drizzle/schema.ts` - Verified workOrders schema

## Testing

### API Test
```bash
curl -X POST "http://localhost:3000/api/location-to-ward" \
  -H "Content-Type: application/json" \
  -d '{"address": "Mantri Classic"}' | jq '.'
```

### UI Test
1. Navigate to http://localhost:3000
2. Enter "Mantri Classic" in the search box
3. Click "Search Location"
4. View ward info and work orders
5. Click on any work order to see details

## Future Enhancements

1. **PostGIS Integration**: Use actual geographic boundaries instead of address parsing
2. **More Areas**: Expand area mappings to cover all 243 wards
3. **Nearby Wards**: Show work orders from neighboring wards
4. **Map View**: Integrate with interactive maps
5. **Autocomplete**: Add Google Places Autocomplete to search input
6. **Location History**: Save user's recent searches

## Troubleshooting

### "Could not determine ward for this location"
- Check if Google Places API key is configured
- Verify the location is in Bangalore
- Try adding "Bangalore" to the search query
- Use area name instead of specific address

### API Errors
- Check dev server logs for detailed error messages
- Verify database connection
- Ensure work_orders table has ward_uid column
- Check Google Places API quota

## Success Metrics

✅ Geocoding working with Google Places API  
✅ Ward mapping from formatted addresses  
✅ Work orders retrieval for mapped wards  
✅ UI displaying results on homepage  
✅ Error handling and user feedback  

The location-to-ward mapping feature is now **fully functional**!

