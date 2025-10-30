import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q');
    const location = searchParams.get('location') || 'Bangalore, India';

    if (!query || query.length < 2) {
      return NextResponse.json({ error: 'Query too short' }, { status: 400 });
    }

    const apiKey = process.env.GOOGLE_PLACES_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'Google Places API key not configured' }, { status: 500 });
    }

    // Google Places API (New) - Text Search
    const placesUrl = 'https://places.googleapis.com/v1/places:searchText';
    
    const response = await fetch(placesUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location,places.types,places.rating,places.priceLevel,places.photos'
      },
      body: JSON.stringify({
        textQuery: `${query} ${location}`,
        languageCode: 'en',
        maxResultCount: 10,
        locationBias: {
          circle: {
            center: {
              latitude: 12.9716,
              longitude: 77.5946
            },
            radius: 50000.0 // 50km radius around Bangalore
          }
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Google Places API error:', response.status, errorText);
      throw new Error(`Google Places API error: ${response.status}`);
    }

    const data = await response.json();
    
    // Transform Google Places (New API) results to our format
    const results = data.places?.map((place: any) => ({
      placeId: place.id,
      name: place.displayName?.text || place.displayName,
      address: place.formattedAddress,
      location: {
        lat: place.location?.latitude,
        lng: place.location?.longitude,
      },
      types: place.types || [],
      rating: place.rating,
      priceLevel: place.priceLevel,
      photos: place.photos?.slice(0, 3).map((photo: any) => ({
        photoReference: photo.name,
        height: photo.heightPx,
        width: photo.widthPx,
      })) || [],
      matchType: 'google_places',
      matchValue: query,
      source: 'Google Places API (New)',
    })) || [];

    return NextResponse.json({
      query,
      location,
      results,
      count: results.length,
      source: 'Google Places API (New)',
    });

  } catch (error) {
    console.error('Error in places search:', error);
    return NextResponse.json(
      { error: 'Failed to search places' },
      { status: 500 }
    );
  }
}
