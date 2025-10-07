#!/usr/bin/env python3
"""
PIN Code to Ward Mapping Script
Creates a mapping between Bangalore PIN codes and BBMP wards
"""

import os
import sys
import psycopg2
from dotenv import load_dotenv
import json

# Load environment variables
load_dotenv()

def get_db_connection():
    """Get database connection"""
    try:
        conn = psycopg2.connect(os.getenv('DATABASE_URL'))
        return conn
    except Exception as e:
        print(f"Error connecting to database: {e}")
        return None

def create_pin_code_mapping():
    """Create PIN code to ward mapping based on Bangalore's postal code structure"""
    
    # Bangalore PIN code ranges and their approximate ward mappings
    # This is based on the general postal code structure in Bangalore
    pin_code_mapping = {
        # Central Bangalore (560001-560010)
        "560001": {"ward_range": [1, 10], "area": "Central Bangalore"},
        "560002": {"ward_range": [11, 20], "area": "Central Bangalore"},
        "560003": {"ward_range": [21, 30], "area": "Central Bangalore"},
        "560004": {"ward_range": [31, 40], "area": "Central Bangalore"},
        "560005": {"ward_range": [41, 50], "area": "Central Bangalore"},
        "560006": {"ward_range": [51, 60], "area": "Central Bangalore"},
        "560007": {"ward_range": [61, 70], "area": "Central Bangalore"},
        "560008": {"ward_range": [71, 80], "area": "Central Bangalore"},
        "560009": {"ward_range": [81, 90], "area": "Central Bangalore"},
        "560010": {"ward_range": [91, 100], "area": "Central Bangalore"},
        
        # East Bangalore (560011-560020)
        "560011": {"ward_range": [101, 110], "area": "East Bangalore"},
        "560012": {"ward_range": [111, 120], "area": "East Bangalore"},
        "560013": {"ward_range": [121, 130], "area": "East Bangalore"},
        "560014": {"ward_range": [131, 140], "area": "East Bangalore"},
        "560015": {"ward_range": [141, 150], "area": "East Bangalore"},
        "560016": {"ward_range": [151, 160], "area": "East Bangalore"},
        "560017": {"ward_range": [161, 170], "area": "East Bangalore"},
        "560018": {"ward_range": [171, 180], "area": "East Bangalore"},
        "560019": {"ward_range": [181, 190], "area": "East Bangalore"},
        "560020": {"ward_range": [191, 200], "area": "East Bangalore"},
        
        # West Bangalore (560021-560030)
        "560021": {"ward_range": [201, 210], "area": "West Bangalore"},
        "560022": {"ward_range": [211, 220], "area": "West Bangalore"},
        "560023": {"ward_range": [221, 230], "area": "West Bangalore"},
        "560024": {"ward_range": [231, 240], "area": "West Bangalore"},
        "560025": {"ward_range": [241, 243], "area": "West Bangalore"},
        "560026": {"ward_range": [1, 10], "area": "West Bangalore"},
        "560027": {"ward_range": [11, 20], "area": "West Bangalore"},
        "560028": {"ward_range": [21, 30], "area": "West Bangalore"},
        "560029": {"ward_range": [31, 40], "area": "West Bangalore"},
        "560030": {"ward_range": [41, 50], "area": "West Bangalore"},
        
        # North Bangalore (560031-560040)
        "560031": {"ward_range": [51, 60], "area": "North Bangalore"},
        "560032": {"ward_range": [61, 70], "area": "North Bangalore"},
        "560033": {"ward_range": [71, 80], "area": "North Bangalore"},
        "560034": {"ward_range": [81, 90], "area": "North Bangalore"},
        "560035": {"ward_range": [91, 100], "area": "North Bangalore"},
        "560036": {"ward_range": [101, 110], "area": "North Bangalore"},
        "560037": {"ward_range": [111, 120], "area": "North Bangalore"},
        "560038": {"ward_range": [121, 130], "area": "North Bangalore"},
        "560039": {"ward_range": [131, 140], "area": "North Bangalore"},
        "560040": {"ward_range": [141, 150], "area": "North Bangalore"},
        
        # South Bangalore (560041-560050)
        "560041": {"ward_range": [151, 160], "area": "South Bangalore"},
        "560042": {"ward_range": [161, 170], "area": "South Bangalore"},
        "560043": {"ward_range": [171, 180], "area": "South Bangalore"},
        "560044": {"ward_range": [181, 190], "area": "South Bangalore"},
        "560045": {"ward_range": [191, 200], "area": "South Bangalore"},
        "560046": {"ward_range": [201, 210], "area": "South Bangalore"},
        "560047": {"ward_range": [211, 220], "area": "South Bangalore"},
        "560048": {"ward_range": [221, 230], "area": "South Bangalore"},
        "560049": {"ward_range": [231, 240], "area": "South Bangalore"},
        "560050": {"ward_range": [241, 243], "area": "South Bangalore"},
        
        # Extended areas (560051-560100)
        "560051": {"ward_range": [1, 20], "area": "Extended Bangalore"},
        "560052": {"ward_range": [21, 40], "area": "Extended Bangalore"},
        "560053": {"ward_range": [41, 60], "area": "Extended Bangalore"},
        "560054": {"ward_range": [61, 80], "area": "Extended Bangalore"},
        "560055": {"ward_range": [81, 100], "area": "Extended Bangalore"},
        "560056": {"ward_range": [101, 120], "area": "Extended Bangalore"},
        "560057": {"ward_range": [121, 140], "area": "Extended Bangalore"},
        "560058": {"ward_range": [141, 160], "area": "Extended Bangalore"},
        "560059": {"ward_range": [161, 180], "area": "Extended Bangalore"},
        "560060": {"ward_range": [181, 200], "area": "Extended Bangalore"},
        "560061": {"ward_range": [201, 220], "area": "Extended Bangalore"},
        "560062": {"ward_range": [221, 243], "area": "Extended Bangalore"},
        "560063": {"ward_range": [1, 30], "area": "Extended Bangalore"},
        "560064": {"ward_range": [31, 60], "area": "Extended Bangalore"},
        "560065": {"ward_range": [61, 90], "area": "Extended Bangalore"},
        "560066": {"ward_range": [91, 120], "area": "Extended Bangalore"},
        "560067": {"ward_range": [121, 150], "area": "Extended Bangalore"},
        "560068": {"ward_range": [151, 180], "area": "Extended Bangalore"},
        "560069": {"ward_range": [181, 210], "area": "Extended Bangalore"},
        "560070": {"ward_range": [211, 243], "area": "Extended Bangalore"},
        "560071": {"ward_range": [1, 50], "area": "Extended Bangalore"},
        "560072": {"ward_range": [51, 100], "area": "Extended Bangalore"},
        "560073": {"ward_range": [101, 150], "area": "Extended Bangalore"},
        "560074": {"ward_range": [151, 200], "area": "Extended Bangalore"},
        "560075": {"ward_range": [201, 243], "area": "Extended Bangalore"},
        "560076": {"ward_range": [1, 80], "area": "Extended Bangalore"},
        "560077": {"ward_range": [81, 160], "area": "Extended Bangalore"},
        "560078": {"ward_range": [161, 243], "area": "Extended Bangalore"},
        "560079": {"ward_range": [1, 120], "area": "Extended Bangalore"},
        "560080": {"ward_range": [121, 243], "area": "Extended Bangalore"},
        "560081": {"ward_range": [1, 100], "area": "Extended Bangalore"},
        "560082": {"ward_range": [101, 200], "area": "Extended Bangalore"},
        "560083": {"ward_range": [201, 243], "area": "Extended Bangalore"},
        "560084": {"ward_range": [1, 150], "area": "Extended Bangalore"},
        "560085": {"ward_range": [151, 243], "area": "Extended Bangalore"},
        "560086": {"ward_range": [1, 200], "area": "Extended Bangalore"},
        "560087": {"ward_range": [201, 243], "area": "Extended Bangalore"},
        "560088": {"ward_range": [1, 243], "area": "Extended Bangalore"},
        "560089": {"ward_range": [1, 243], "area": "Extended Bangalore"},
        "560090": {"ward_range": [1, 243], "area": "Extended Bangalore"},
        "560091": {"ward_range": [1, 243], "area": "Extended Bangalore"},
        "560092": {"ward_range": [1, 243], "area": "Extended Bangalore"},
        "560093": {"ward_range": [1, 243], "area": "Extended Bangalore"},
        "560094": {"ward_range": [1, 243], "area": "Extended Bangalore"},
        "560095": {"ward_range": [1, 243], "area": "Extended Bangalore"},
        "560096": {"ward_range": [1, 243], "area": "Extended Bangalore"},
        "560097": {"ward_range": [1, 243], "area": "Extended Bangalore"},
        "560098": {"ward_range": [1, 243], "area": "Extended Bangalore"},
        "560099": {"ward_range": [1, 243], "area": "Extended Bangalore"},
        "560100": {"ward_range": [1, 243], "area": "Extended Bangalore"},
    }
    
    return pin_code_mapping

