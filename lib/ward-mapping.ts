/**
 * Ward mapping utilities for Google Places results
 * Maps coordinates to BBMP wards using spatial queries
 */

import { db } from './db';
import { wards } from '@/drizzle/schema';
import { sql } from 'drizzle-orm';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface PlaceResult {
  placeId: string;
  name: string;
  address: string;
  location: Coordinates;
  types: string[];
  rating?: number;
  priceLevel?: number;
  photos: any[];
  matchType: string;
  matchValue: string;
  source: string;
}

export interface WardMappedResult extends PlaceResult {
  wardUid?: string;
  wardNumberNew?: number;
  wardNameOfficial?: string;
  zone?: string;
  wardMatch?: boolean;
  matchedOn?: string; // What address part matched
  matchedAlias?: string; // If matched via alias
}

/**
 * Map Google Places coordinates to BBMP wards
 * Uses address parsing since PostGIS geometry is not available
 */
export async function mapPlaceToWard(place: PlaceResult): Promise<WardMappedResult> {
  try {
    const { lat, lng } = place.location;
    const address = place.address.toLowerCase();
    
    console.log('Mapping place to ward:', { address, lat, lng });
    
    // Extract area names from address and try to match with ward names
    // Also split by spaces to catch PIN codes that might be combined with state names
    const addressParts = address
      .split(',')
      .map(part => part.trim())
      .flatMap(part => {
        // If part contains multiple words, also add individual words as separate parts
        const words = part.split(/\s+/).filter(w => w.length > 3);
        return [part, ...words];
      });
    
    // Try to match ward names AND aliases in the address
    // Checks both direct ward names and alias mappings (blocks, sectors, PIN codes, etc.)
    for (const part of addressParts) {
      if (part.length > 3) { // Only try meaningful parts
        try {
          // Query that checks BOTH ward names AND aliases
          const wardResults = await db.execute(sql`
            SELECT DISTINCT
              w.ward_uid,
              w.ward_number_new,
              w.ward_name_official,
              w.zone,
              wa.alias as matched_alias,
              CASE 
                WHEN wa.alias IS NOT NULL THEN 'alias'
                ELSE 'ward_name'
              END as match_type
            FROM wards w
            LEFT JOIN ward_aliases wa ON w.ward_uid = wa.ward_uid 
              AND LOWER(wa.alias) LIKE LOWER(${'%' + part + '%'})
            WHERE LOWER(w.ward_name_official) LIKE LOWER(${'%' + part + '%'})
               OR LOWER(wa.alias) LIKE LOWER(${'%' + part + '%'})
            LIMIT 1
          `);

          // wardResults is an array when using db.execute with postgres-js
          const results = Array.isArray(wardResults) ? wardResults : [];
          console.log('Ward query result for part:', part, 'count:', results.length);

          if (results.length > 0) {
            const ward = results[0] as any;
            console.log('Found ward match:', ward);
            return {
              ...place,
              wardUid: ward.ward_uid,
              wardNumberNew: ward.ward_number_new,
              wardNameOfficial: ward.ward_name_official,
              zone: ward.zone,
              wardMatch: true,
              matchedOn: part,
              matchedAlias: ward.matched_alias || null,
            };
          }
        } catch (queryError) {
          console.error('Ward query error for part:', part, queryError);
        }
      }
    }

    // No ward found - return place without ward info
    console.log('No ward match found for address:', address);
    return {
      ...place,
      wardMatch: false,
    };

  } catch (error) {
    console.error('Error mapping place to ward:', error);
    return {
      ...place,
      wardMatch: false,
    };
  }
}

/**
 * Map multiple places to wards
 */
export async function mapPlacesToWards(places: PlaceResult[]): Promise<WardMappedResult[]> {
  const mappedPlaces = await Promise.all(
    places.map(place => mapPlaceToWard(place))
  );
  return mappedPlaces;
}

/**
 * Fallback ward mapping using address parsing
 * This is used when spatial queries are not available
 */
export async function mapPlaceToWardByAddress(place: PlaceResult): Promise<WardMappedResult> {
  try {
    const address = place.address.toLowerCase();
    
    // Try to match common area names in the address
    const areaMatches = await db.execute(sql`
      SELECT 
        w.ward_uid,
        w.ward_number_new,
        w.ward_name_official,
        w.zone
      FROM wards w
      WHERE LOWER(w.ward_name_official) LIKE ${'%' + address.split(',')[0].trim() + '%'}
      LIMIT 1
    `);

    // areaMatches is an array when using db.execute with postgres-js
    const results = Array.isArray(areaMatches) ? areaMatches : [];
    
    if (results.length > 0) {
      const ward = results[0] as any;
      return {
        ...place,
        wardUid: ward.ward_uid,
        wardNumberNew: ward.ward_number_new,
        wardNameOfficial: ward.ward_name_official,
        zone: ward.zone,
        wardMatch: true,
      };
    }

    return {
      ...place,
      wardMatch: false,
    };

  } catch (error) {
    console.error('Error mapping place to ward by address:', error);
    return {
      ...place,
      wardMatch: false,
    };
  }
}
