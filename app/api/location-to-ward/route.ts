import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { wards, workOrders, contractors } from '@/drizzle/schema';
import { sql, eq, desc } from 'drizzle-orm';
import { mapPlaceToWard } from '@/lib/ward-mapping';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { location, address } = body;

    if (!location && !address) {
      return NextResponse.json({ error: 'Location or address is required' }, { status: 400 });
    }

    console.log('Received request:', { location, address });
    let wardResult = null;
    let resolvedLocation = location;
    let formattedAddress = address || '';

    // If address is provided but no coordinates, use Google Places API to geocode
    if (address && !resolvedLocation) {
      const apiKey = process.env.GOOGLE_PLACES_API_KEY;
      console.log('Google Places API Key available:', !!apiKey);
      
      if (apiKey) {
        try {
          // Use Google Places API (New) - Text Search
          const placesUrl = 'https://places.googleapis.com/v1/places:searchText';
          console.log('Geocoding address:', address);
          
          const placesResponse = await fetch(placesUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Goog-Api-Key': apiKey,
              'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location'
            },
            body: JSON.stringify({
              textQuery: `${address} Bangalore`,
              languageCode: 'en',
              maxResultCount: 1,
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
          
          if (placesResponse.ok) {
            const placesData = await placesResponse.json();
            console.log('Places API (New) results count:', placesData.places?.length || 0);
            
            if (placesData.places?.length > 0) {
              const firstResult = placesData.places[0];
              resolvedLocation = {
                lat: firstResult.location?.latitude,
                lng: firstResult.location?.longitude
              };
              formattedAddress = firstResult.formattedAddress || address;
              console.log('Geocoded to:', resolvedLocation);
              console.log('Formatted address:', formattedAddress);
            }
          }
        } catch (error) {
          console.error('Google Places geocoding error:', error);
        }
      }
    }

    // If we have coordinates and address, use ward mapping
    if (resolvedLocation && resolvedLocation.lat && resolvedLocation.lng) {
      const placeResult = {
        placeId: '',
        name: address || '',
        address: formattedAddress,
        location: resolvedLocation,
        types: [],
        matchType: 'address',
        matchValue: address || '',
        source: 'user_input',
        photos: []
      };

      console.log('Mapping place to ward with address:', formattedAddress);
      const mappedPlace = await mapPlaceToWard(placeResult);
      console.log('Mapped ward result:', {
        wardUid: mappedPlace.wardUid,
        wardNumberNew: mappedPlace.wardNumberNew,
        wardMatch: mappedPlace.wardMatch
      });
      
      if (mappedPlace.wardUid) {
        wardResult = [{
          wardUid: mappedPlace.wardUid,
          wardNumberNew: mappedPlace.wardNumberNew!,
          wardNameOfficial: mappedPlace.wardNameOfficial!,
          zone: mappedPlace.zone || null,
        }];
      }
    }

    if (!wardResult || wardResult.length === 0) {
      return NextResponse.json({ 
        error: 'Could not determine ward for this location',
        suggestions: [
          'Try entering a more specific address',
          'Include area name (e.g., "Koramangala", "Indiranagar")',
          'Try entering just the area name'
        ]
      }, { status: 404 });
    }

    const ward = wardResult[0];

    // Fetch work orders for this ward with contractor info
    const results = await db
      .select({
        workOrder: workOrders,
        contractor: {
          id: contractors.contractorId,
          name: contractors.canonicalName,
        },
      })
      .from(workOrders)
      .leftJoin(contractors, eq(workOrders.contractorId, contractors.contractorId))
      .where(eq(workOrders.wardUid, ward.wardUid))
      .orderBy(desc(workOrders.workOrderDate))
      .limit(20);

    const wardWorkOrders = results.map(r => ({
      ...r.workOrder,
      contractor: r.contractor,
      contractorName: r.contractor?.name || null,
    }));

    return NextResponse.json({
      ward: {
        wardUid: ward.wardUid,
        wardNumberNew: ward.wardNumberNew,
        wardNameOfficial: ward.wardNameOfficial,
        zone: ward.zone,
      },
      workOrders: wardWorkOrders,
      totalWorkOrders: wardWorkOrders.length,
      message: `Found ${wardWorkOrders.length} work orders in ${ward.wardNameOfficial}`
    });

  } catch (error: any) {
    console.error('Error in location-to-ward mapping:', error);
    return NextResponse.json(
      { 
        error: 'Failed to map location to ward',
        details: error.message || String(error)
      },
      { status: 500 }
    );
  }
}
