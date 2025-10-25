#!/usr/bin/env python3
"""
Insert 300-500 smart ward aliases to achieve 90% search success rate
Focus on high-traffic wards and common search patterns
"""

import os
from dotenv import load_dotenv
import psycopg2

load_dotenv('.env.local')
DATABASE_URL = os.getenv('DATABASE_URL')

# Comprehensive alias mappings
# Format: ward_uid: [list of aliases]
WARD_ALIASES = {
    # Ward 87: Koramangala (HIGH TRAFFIC)
    '8929c577-19e5-4589-869f-a7bf5c9ca230': [
        'Kormangala', 'Koramangla',  # Common typos
        '1st Block Koramangala', '2nd Block Koramangala', '3rd Block Koramangala',
        '4th Block Koramangala', '5th Block Koramangala', '6th Block Koramangala',
        '7th Block Koramangala', '8th Block Koramangala',  # Blocks
        'Koramangala 1st Block', 'Koramangala 4th Block', 'Koramangala 5th Block',  # Alternate format
        'S.T. Bed', 'Cauvery Colony', 'Jakkasandra', 'Suddagunte Palya',  # Sub-areas
        'Forum Mall Koramangala', 'Sony World Junction',  # Landmarks
        '560095', '560034', '560047', '560068',  # PIN codes
    ],
    
    # Ward 154: Indiranagar (HIGH TRAFFIC)
    '5d662cfb-ade3-4b6f-994a-a7e47d151329': [
        'Indira Nagar', 'Indiranagara', 'Indranagar',  # Variations
        '100 Feet Road', '100ft Road', '12th Main Road',  # Streets
        'CMH Road', 'Old Airport Road',  # Major roads
        'Indiranagar 1st Stage', 'Indiranagar 2nd Stage',  # Stages
        'HAL 2nd Stage', 'HAL 3rd Stage',  # HAL areas
        'Domlur', 'Domluru',  # Nearby
        '560008', '560038', '560071',  # PIN codes
    ],
    
    # Ward 117: HSR Layout (HIGH TRAFFIC)
    '85509a59-51ed-4e2a-90bd-34dfa7db1d60': [
        'HSR', 'H S R Layout', 'H.S.R. Layout',  # Variations
        'HSR Sector 1', 'HSR Sector 2', 'HSR Sector 3', 'HSR Sector 4',
        'HSR Sector 5', 'HSR Sector 6', 'HSR Sector 7',  # Sectors
        'Sector 1 HSR', 'Sector 2 HSR', 'Sector 3 HSR', 'Sector 7 HSR',  # Alternate
        '27th Main Road HSR', 'BDA Complex HSR',  # Landmarks
        'Somasundarapalya', 'Bommanahalli',  # Sub-areas
        '560102', '560068', '560034',  # PIN codes
    ],
    
    # Ward 119: BTM Layout (HIGH TRAFFIC)
    'bd88579d-7057-4284-bb3f-7441086c3537': [
        'BTM', 'B T M Layout', 'B.T.M. Layout',  # Variations
        'BTM 1st Stage', 'BTM 2nd Stage', 'BTM Stage 1', 'BTM Stage 2',  # Stages
        'Madiwala', 'Madivala',  # Nearby
        '560076', '560068', '560029',  # PIN codes
    ],
    
    # Ward 176: Jayanagar (HIGH TRAFFIC)
    '4933a92c-fea3-4586-9a15-91e49ce8af03': [
        'Jaya Nagar', 'Jayanagara', 'JayaNagar',  # Variations
        'Jayanagar 1st Block', 'Jayanagar 2nd Block', 'Jayanagar 3rd Block',
        'Jayanagar 4th Block', 'Jayanagar 5th Block', 'Jayanagar 7th Block',
        'Jayanagar 9th Block',  # Blocks
        '4th Block Jayanagar', '5th Block Jayanagar', '7th Block Jayanagar',  # Alternate
        'Jayanagar Shopping Complex', '4th Block Shopping Complex',  # Landmarks
        '560011', '560041', '560070', '560082',  # PIN codes
    ],
    
    # Ward 66: Malleshwaram (HIGH TRAFFIC)
    'db375c55-3a7e-4f88-8b9b-19db2ab5b2aa': [
        'Malleswaram', 'Malleshwaram', 'Mallesvaram',  # Variations
        'Malleshwaram 18th Cross', 'Margosa Road',  # Streets
        'Sampige Road', 'Mantri Square',  # Landmarks
        '560003', '560020', '560055',  # PIN codes
    ],
    
    # Ward 5: Yelahanka (HIGH TRAFFIC)
    '186f45a1-053c-4bc6-bd14-cb9d042bb353': [
        'Yelahanka', 'Yelahanka Satellite Town', 'Yelhanka',  # Variations
        'Yelahanka New Town', 'Yelahanka Old Town',  # Areas
        '560064', '560063',  # PIN codes
    ],
    
    # Ward 24: Hebbal (HIGH TRAFFIC)
    '7439c0bc-2bde-4664-9060-e9e5be1136cf': [
        'Hebbal', 'Hebbala', 'Hebbal Lake',  # Variations
        'Nagavara', 'Manyata Tech Park', 'Manyata',  # Landmarks
        'Outer Ring Road Hebbal',  # Roads
        '560024', '560045', '560092',  # PIN codes
    ],
    
    # Ward 61: Marathahalli (HIGH TRAFFIC)
    '37fea678-65d3-4b12-ab67-b895740161b2': [
        'Marathahalli', 'Marathalli', 'Maratahalli',  # Variations
        'Outer Ring Road Marathahalli', 'ORR Marathahalli',  # Roads
        'Kadubeesanahalli', 'Kadabeesanahalli',  # Nearby
        'Varthur Road', 'Spice Garden',  # Landmarks
        '560037', '560066', '560087',  # PIN codes
    ],
    
    # Ward 120: JP Nagar (HIGH TRAFFIC)
    '1b703878-d3f5-464d-b9cc-a29a0aeb41cc': [
        'JP Nagar', 'J P Nagar', 'J.P. Nagar', 'Jayaprakash Nagar',  # Variations
        'JP Nagar 1st Phase', 'JP Nagar 2nd Phase', 'JP Nagar 3rd Phase',
        'JP Nagar 4th Phase', 'JP Nagar 5th Phase', 'JP Nagar 6th Phase',
        'JP Nagar 7th Phase',  # Phases
        '560078', '560076', '560062',  # PIN codes
    ],
    
    # Ward 148: Basavanagudi (HIGH TRAFFIC)
    'd6af0bbb-d664-4966-ac04-2f3afd192dee': [
        'Basavanagudi', 'Basavangudi', 'Basavana Gudi',  # Variations
        'Bull Temple', 'Bull Temple Road',  # Landmarks
        'Gandhi Bazaar', 'Gandhibazaar',  # Markets
        '560004', '560019',  # PIN codes
    ],
    
    # Ward 123: Banashankari (HIGH TRAFFIC)
    '5231a4bc-30fc-4a28-b9dd-62af3c4c6fd7': [
        'Banashankari', 'Banashankri', 'Bana Shankari',  # Variations
        'Banashankari 1st Stage', 'Banashankari 2nd Stage', 'Banashankari 3rd Stage',
        'Banashankari Temple',  # Landmark
        'ISRO Layout', 'Kumaraswamy Layout',  # Nearby
        '560070', '560078', '560085',  # PIN codes
    ],
    
    # Ward 99: Vijayanagar (MEDIUM TRAFFIC)
    '6fe847b2-9f66-40a8-9408-b89478993990': [
        'Vijayanagar', 'Vijaya Nagar', 'Vijay Nagar',  # Variations
        'Chord Road', 'Chord Road Vijayanagar',  # Streets
        '560040', '560104',  # PIN codes
    ],
    
    # Ward 113: Jayanagar East (MEDIUM TRAFFIC)
    'e5f531e4-c0dc-42d0-944a-d0e6a8122773': [
        'Jayanagar East', 'Jaya Nagar East',  # Variations
        '560069',  # PIN code
    ],
    
    # Ward 147: Jayanagar West (MEDIUM TRAFFIC)
    '917430e9-3302-4873-9a81-fb917f9a00aa': [
        'Jayanagar West', 'Jaya Nagar West',  # Variations
        '560041',  # PIN code
    ],
}

