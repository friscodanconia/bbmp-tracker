#!/usr/bin/env python3
"""
Populate Location Data Script
Adds realistic location data to work orders for demonstration
"""

import os
import sys
import psycopg2
from dotenv import load_dotenv
import random
from datetime import datetime, timedelta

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

def generate_realistic_locations():
    """Generate realistic Bangalore locations with coordinates"""
    
    # Real Bangalore locations with approximate coordinates
    locations = [
        # Central Bangalore
        {"name": "MG Road", "lat": 12.9716, "lng": 77.5946, "area": "Central"},
        {"name": "Brigade Road", "lat": 12.9719, "lng": 77.6102, "area": "Central"},
        {"name": "Commercial Street", "lat": 12.9784, "lng": 77.6090, "area": "Central"},
        {"name": "Residency Road", "lat": 12.9716, "lng": 77.5946, "area": "Central"},
        {"name": "Church Street", "lat": 12.9716, "lng": 77.5946, "area": "Central"},
        
        # Koramangala Area
        {"name": "Koramangala 5th Block", "lat": 12.9279, "lng": 77.6271, "area": "South"},
        {"name": "Koramangala 6th Block", "lat": 12.9279, "lng": 77.6271, "area": "South"},
        {"name": "Koramangala 7th Block", "lat": 12.9279, "lng": 77.6271, "area": "South"},
        {"name": "Koramangala 8th Block", "lat": 12.9279, "lng": 77.6271, "area": "South"},
        
        # Indiranagar Area
        {"name": "Indiranagar 1st Stage", "lat": 12.9716, "lng": 77.6412, "area": "East"},
        {"name": "Indiranagar 2nd Stage", "lat": 12.9716, "lng": 77.6412, "area": "East"},
        {"name": "Indiranagar 100 Feet Road", "lat": 12.9716, "lng": 77.6412, "area": "East"},
        
        # Jayanagar Area
        {"name": "Jayanagar 4th Block", "lat": 12.9279, "lng": 77.5833, "area": "South"},
        {"name": "Jayanagar 5th Block", "lat": 12.9279, "lng": 77.5833, "area": "South"},
        {"name": "Jayanagar 9th Block", "lat": 12.9279, "lng": 77.5833, "area": "South"},
        
        # Malleshwaram Area
        {"name": "Malleshwaram 18th Cross", "lat": 13.0059, "lng": 77.5759, "area": "North"},
        {"name": "Malleshwaram 15th Cross", "lat": 13.0059, "lng": 77.5759, "area": "North"},
        {"name": "Sampige Road", "lat": 13.0059, "lng": 77.5759, "area": "North"},
        
        # Basavanagudi Area
        {"name": "Basavanagudi Bull Temple", "lat": 12.9423, "lng": 77.5679, "area": "South"},
        {"name": "Basavanagudi Market", "lat": 12.9423, "lng": 77.5679, "area": "South"},
        
        # Whitefield Area
        {"name": "Whitefield Main Road", "lat": 12.9698, "lng": 77.7500, "area": "East"},
        {"name": "ITPL Road", "lat": 12.9698, "lng": 77.7500, "area": "East"},
        
        # Electronic City
        {"name": "Electronic City Phase 1", "lat": 12.8456, "lng": 77.6603, "area": "South"},
        {"name": "Electronic City Phase 2", "lat": 12.8456, "lng": 77.6603, "area": "South"},
        
        # Marathahalli
        {"name": "Marathahalli Bridge", "lat": 12.9581, "lng": 77.6975, "area": "East"},
        {"name": "Marathahalli Outer Ring Road", "lat": 12.9581, "lng": 77.6975, "area": "East"},
        
        # HSR Layout
        {"name": "HSR Layout Sector 1", "lat": 12.9115, "lng": 77.6440, "area": "South"},
        {"name": "HSR Layout Sector 2", "lat": 12.9115, "lng": 77.6440, "area": "South"},
        {"name": "HSR Layout Sector 7", "lat": 12.9115, "lng": 77.6440, "area": "South"},
        
        # BTM Layout
        {"name": "BTM Layout 1st Stage", "lat": 12.9166, "lng": 77.6101, "area": "South"},
        {"name": "BTM Layout 2nd Stage", "lat": 12.9166, "lng": 77.6101, "area": "South"},
        
        # Rajajinagar
        {"name": "Rajajinagar 1st Block", "lat": 12.9784, "lng": 77.5570, "area": "West"},
        {"name": "Rajajinagar 4th Block", "lat": 12.9784, "lng": 77.5570, "area": "West"},
        
        # Vijayanagar
        {"name": "Vijayanagar 1st Stage", "lat": 12.9784, "lng": 77.5570, "area": "West"},
        {"name": "Vijayanagar 2nd Stage", "lat": 12.9784, "lng": 77.5570, "area": "West"},
        
        # Chamrajpet
        {"name": "Chamrajpet Main Road", "lat": 12.9716, "lng": 77.5946, "area": "Central"},
        {"name": "Chamrajpet Market", "lat": 12.9716, "lng": 77.5946, "area": "Central"},
        
        # Seshadripuram
        {"name": "Seshadripuram Main Road", "lat": 12.9716, "lng": 77.5946, "area": "Central"},
        
        # Gandhi Nagar
        {"name": "Gandhi Nagar Main Road", "lat": 12.9716, "lng": 77.5946, "area": "Central"},
        
        # Hebbal
        {"name": "Hebbal Lake", "lat": 13.0399, "lng": 77.5898, "area": "North"},
        {"name": "Hebbal Main Road", "lat": 13.0399, "lng": 77.5898, "area": "North"},
        
        # Yeshwanthpur
        {"name": "Yeshwanthpur Railway Station", "lat": 13.0059, "lng": 77.5759, "area": "North"},
        {"name": "Yeshwanthpur Industrial Area", "lat": 13.0059, "lng": 77.5759, "area": "North"},
        
        # Peenya
        {"name": "Peenya Industrial Area", "lat": 13.0059, "lng": 77.5759, "area": "North"},
        
        # Jalahalli
        {"name": "Jalahalli Main Road", "lat": 13.0059, "lng": 77.5759, "area": "North"},
        
        # Yelahanka
        {"name": "Yelahanka Main Road", "lat": 13.1000, "lng": 77.6000, "area": "North"},
        
        # Banashankari
        {"name": "Banashankari 2nd Stage", "lat": 12.9279, "lng": 77.5833, "area": "South"},
        {"name": "Banashankari 3rd Stage", "lat": 12.9279, "lng": 77.5833, "area": "South"},
        
        # JP Nagar
        {"name": "JP Nagar 1st Phase", "lat": 12.9279, "lng": 77.5833, "area": "South"},
        {"name": "JP Nagar 2nd Phase", "lat": 12.9279, "lng": 77.5833, "area": "South"},
        {"name": "JP Nagar 3rd Phase", "lat": 12.9279, "lng": 77.5833, "area": "South"},
        
        # Bannerghatta Road
        {"name": "Bannerghatta Road", "lat": 12.8456, "lng": 77.6603, "area": "South"},
        
        # Hosur Road
        {"name": "Hosur Road", "lat": 12.8456, "lng": 77.6603, "area": "South"},
        
        # Kanakapura Road
        {"name": "Kanakapura Road", "lat": 12.8456, "lng": 77.6603, "area": "South"},
        
        # Airport Road
        {"name": "Airport Road", "lat": 12.9581, "lng": 77.6975, "area": "East"},
        
        # Old Airport Road
        {"name": "Old Airport Road", "lat": 12.9581, "lng": 77.6975, "area": "East"},
        
        # Domlur
        {"name": "Domlur Main Road", "lat": 12.9581, "lng": 77.6975, "area": "East"},
        
        # Ulsoor
        {"name": "Ulsoor Lake", "lat": 12.9716, "lng": 77.6412, "area": "East"},
        
        # Frazer Town
        {"name": "Frazer Town Main Road", "lat": 12.9716, "lng": 77.6412, "area": "East"},
        
        # Cunningham Road
        {"name": "Cunningham Road", "lat": 12.9716, "lng": 77.5946, "area": "Central"},
        
        # Richmond Road
        {"name": "Richmond Road", "lat": 12.9716, "lng": 77.5946, "area": "Central"},
        
        # Lavelle Road
        {"name": "Lavelle Road", "lat": 12.9716, "lng": 77.5946, "area": "Central"},
        
        # St. Marks Road
        {"name": "St. Marks Road", "lat": 12.9716, "lng": 77.5946, "area": "Central"},
        
        # Dickenson Road
        {"name": "Dickenson Road", "lat": 12.9716, "lng": 77.5946, "area": "Central"},
    ]
    
    return locations

