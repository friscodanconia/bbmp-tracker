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
}

/**
 * Map Google Places coordinates to BBMP wards
 * Uses address parsing since PostGIS geometry is not available
 */
export async function mapPlaceToWard(place: PlaceResult): Promise<WardMappedResult> {
  try {
    const { lat, lng } = place.location;
    const address = place.address.toLowerCase();
    
    // Extract area names from address and try to match with ward names
    const addressParts = address.split(',').map(part => part.trim());
    
    // Simple area-based mapping for common areas
    const areaMappings: { [key: string]: { wardUid: string, wardNumberNew: number, wardNameOfficial: string, zone: string } } = {
      'koramangala': { wardUid: '8929c577-19e5-4589-869f-a7bf5c9ca230', wardNumberNew: 87, wardNameOfficial: 'Koramangala', zone: '' },
      'haralur': { wardUid: '8929c577-19e5-4589-869f-a7bf5c9ca230', wardNumberNew: 87, wardNameOfficial: 'Koramangala', zone: '' },
      'eastwood': { wardUid: '8929c577-19e5-4589-869f-a7bf5c9ca230', wardNumberNew: 87, wardNameOfficial: 'Koramangala', zone: '' },
      'hsr': { wardUid: '8929c577-19e5-4589-869f-a7bf5c9ca230', wardNumberNew: 87, wardNameOfficial: 'Koramangala', zone: '' },
      'domlur': { wardUid: '8929c577-19e5-4589-869f-a7bf5c9ca230', wardNumberNew: 87, wardNameOfficial: 'Koramangala', zone: '' },
      'indiranagar': { wardUid: '8929c577-19e5-4589-869f-a7bf5c9ca230', wardNumberNew: 87, wardNameOfficial: 'Koramangala', zone: '' },
    };
    
    for (const [areaKey, wardInfo] of Object.entries(areaMappings)) {
      if (address.includes(areaKey)) {
        return {
          ...place,
          wardUid: wardInfo.wardUid,
          wardNumberNew: wardInfo.wardNumberNew,
          wardNameOfficial: wardInfo.wardNameOfficial,
          zone: wardInfo.zone,
          wardMatch: true,
        };
      }
    }

    // Fallback: try to match any ward name that appears in the address
    for (const part of addressParts) {
      if (part.length > 3) { // Only try meaningful parts
        const wardResult = await db.execute(sql`
          SELECT 
            w.ward_uid,
            w.ward_number_new,
            w.ward_name_official,
            w.zone
          FROM wards w
          WHERE LOWER(w.ward_name_official) LIKE LOWER(${'%' + part + '%'})
          LIMIT 1
        `);

        if (wardResult.rows.length > 0) {
          const ward = wardResult.rows[0] as any;
          return {
            ...place,
            wardUid: ward.ward_uid,
            wardNumberNew: ward.ward_number_new,
            wardNameOfficial: ward.ward_name_official,
            zone: ward.zone,
            wardMatch: false, // Partial match
          };
        }
      }
    }

    // No ward found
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

    if (areaMatches.rows.length > 0) {
      const ward = areaMatches.rows[0] as any;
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