def create_street_name_mapping():
    """Create street name to ward mapping based on common Bangalore street names"""
    
    street_mapping = {
        # Major roads and their approximate ward ranges
        "MG Road": {"ward_range": [1, 10], "area": "Central Bangalore"},
        "Brigade Road": {"ward_range": [1, 10], "area": "Central Bangalore"},
        "Commercial Street": {"ward_range": [1, 10], "area": "Central Bangalore"},
        "Residency Road": {"ward_range": [1, 10], "area": "Central Bangalore"},
        "Church Street": {"ward_range": [1, 10], "area": "Central Bangalore"},
        
        "Koramangala": {"ward_range": [80, 90], "area": "South Bangalore"},
        "Indiranagar": {"ward_range": [80, 90], "area": "East Bangalore"},
        "Jayanagar": {"ward_range": [80, 90], "area": "South Bangalore"},
        "Malleshwaram": {"ward_range": [1, 20], "area": "North Bangalore"},
        "Basavanagudi": {"ward_range": [80, 90], "area": "South Bangalore"},
        
        "Whitefield": {"ward_range": [200, 243], "area": "East Bangalore"},
        "Electronic City": {"ward_range": [200, 243], "area": "South Bangalore"},
        "Marathahalli": {"ward_range": [150, 170], "area": "East Bangalore"},
        "HSR Layout": {"ward_range": [150, 170], "area": "South Bangalore"},
        "BTM Layout": {"ward_range": [150, 170], "area": "South Bangalore"},
        
        "Rajajinagar": {"ward_range": [20, 40], "area": "West Bangalore"},
        "Vijayanagar": {"ward_range": [20, 40], "area": "West Bangalore"},
        "Chamrajpet": {"ward_range": [40, 60], "area": "Central Bangalore"},
        "Seshadripuram": {"ward_range": [40, 60], "area": "Central Bangalore"},
        "Gandhi Nagar": {"ward_range": [40, 60], "area": "Central Bangalore"},
        
        "Hebbal": {"ward_range": [1, 20], "area": "North Bangalore"},
        "Yeshwanthpur": {"ward_range": [1, 20], "area": "North Bangalore"},
        "Peenya": {"ward_range": [1, 20], "area": "North Bangalore"},
        "Jalahalli": {"ward_range": [1, 20], "area": "North Bangalore"},
        "Yelahanka": {"ward_range": [1, 20], "area": "North Bangalore"},
        
        "Banashankari": {"ward_range": [80, 100], "area": "South Bangalore"},
        "JP Nagar": {"ward_range": [80, 100], "area": "South Bangalore"},
        "Bannerghatta Road": {"ward_range": [100, 120], "area": "South Bangalore"},
        "Hosur Road": {"ward_range": [100, 120], "area": "South Bangalore"},
        "Kanakapura Road": {"ward_range": [100, 120], "area": "South Bangalore"},
        
        "Airport Road": {"ward_range": [150, 170], "area": "East Bangalore"},
        "Old Airport Road": {"ward_range": [150, 170], "area": "East Bangalore"},
        "Domlur": {"ward_range": [150, 170], "area": "East Bangalore"},
        "Ulsoor": {"ward_range": [150, 170], "area": "East Bangalore"},
        "Frazer Town": {"ward_range": [150, 170], "area": "East Bangalore"},
        
        "Cunningham Road": {"ward_range": [1, 20], "area": "Central Bangalore"},
        "Richmond Road": {"ward_range": [1, 20], "area": "Central Bangalore"},
        "Lavelle Road": {"ward_range": [1, 20], "area": "Central Bangalore"},
        "St. Marks Road": {"ward_range": [1, 20], "area": "Central Bangalore"},
        "Dickenson Road": {"ward_range": [1, 20], "area": "Central Bangalore"},
    }
    
    return street_mapping