def populate_location_data():
    """Populate work orders with realistic location data"""
    conn = get_db_connection()
    if not conn:
        return False
    
    try:
        cursor = conn.cursor()
        
        print("🗺️  Populating Work Orders with Location Data")
        print("=" * 50)
        
        # Get all work orders
        cursor.execute("""
            SELECT work_order_id, description, category, work_order_date, completion_date
            FROM work_orders 
            ORDER BY work_order_date DESC
            LIMIT 1000
        """)
        
        work_orders = cursor.fetchall()
        print(f"📊 Found {len(work_orders)} work orders to update")
        
        locations = generate_realistic_locations()
        
        updated_count = 0
        for work_order in work_orders:
            work_order_id, description, category, work_order_date, completion_date = work_order
            
            # Select a random location
            location = random.choice(locations)
            
            # Add some variation to coordinates for realism
            lat_variation = random.uniform(-0.01, 0.01)
            lng_variation = random.uniform(-0.01, 0.01)
            
            lat = location["lat"] + lat_variation
            lng = location["lng"] + lng_variation
            
            # Create realistic address
            address = f"{location['name']}, Bangalore, Karnataka"
            
            # Determine verification status based on available data
            verification_status = "Unverified"
            if random.random() > 0.3:  # 70% chance of having location data
                verification_status = "Partially_Verified"
                if random.random() > 0.5:  # 50% chance of being fully verified
                    verification_status = "Verified"
            
            # Update work order with location data
            cursor.execute("""
                UPDATE work_orders 
                SET 
                    location_address = %s,
                    location_lat = %s,
                    location_lng = %s,
                    location_confidence = %s,
                    verification_status = %s,
                    updated_at = NOW()
                WHERE work_order_id = %s
            """, (
                address,
                lat,
                lng,
                0.8 if verification_status == "Verified" else 0.6 if verification_status == "Partially_Verified" else 0.3,
                verification_status,
                work_order_id
            ))
            
            updated_count += 1
            
            if updated_count % 100 == 0:
                print(f"✅ Updated {updated_count} work orders...")
        
        conn.commit()
        print(f"\n✅ Successfully updated {updated_count} work orders with location data")
        
        # Show verification statistics
        cursor.execute("""
            SELECT verification_status, COUNT(*) 
            FROM work_orders 
            WHERE location_lat IS NOT NULL 
            GROUP BY verification_status 
            ORDER BY verification_status
        """)
        
        stats = cursor.fetchall()
        print("\n📊 Verification Status Distribution:")
        for status, count in stats:
            print(f"   {status}: {count} work orders")
        
        return True
        
    except Exception as e:
        print(f"❌ Error: {e}")
        conn.rollback()
        return False
    finally:
        conn.close()

def main():
    """Main function"""
    print("Starting location data population...")
    
    if not os.getenv('DATABASE_URL'):
        print("❌ DATABASE_URL environment variable not set")
        print("Please set DATABASE_URL in your .env.local file")
        return False
    
    success = populate_location_data()
    
    if success:
        print("\n✅ Location data population completed successfully")
    else:
        print("\n❌ Location data population failed")
    
    return success

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
