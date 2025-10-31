import { NextRequest, NextResponse } from 'next/server';
import { getClientKey, rateLimit } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
  try {
    // Rate limit: 30 req/min per IP for autocomplete
    const key = getClientKey(request, 'autocomplete');
    const rl = rateLimit(key, { windowMs: 60_000, max: 30, keyPrefix: 'autocomplete' });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Too many requests, slow down.' },
        { status: 429, headers: { 'Retry-After': Math.ceil(rl.resetMs / 1000).toString() } }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const input = searchParams.get('input');

    if (!input || input.length < 2) {
      return NextResponse.json({ 
        predictions: [],
        status: 'INVALID_REQUEST' 
      });
    }

    const apiKey = process.env.GOOGLE_PLACES_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Google Places API key not configured' },
        { status: 500 }
      );
    }

    // Use Google Places Autocomplete API (New)
    const autocompleteUrl = 'https://places.googleapis.com/v1/places:autocomplete';
    
    const response = await fetch(autocompleteUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
      },
      body: JSON.stringify({
        input: input,
        locationBias: {
          circle: {
            center: {
              latitude: 12.9716,
              longitude: 77.5946
            },
            radius: 50000.0 // 50km radius around Bangalore
          }
        },
        languageCode: 'en',
        includedPrimaryTypes: [
          'locality',
          'sublocality',
          'neighborhood',
          'premise',
          'street_address'
        ],
        includedRegionCodes: ['IN'],
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Google Autocomplete API error:', response.status, errorText);
      return NextResponse.json(
        { error: 'Autocomplete API error', details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    // Transform to match expected format
    const predictions = (data.suggestions || []).map((suggestion: any) => ({
      placeId: suggestion.placePrediction?.placeId,
      description: suggestion.placePrediction?.text?.text || '',
      mainText: suggestion.placePrediction?.structuredFormat?.mainText?.text || '',
      secondaryText: suggestion.placePrediction?.structuredFormat?.secondaryText?.text || '',
      types: suggestion.placePrediction?.types || [],
    }));

    return NextResponse.json({
      predictions,
      status: 'OK',
    });

  } catch (error) {
    console.error('Error in places autocomplete:', error);
    return NextResponse.json(
      { error: 'Failed to fetch autocomplete suggestions' },
      { status: 500 }
    );
  }
}

