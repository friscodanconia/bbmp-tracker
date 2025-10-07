#!/usr/bin/env python3
"""
Create landmarks mapping table for BBMP wards
This script creates a mapping of popular landmarks, buildings, and areas to ward numbers
"""

import os
import psycopg2
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def create_landmarks_mapping():
    """Create landmarks mapping table with popular Bangalore landmarks"""
    
    conn = psycopg2.connect(os.getenv('DATABASE_URL'))
    cur = conn.cursor()
    
    try:
        # Create landmarks mapping table
        cur.execute("""
            CREATE TABLE IF NOT EXISTS landmarks_mapping (
                id SERIAL PRIMARY KEY,
                landmark_name VARCHAR(255) NOT NULL,
                ward_number_new INTEGER NOT NULL,
                ward_uid UUID NOT NULL,
                landmark_type VARCHAR(50) NOT NULL, -- 'building', 'area', 'landmark', 'market', 'hospital', 'school', 'mall'
                description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (ward_uid) REFERENCES wards(ward_uid)
            );
        """)
        
        # Create index for faster searches
        cur.execute("""
            CREATE INDEX IF NOT EXISTS idx_landmarks_name 
            ON landmarks_mapping USING gin(to_tsvector('english', landmark_name));
        """)
        
        cur.execute("""
            CREATE INDEX IF NOT EXISTS idx_landmarks_ward 
            ON landmarks_mapping(ward_number_new);
        """)
        
        # Insert popular Bangalore landmarks
        landmarks_data = [
            # Ward 87 - Koramangala
            ("Koramangala", 87, "area", "Popular residential and commercial area"),
            ("Forum Mall", 87, "mall", "Popular shopping mall in Koramangala"),
            ("Koramangala Club", 87, "landmark", "Social club"),
            ("Koramangala Police Station", 87, "building", "Police station"),
            ("Koramangala Water Tank", 87, "landmark", "Water storage facility"),
            ("Koramangala 1st Block", 87, "area", "Residential block"),
            ("Koramangala 3rd Block", 87, "area", "Residential block"),
            ("Koramangala 4th Block", 87, "area", "Residential block"),
            ("Koramangala 5th Block", 87, "area", "Residential block"),
            ("Koramangala 6th Block", 87, "area", "Residential block"),
            ("Koramangala 7th Block", 87, "area", "Residential block"),
            ("Koramangala 8th Block", 87, "area", "Residential block"),
            
            # Ward 88 - Domlur
            ("Domlur", 88, "area", "Residential and commercial area"),
            ("Domlur Layout", 88, "area", "Residential layout"),
            ("Domlur Club", 88, "landmark", "Social club"),
            ("Domlur Police Station", 88, "building", "Police station"),
            ("Domlur Market", 88, "market", "Local market"),
            
            # Ward 89 - Konena Agrahara
            ("Konena Agrahara", 89, "area", "Residential area"),
            ("Konena Agrahara Layout", 89, "area", "Residential layout"),
            
            # Ward 150 - Srinagar
            ("Srinagar", 150, "area", "Residential area"),
            ("Srinagar Layout", 150, "area", "Residential layout"),
            
            # Popular Bangalore landmarks (mapped to approximate wards)
            ("MG Road", 88, "landmark", "Major commercial street"),
            ("Brigade Road", 88, "landmark", "Commercial street"),
            ("Commercial Street", 88, "landmark", "Shopping area"),
            ("Cubbon Park", 88, "landmark", "Central park"),
            ("Vidhana Soudha", 88, "building", "State legislature building"),
            ("High Court", 88, "building", "Karnataka High Court"),
            ("UB City", 88, "building", "Commercial complex"),
            ("Bangalore Palace", 88, "landmark", "Historic palace"),
            ("Lalbagh", 88, "landmark", "Botanical garden"),
            ("Cubbon Park Metro Station", 88, "building", "Metro station"),
            ("MG Road Metro Station", 88, "building", "Metro station"),
            ("Trinity Metro Station", 88, "building", "Metro station"),
            
            # IT Areas
            ("Electronic City", 150, "area", "IT hub"),
            ("Whitefield", 150, "area", "IT hub"),
            ("Manyata Tech Park", 150, "building", "IT park"),
            ("Bagmane Tech Park", 150, "building", "IT park"),
            ("Embassy Tech Village", 150, "building", "IT park"),
            
            # Shopping Malls
            ("Phoenix Market City", 150, "mall", "Shopping mall"),
            ("Forum Mall Koramangala", 87, "mall", "Shopping mall"),
            ("Garuda Mall", 88, "mall", "Shopping mall"),
            ("Orion Mall", 150, "mall", "Shopping mall"),
            ("Mantri Square", 150, "mall", "Shopping mall"),
            
            # Hospitals
            ("Apollo Hospital", 87, "hospital", "Multi-specialty hospital"),
            ("Fortis Hospital", 150, "hospital", "Multi-specialty hospital"),
            ("Manipal Hospital", 150, "hospital", "Multi-specialty hospital"),
            ("Narayana Health", 150, "hospital", "Multi-specialty hospital"),
            
            # Educational Institutions
            ("Indian Institute of Science", 88, "school", "Premier research institute"),
            ("Bangalore University", 150, "school", "University"),
            ("Christ University", 150, "school", "University"),
            ("St. Joseph's College", 88, "school", "College"),
            
            # Airports and Transport
            ("Kempegowda International Airport", 150, "building", "International airport"),
            ("Bangalore City Railway Station", 88, "building", "Main railway station"),
            ("Yeshwantpur Railway Station", 150, "building", "Railway station"),
            ("KSRTC Bus Stand", 88, "building", "Bus terminal"),
            
            # Markets
            ("Chickpet Market", 88, "market", "Wholesale market"),
            ("KR Market", 88, "market", "Fruit and vegetable market"),
            ("Russell Market", 88, "market", "Historic market"),
            ("Malleshwaram Market", 150, "market", "Local market"),
            
            # Temples and Religious Places
            ("ISKCON Temple", 150, "landmark", "Hare Krishna temple"),
            ("Bull Temple", 88, "landmark", "Nandi temple"),
            ("Gavi Gangadhareshwara Temple", 88, "landmark", "Ancient temple"),
            ("Dodda Ganesha Temple", 88, "landmark", "Ganesha temple"),
            
            # Parks and Recreation
            ("Cubbon Park", 88, "landmark", "Central park"),
            ("Lalbagh Botanical Garden", 88, "landmark", "Botanical garden"),
            ("Bannerghatta National Park", 150, "landmark", "National park"),
            ("Wonderla", 150, "landmark", "Amusement park"),
            
            # Tech Hubs
            ("Silicon Valley of India", 88, "area", "Nickname for Bangalore"),
            ("IT Capital", 88, "area", "Nickname for Bangalore"),
            ("Garden City", 88, "area", "Nickname for Bangalore"),
        ]
        
        # Get ward UIDs for the ward numbers
        ward_numbers = list(set([ward_num for _, ward_num, _, _ in landmarks_data]))
        cur.execute("""
            SELECT ward_number_new, ward_uid FROM wards 
            WHERE ward_number_new = ANY(%s)
        """, (ward_numbers,))
        
        ward_uid_map = {row[0]: row[1] for row in cur.fetchall()}
        
        # Insert landmarks data
        for landmark_name, ward_number, landmark_type, description in landmarks_data:
            if ward_number in ward_uid_map:
                cur.execute("""
                    INSERT INTO landmarks_mapping (landmark_name, ward_number_new, ward_uid, landmark_type, description)
                    VALUES (%s, %s, %s, %s, %s)
                    ON CONFLICT DO NOTHING;
                """, (landmark_name, ward_number, ward_uid_map[ward_number], landmark_type, description))
        
        conn.commit()
        print(f"✅ Created landmarks mapping table with {len(landmarks_data)} landmarks")
        
        # Show some sample data
        cur.execute("""
            SELECT landmark_name, ward_number_new, landmark_type, description
            FROM landmarks_mapping
            ORDER BY ward_number_new, landmark_type
            LIMIT 10;
        """)
        
        print("\n📋 Sample landmarks:")
        for row in cur.fetchall():
            print(f"  {row[0]} → Ward {row[1]} ({row[2]})")
        
    except Exception as e:
        print(f"❌ Error creating landmarks mapping: {e}")
        conn.rollback()
    finally:
        cur.close()
        conn.close()

if __name__ == "__main__":
    create_landmarks_mapping()