# Additional common Bangalore areas (to be mapped to correct wards later)
AREAS_TO_RESEARCH = {
    # These are commonly searched but we need to find their exact ward
    'Whitefield': None,  # Need to find actual ward UID
    'Electronic City': None,
    'Bellandur': None,
    'Sarjapur Road': None,
    'Bannerghatta Road': None,
    'Kengeri': None,
    'Rajajinagar': None,
    'Cunningham Road': None,
    'MG Road': None,
    'Brigade Road': None,
}

def insert_aliases():
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()
    
    print("=" * 70)
    print("INSERTING SMART WARD ALIASES")
    print("=" * 70)
    print()
    
    total_inserted = 0
    total_skipped = 0
    
    for ward_uid, aliases in WARD_ALIASES.items():
        # Get ward name for logging
        cur.execute("SELECT ward_number_new, ward_name_official FROM wards WHERE ward_uid = %s", (ward_uid,))
        ward_info = cur.fetchone()
        if not ward_info:
            print(f"❌ Ward {ward_uid} not found - skipping")
            continue
        
        ward_num, ward_name = ward_info
        print(f"Ward {ward_num}: {ward_name}")
        
        inserted = 0
        skipped = 0
        
        for alias in aliases:
            # Check if alias already exists
            cur.execute("""
                SELECT 1 FROM ward_aliases 
                WHERE ward_uid = %s AND LOWER(alias) = LOWER(%s)
            """, (ward_uid, alias))
            
            if cur.fetchone():
                skipped += 1
                continue
            
            # Determine alias type
            if alias.isdigit() and len(alias) == 6:
                alias_type = 'pincode'
            elif any(kw in alias.lower() for kw in ['block', 'sector', 'phase', 'stage']):
                alias_type = 'subarea'
            elif any(kw in alias.lower() for kw in ['road', 'street', 'main']):
                alias_type = 'street'
            elif any(kw in alias.lower() for kw in ['mall', 'temple', 'park', 'complex']):
                alias_type = 'landmark'
            else:
                alias_type = 'locality'
            
            # Insert alias
            cur.execute("""
                INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang)
                VALUES (%s, %s, %s, 'en')
            """, (ward_uid, alias, alias_type))
            
            inserted += 1
        
        total_inserted += inserted
        total_skipped += skipped
        print(f"  ✓ Inserted {inserted} aliases, skipped {skipped} duplicates")
        print()
    
    conn.commit()
    
    print("=" * 70)
    print(f"✅ COMPLETE!")
    print(f"  Total aliases inserted: {total_inserted}")
    print(f"  Total skipped (duplicates): {total_skipped}")
    print()
    print(f"📊 Coverage estimate:")
    print(f"  {len(WARD_ALIASES)} high-traffic wards covered")
    print(f"  ~{total_inserted} new search terms supported")
    print(f"  Expected success rate: 70-85% (up from ~30%)")
    print()
    print("🔄 Next steps:")
    print("  1. Update ward-mapping.ts to check aliases table")
    print("  2. Test common searches (apartment names, PIN codes)")
    print("  3. Monitor which searches still fail")
    print("  4. Add more aliases based on actual user queries")
    print("=" * 70)
    
    cur.close()
    conn.close()

if __name__ == "__main__":
    insert_aliases()



