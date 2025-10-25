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
    let wardResult: any = null;
    let resolvedLocation = location;
    let formattedAddress = address || '';
    let matchedAlias: string | null = null;
    let matchedOn: string | null = null;

    // FIRST: Try to match against database aliases if we have an address
    if (address && !location) {
      console.log('Checking database aliases for:', address);
      
      // First, try exact match with full address
      let aliasMatch = await db.execute(sql`
        SELECT w.ward_uid, w.ward_number_new, w.ward_name_official, w.zone, wa.alias
        FROM ward_aliases wa
        JOIN wards w ON wa.ward_uid = w.ward_uid
        WHERE LOWER(wa.alias) = LOWER(${address.trim()})
        LIMIT 1
      `);
      
      if (aliasMatch.length > 0) {
        const row: any = aliasMatch[0];
        console.log('Found exact alias match:', { address, alias: row.alias, ward: row.ward_name_official });
        wardResult = [{
          wardUid: row.ward_uid,
          wardNumberNew: row.ward_number_new,
          wardNameOfficial: row.ward_name_official,
          zone: row.zone,
        }];
        matchedAlias = row.alias;
        matchedOn = address;
      } else {
        // If no exact match, split address into parts and check each part
        const addressParts = address
          .split(/[,\s]+/)
          .filter((part: string) => part.length >= 3);
        
        for (const part of addressParts) {
          aliasMatch = await db.execute(sql`
            SELECT w.ward_uid, w.ward_number_new, w.ward_name_official, w.zone, wa.alias
            FROM ward_aliases wa
            JOIN wards w ON wa.ward_uid = w.ward_uid
            WHERE LOWER(wa.alias) = LOWER(${part})
            LIMIT 1
          `);
          
          if (aliasMatch.length > 0) {
            const row: any = aliasMatch[0];
            console.log('Found partial alias match:', { part, alias: row.alias, ward: row.ward_name_official });
            wardResult = [{
              wardUid: row.ward_uid,
              wardNumberNew: row.ward_number_new,
              wardNameOfficial: row.ward_name_official,
              zone: row.zone,
            }];
            matchedAlias = row.alias;
            matchedOn = part;
            break; // Stop after first match
          }
        }
      }
    }

    // If alias matching failed, try geocoding
    if (!wardResult && address && !resolvedLocation) {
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

    // Calculate summary statistics
    const totalSpending = wardWorkOrders.reduce((sum, wo) => 
      sum + parseFloat(wo.sanctionedAmount?.toString() || '0'), 0);

    const completedCount = wardWorkOrders.filter(wo => 
      wo.completionDate !== null).length;

    // Category breakdown
    const categoryBreakdown = wardWorkOrders.reduce((acc, wo) => {
      const cat = wo.category || 'Other';
      if (!acc[cat]) {
        acc[cat] = { count: 0, totalSpent: 0 };
      }
      acc[cat].count++;
      acc[cat].totalSpent += parseFloat(wo.sanctionedAmount?.toString() || '0');
      return acc;
    }, {} as Record<string, { count: number; totalSpent: number }>);

    const topCategories = Object.entries(categoryBreakdown)
      .map(([category, data]) => ({ category, ...data }))
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 5);

    // Year-over-year comparison (2022-23 vs 2023-24)
    const fy2022Orders = wardWorkOrders.filter(wo => {
      const year = new Date(wo.workOrderDate).getFullYear();
      return year === 2022 || (year === 2023 && new Date(wo.workOrderDate).getMonth() < 3);
    });
    const fy2023Orders = wardWorkOrders.filter(wo => {
      const year = new Date(wo.workOrderDate).getFullYear();
      return (year === 2023 && new Date(wo.workOrderDate).getMonth() >= 3) || year === 2024;
    });

    const fy2022Spending = fy2022Orders.reduce((sum, wo) => 
      sum + parseFloat(wo.sanctionedAmount?.toString() || '0'), 0);
    const fy2023Spending = fy2023Orders.reduce((sum, wo) => 
      sum + parseFloat(wo.sanctionedAmount?.toString() || '0'), 0);

    const yoyChange = fy2022Spending > 0 
      ? ((fy2023Spending - fy2022Spending) / fy2022Spending) * 100 
      : null;

    // Top contractors
    const contractorStats = wardWorkOrders
      .filter(wo => wo.contractorName)
      .reduce((acc, wo) => {
        const name = wo.contractorName!;
        if (!acc[name]) {
          acc[name] = { count: 0, totalSpent: 0 };
        }
        acc[name].count++;
        acc[name].totalSpent += parseFloat(wo.sanctionedAmount?.toString() || '0');
        return acc;
      }, {} as Record<string, { count: number; totalSpent: number }>);

    const topContractors = Object.entries(contractorStats)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 3);

    return NextResponse.json({
      ward: {
        wardUid: ward.wardUid,
        wardNumberNew: ward.wardNumberNew,
        wardNameOfficial: ward.wardNameOfficial,
        zone: ward.zone,
      },
      searchContext: {
        originalQuery: address || location,
        mappingMethod: matchedAlias ? 'alias' : (matchedOn || 'geocoding'),
        matchedAlias: matchedAlias,
      },
      workOrders: wardWorkOrders,
      totalWorkOrders: wardWorkOrders.length,
      summary: {
        totalSpending,
        completionRate: wardWorkOrders.length > 0 ? (completedCount / wardWorkOrders.length) * 100 : 0,
        completedCount,
        categoryBreakdown: topCategories,
        yearOverYear: {
          fy2022: { count: fy2022Orders.length, spending: fy2022Spending },
          fy2023: { count: fy2023Orders.length, spending: fy2023Spending },
          changePercent: yoyChange,
        },
        topContractors,
        dataLastUpdated: 'March 2024',
      },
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
