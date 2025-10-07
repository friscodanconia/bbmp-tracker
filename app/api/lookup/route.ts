import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { wards, wardAliases, landmarksMapping } from '@/drizzle/schema';
import { eq, or, ilike, sql } from 'drizzle-orm';
import { mapPlacesToWards } from '@/lib/ward-mapping';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q');
    const type = searchParams.get('type') || 'all'; // ward, pin, street, all

    if (!query || query.length < 2) {
      return NextResponse.json({ error: 'Query too short' }, { status: 400 });
    }

    const results = [];

    // Search by ward number
    if (type === 'all' || type === 'ward') {
      const wardNumber = parseInt(query);
      if (!isNaN(wardNumber) && wardNumber >= 1 && wardNumber <= 243) {
        const wardResults = await db
          .select({
            wardUid: wards.wardUid,
            wardNumberNew: wards.wardNumberNew,
            wardNameOfficial: wards.wardNameOfficial,
            zone: wards.zone,
            matchType: sql<string>`'ward_number'`,
            matchValue: sql<string>`${query}`,
          })
          .from(wards)
          .where(eq(wards.wardNumberNew, wardNumber));

        results.push(...wardResults);
      }
    }

    // Search by ward name
    if (type === 'all' || type === 'ward') {
      const wardNameResults = await db
        .select({
          wardUid: wards.wardUid,
          wardNumberNew: wards.wardNumberNew,
          wardNameOfficial: wards.wardNameOfficial,
          zone: wards.zone,
          matchType: sql<string>`'ward_name'`,
          matchValue: sql<string>`${query}`,
        })
        .from(wards)
        .where(ilike(wards.wardNameOfficial, `%${query}%`));

      results.push(...wardNameResults);
    }

    // Search by ward aliases (street names, localities)
    if (type === 'all' || type === 'street') {
      const aliasResults = await db
        .select({
          wardUid: wards.wardUid,
          wardNumberNew: wards.wardNumberNew,
          wardNameOfficial: wards.wardNameOfficial,
          zone: wards.zone,
          matchType: sql<string>`'alias'`,
          matchValue: sql<string>`${query}`,
        })
        .from(wards)
        .innerJoin(wardAliases, eq(wards.wardUid, wardAliases.wardUid))
        .where(ilike(wardAliases.alias, `%${query}%`));

      results.push(...aliasResults);
    }

    // Search by PIN code
    if (type === 'all' || type === 'pin') {
      if (query.match(/^\d{6}$/)) {
        try {
          // Query PIN code mapping table
          const pinResults = await db.execute(sql`
            SELECT 
              w.ward_uid,
              w.ward_number_new,
              w.ward_name_official,
              w.zone,
              pcm.area,
              'pin_code' as match_type,
              ${query} as match_value
            FROM pin_code_mapping pcm
            JOIN wards w ON w.ward_number_new BETWEEN pcm.ward_range_start AND pcm.ward_range_end
            WHERE pcm.pin_code = ${query}
            ORDER BY w.ward_number_new
            LIMIT 5
          `);

          if (pinResults.rows.length > 0) {
            results.push(...pinResults.rows.map((row: any) => ({
              wardUid: row.ward_uid,
              wardNumberNew: row.ward_number_new,
              wardNameOfficial: row.ward_name_official,
              zone: row.zone,
              matchType: 'pin_code',
              matchValue: query,
              area: row.area
            })));
          } else {
            // Fallback: suggest wards based on PIN code pattern
            const pinNum = parseInt(query.substring(3, 6));
            const suggestedWard = Math.min(243, Math.max(1, Math.floor(pinNum / 4) + 1));
            
            const fallbackResults = await db
              .select({
                wardUid: wards.wardUid,
                wardNumberNew: wards.wardNumberNew,
                wardNameOfficial: wards.wardNameOfficial,
                zone: wards.zone,
                matchType: sql<string>`'pin_code_fallback'`,
                matchValue: sql<string>`${query}`,
              })
              .from(wards)
              .where(sql`${wards.wardNumberNew} BETWEEN ${suggestedWard - 2} AND ${suggestedWard + 2}`)
              .limit(3);

            results.push(...fallbackResults);
          }
        } catch (error) {
          console.log('PIN code mapping table not found, using fallback');
          // Fallback: suggest wards based on PIN code pattern
          const pinNum = parseInt(query.substring(3, 6));
          const suggestedWard = Math.min(243, Math.max(1, Math.floor(pinNum / 4) + 1));
          
          const fallbackResults = await db
            .select({
              wardUid: wards.wardUid,
              wardNumberNew: wards.wardNumberNew,
              wardNameOfficial: wards.wardNameOfficial,
              zone: wards.zone,
              matchType: sql<string>`'pin_code_fallback'`,
              matchValue: sql<string>`${query}`,
            })
            .from(wards)
            .where(sql`${wards.wardNumberNew} BETWEEN ${suggestedWard - 2} AND ${suggestedWard + 2}`)
            .limit(3);

          results.push(...fallbackResults);
        }
      }
    }

    // Search by street name
    if (type === 'all' || type === 'street') {
      try {
        const streetResults = await db.execute(sql`
          SELECT 
            w.ward_uid,
            w.ward_number_new,
            w.ward_name_official,
            w.zone,
            sm.area,
            'street_name' as match_type,
            ${query} as match_value
          FROM street_mapping sm
          JOIN wards w ON w.ward_number_new BETWEEN sm.ward_range_start AND sm.ward_range_end
          WHERE LOWER(sm.street_name) LIKE LOWER(${'%' + query + '%'})
          ORDER BY w.ward_number_new
          LIMIT 5
        `);

        if (streetResults.rows.length > 0) {
          results.push(...streetResults.rows.map((row: any) => ({
            wardUid: row.ward_uid,
            wardNumberNew: row.ward_number_new,
            wardNameOfficial: row.ward_name_official,
            zone: row.zone,
            matchType: 'street_name',
            matchValue: query,
            area: row.area
          })));
        }
      } catch (error) {
        console.log('Street mapping table not found, skipping street search');
      }
    }

    // Search by landmarks (buildings, areas, landmarks, markets, hospitals, schools, malls)
    if (type === 'all' || type === 'landmark') {
      try {
        const landmarkResults = await db
          .select({
            wardUid: wards.wardUid,
            wardNumberNew: wards.wardNumberNew,
            wardNameOfficial: wards.wardNameOfficial,
            zone: wards.zone,
            landmarkName: landmarksMapping.landmarkName,
            landmarkType: landmarksMapping.landmarkType,
            description: landmarksMapping.description,
            matchType: sql<string>`'landmark'`,
            matchValue: sql<string>`${query}`,
          })
          .from(landmarksMapping)
          .innerJoin(wards, eq(landmarksMapping.wardUid, wards.wardUid))
          .where(ilike(landmarksMapping.landmarkName, `%${query}%`))
          .limit(10);
        if (landmarkResults.length > 0) {
          results.push(...landmarkResults.map((row) => ({
            wardUid: row.wardUid,
            wardNumberNew: row.wardNumberNew,
            wardNameOfficial: row.wardNameOfficial,
            zone: row.zone,
            matchType: 'landmark',
            matchValue: query,
            landmarkName: row.landmarkName,
            landmarkType: row.landmarkType,
            description: row.description
          })));
        }
      } catch (error) {
        console.log('Landmarks mapping table error:', error);
      }
    }

    // Try Google Places API as additional results
    try {
      const apiKey = process.env.GOOGLE_PLACES_API_KEY;
      if (apiKey) {
        const placesUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query)} Bangalore&key=${apiKey}`;
        const placesResponse = await fetch(placesUrl);
        
        if (placesResponse.ok) {
          const placesData = await placesResponse.json();
          
          if (placesData.status === 'OK' && placesData.results?.length > 0) {
            // Transform Google Places results
            const placesResults = placesData.results.slice(0, 5).map((place: any) => ({
              placeId: place.place_id,
              name: place.name,
              address: place.formatted_address,
              location: {
                lat: place.geometry?.location?.lat,
                lng: place.geometry?.location?.lng,
              },
              types: place.types || [],
              rating: place.rating,
              matchType: 'google_places',
              matchValue: query,
              source: 'Google Places API',
            }));

            // Map places to wards
            const mappedPlaces = await mapPlacesToWards(placesResults);
            
            // Add mapped places to results
            results.push(...mappedPlaces.map((place) => ({
              wardUid: place.wardUid,
              wardNumberNew: place.wardNumberNew,
              wardNameOfficial: place.wardNameOfficial,
              zone: place.zone,
              matchType: place.matchType,
              matchValue: place.matchValue,
              placeName: place.name,
              placeAddress: place.address,
              placeTypes: place.types,
              placeRating: place.rating,
              wardMatch: place.wardMatch,
              source: place.source,
              location: place.location, // Include coordinates
            })));
          }
        }
      }
    } catch (error) {
      console.log('Google Places API error:', error);
    }

    // If still no results, try fuzzy matching and suggestions
    if (results.length === 0) {
      // Try fuzzy matching on ward names
      const fuzzyResults = await db
        .select({
          wardUid: wards.wardUid,
          wardNumberNew: wards.wardNumberNew,
          wardNameOfficial: wards.wardNameOfficial,
          zone: wards.zone,
          matchType: sql<string>`'fuzzy_match'`,
          matchValue: sql<string>`${query}`,
        })
        .from(wards)
        .where(sql`LOWER(${wards.wardNameOfficial}) LIKE LOWER(${'%' + query + '%'})`)
        .limit(5);

      results.push(...fuzzyResults);

      // Try fuzzy matching on landmarks (partial matches)
      if (results.length === 0) {
        const partialLandmarkResults = await db
          .select({
            wardUid: wards.wardUid,
            wardNumberNew: wards.wardNumberNew,
            wardNameOfficial: wards.wardNameOfficial,
            zone: wards.zone,
            landmarkName: landmarksMapping.landmarkName,
            landmarkType: landmarksMapping.landmarkType,
            description: landmarksMapping.description,
            matchType: sql<string>`'partial_landmark'`,
            matchValue: sql<string>`${query}`,
          })
          .from(landmarksMapping)
          .innerJoin(wards, eq(landmarksMapping.wardUid, wards.wardUid))
          .where(sql`LOWER(${landmarksMapping.landmarkName}) LIKE LOWER(${'%' + query + '%'})`)
          .limit(5);

        results.push(...partialLandmarkResults.map((row) => ({
          wardUid: row.wardUid,
          wardNumberNew: row.wardNumberNew,
          wardNameOfficial: row.wardNameOfficial,
          zone: row.zone,
          matchType: 'partial_landmark',
          matchValue: query,
          landmarkName: row.landmarkName,
          landmarkType: row.landmarkType,
          description: row.description
        })));
      }
    }

    // Remove duplicates and limit results
    const uniqueResults = results.filter((result, index, self) => 
      index === self.findIndex(r => r.wardUid === result.wardUid)
    ).slice(0, 10);

    return NextResponse.json({
      query,
      type,
      results: uniqueResults,
      count: uniqueResults.length,
      suggestions: uniqueResults.length === 0 ? [
        "Try searching by ward number (e.g., '87')",
        "Try searching by area name (e.g., 'Koramangala')",
        "Try searching by PIN code (e.g., '560034')",
        "Try searching by landmark (e.g., 'Apollo Hospital')"
      ] : undefined
    });
  } catch (error) {
    console.error('Error in lookup:', error);
    return NextResponse.json(
      { error: 'Failed to perform lookup' },
      { status: 500 }
    );
  }
}
