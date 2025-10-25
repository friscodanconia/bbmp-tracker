#!/usr/bin/env python3
"""
Generate comprehensive ward aliases using Google Places API
Strategy: For each ward, search nearby areas and extract common locality names
"""

import os
import sys
from dotenv import load_dotenv
import psycopg2
import requests
import time
from collections import defaultdict

load_dotenv('.env.local')
DATABASE_URL = os.getenv('DATABASE_URL')
GOOGLE_API_KEY = os.getenv('GOOGLE_PLACES_API_KEY')

def get_nearby_localities(lat, lng, ward_name):
    """Use Google Places Nearby Search to find locality names around a ward"""
    
    # Search in a 2km radius around the ward center
    url = 'https://places.googleapis.com/v1/places:searchNearby'
    
    headers = {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': GOOGLE_API_KEY,
        'X-Goog-FieldMask': 'places.id,places.displayName,places.types,places.formattedAddress'
    }
    
    payload = {
        'locationRestriction': {
            'circle': {
                'center': {
                    'latitude': lat,
                    'longitude': lng
                },
                'radius': 2000.0  # 2km radius
            }
        },
        'includedTypes': ['locality', 'sublocality', 'neighborhood', 'administrative_area_level_3'],
        'maxResultCount': 20,
        'languageCode': 'en'
    }
    
    try:
        response = requests.post(url, headers=headers, json=payload)
        if response.ok:
            data = response.json()
            places = data.get('places', [])
            
            localities = set()
            for place in places:
                name = place.get('displayName', {}).get('text', '')
                address = place.get('formattedAddress', '')
                
                if name and name != ward_name:
                    # Extract locality name (clean up common suffixes)
                    clean_name = name.replace(' Ward', '').replace(' Village', '').strip()
                    localities.add(clean_name)
                
                # Also extract from address parts
                if address:
                    parts = [p.strip() for p in address.split(',')]
                    for part in parts[:3]:  # First 3 parts usually have locality info
                        if part and len(part) > 3 and part != 'Bengaluru' and part != ward_name:
                            clean_part = part.replace(' Ward', '').replace(' Village', '').strip()
                            localities.add(clean_part)
            
            return list(localities)
        else:
            print(f"  API Error: {response.status_code}")
            return []
    except Exception as e:
        print(f"  Error: {e}")
        return []

def search_text_for_ward(ward_name):
    """Use Text Search to find how Google refers to this ward"""
    
    url = 'https://places.googleapis.com/v1/places:searchText'
    
    headers = {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': GOOGLE_API_KEY,
        'X-Goog-FieldMask': 'places.formattedAddress'
    }
    
    payload = {
        'textQuery': f'{ward_name} Bangalore',
        'languageCode': 'en',
        'maxResultCount': 5
    }
    
    try:
        response = requests.post(url, headers=headers, json=payload)
        if response.ok:
            data = response.json()
            places = data.get('places', [])
            
            aliases = set()
            for place in places:
                address = place.get('formattedAddress', '')
                if address:
                    parts = [p.strip() for p in address.split(',')]
                    for part in parts[:4]:
                        if part and len(part) > 3 and part not in ['Bengaluru', 'Karnataka', 'India', ward_name]:
                            aliases.add(part)
            
            return list(aliases)
        else:
            return []
    except Exception as e:
        print(f"  Text search error: {e}")
        return []

def main():
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()
    
    print("=" * 70)
    print("GENERATING COMPREHENSIVE WARD ALIASES")
    print("=" * 70)
    print()
    
    # Get all wards
    cur.execute("""
        SELECT ward_uid, ward_number_new, ward_name_official 
        FROM wards 
        ORDER BY ward_number_new
    """)
    wards = cur.fetchall()
    
    total_aliases = 0
    wards_with_coords = 0
    
    # Well-known areas that we can manually map
    # These are common sub-areas that Google frequently returns
    manual_aliases = {
        # Major tech hubs
        'Whitefield': ['Kadugodi', 'Marathahalli'],
        'Electronic City': ['Electronic City Phase 1', 'Electronic City Phase 2'],
        'Marathahalli': ['Kadugodi', 'Marathahalli'],
        
        # Other common areas - add as we discover them
        # Format: 'Area Name': [potential_ward_uids or ward names to link to]
    }
    
    print(f"Found {len(wards)} wards to process")
    print(f"API Key available: {bool(GOOGLE_API_KEY)}")
    print()
    
    for ward_uid, ward_num, ward_name in wards[:10]:  # Test with first 10 wards
        print(f"Ward {ward_num}: {ward_name}")
        
        all_aliases = set()
        
        # Method 1: Text search for the ward
        text_aliases = search_text_for_ward(ward_name)
        if text_aliases:
            all_aliases.update(text_aliases)
            print(f"  Text search: {', '.join(text_aliases[:5])}")
        
        # Note: Nearby search requires lat/lng coordinates
        # We don't have these in the database yet
        # For now, we'll build from text search results
        
        if all_aliases:
            print(f"  Total aliases found: {len(all_aliases)}")
            total_aliases += len(all_aliases)
            
            # Show sample
            sample = list(all_aliases)[:5]
            for alias in sample:
                # Check if this alias would help
                cur.execute("""
                    SELECT COUNT(*) FROM ward_aliases 
                    WHERE ward_uid = %s AND LOWER(alias) = LOWER(%s)
                """, (ward_uid, alias))
                exists = cur.fetchone()[0] > 0
                
                if not exists:
                    print(f"    + '{alias}' (new)")
                else:
                    print(f"    = '{alias}' (exists)")
        else:
            print(f"  No aliases found")
        
        print()
        time.sleep(0.5)  # Rate limiting
    
    print("=" * 70)
    print(f"Summary:")
    print(f"  Total new aliases discovered: {total_aliases}")
    print(f"  Average per ward: {total_aliases/len(wards[:10]):.1f}")
    print()
    print("Next steps:")
    print("1. Review the aliases above")
    print("2. Run insert script to add to database")
    print("3. Update ward mapping logic to check aliases")
    print("=" * 70)
    
    cur.close()
    conn.close()

if __name__ == "__main__":
    main()