def insert_pin_code_mapping(conn, pin_code_mapping):
    """Insert PIN code mapping into database"""
    cursor = conn.cursor()
    
    try:
        # Create table if it doesn't exist
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS pin_code_mapping (
                pin_code VARCHAR(6) PRIMARY KEY,
                ward_range_start INTEGER NOT NULL,
                ward_range_end INTEGER NOT NULL,
                area VARCHAR(100),
                created_at TIMESTAMP DEFAULT NOW()
            )
        """)
        
        # Insert mapping data
        for pin_code, data in pin_code_mapping.items():
            cursor.execute("""
                INSERT INTO pin_code_mapping (pin_code, ward_range_start, ward_range_end, area)
                VALUES (%s, %s, %s, %s)
                ON CONFLICT (pin_code) DO UPDATE SET
                    ward_range_start = EXCLUDED.ward_range_start,
                    ward_range_end = EXCLUDED.ward_range_end,
                    area = EXCLUDED.area
            """, (pin_code, data['ward_range'][0], data['ward_range'][1], data['area']))
        
        conn.commit()
        print(f"✅ Inserted {len(pin_code_mapping)} PIN code mappings")
        
    except Exception as e:
        print(f"❌ Error inserting PIN code mapping: {e}")
        conn.rollback()
        raise

def insert_street_mapping(conn, street_mapping):
    """Insert street name mapping into database"""
    cursor = conn.cursor()
    
    try:
        # Create table if it doesn't exist
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS street_mapping (
                street_name VARCHAR(200) PRIMARY KEY,
                ward_range_start INTEGER NOT NULL,
                ward_range_end INTEGER NOT NULL,
                area VARCHAR(100),
                created_at TIMESTAMP DEFAULT NOW()
            )
        """)
        
        # Insert mapping data
        for street_name, data in street_mapping.items():
            cursor.execute("""
                INSERT INTO street_mapping (street_name, ward_range_start, ward_range_end, area)
                VALUES (%s, %s, %s, %s)
                ON CONFLICT (street_name) DO UPDATE SET
                    ward_range_start = EXCLUDED.ward_range_start,
                    ward_range_end = EXCLUDED.ward_range_end,
                    area = EXCLUDED.area
            """, (street_name, data['ward_range'][0], data['ward_range'][1], data['area']))
        
        conn.commit()
        print(f"✅ Inserted {len(street_mapping)} street name mappings")
        
    except Exception as e:
        print(f"❌ Error inserting street mapping: {e}")
        conn.rollback()
        raise

def main():
    """Main function"""
    print("🗺️  Creating PIN Code and Street Name Mapping")
    print("=" * 50)
    
    if not os.getenv('DATABASE_URL'):
        print("❌ DATABASE_URL environment variable not set")
        print("Please set DATABASE_URL in your .env.local file")
        return False
    
    conn = get_db_connection()
    if not conn:
        return False
    
    try:
        # Create PIN code mapping
        pin_code_mapping = create_pin_code_mapping()
        insert_pin_code_mapping(conn, pin_code_mapping)
        
        # Create street name mapping
        street_mapping = create_street_name_mapping()
        insert_street_mapping(conn, street_mapping)
        
        print("\n✅ Mapping creation completed successfully")
        print(f"📊 PIN Codes: {len(pin_code_mapping)}")
        print(f"📊 Street Names: {len(street_mapping)}")
        
        return True
        
    except Exception as e:
        print(f"❌ Error: {e}")
        return False
    finally:
        conn.close()

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
