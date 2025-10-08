#!/usr/bin/env python3
"""
Categorize work orders based on description text
"""

import psycopg2
from psycopg2.extras import execute_batch
import os
from dotenv import load_dotenv
import re

load_dotenv('.env.local')

def get_db_connection():
    """Get database connection"""
    database_url = os.getenv('DATABASE_URL')
    if not database_url:
        print("❌ DATABASE_URL not found in environment")
        return None
    
    return psycopg2.connect(database_url)

def categorize_description(description):
    """Categorize work order based on description keywords"""
    desc_lower = description.lower()
    
    # Road-related keywords
    road_keywords = ['road', 'tar', 'asphalting', 'bitumen', 'paving', 'resurfacing', 
                     'footpath', 'pavement', 'pothole', 'white topping']
    if any(keyword in desc_lower for keyword in road_keywords):
        return 'Roads & Infrastructure'
    
    # Drain-related keywords
    drain_keywords = ['drain', 'stormwater', 'storm water', 'swd', 'drainage', 'culvert']
    if any(keyword in desc_lower for keyword in drain_keywords):
        return 'Drains & SWD'
    
    # Street light keywords
    light_keywords = ['street light', 'streetlight', 'lamp', 'lighting', 'led']
    if any(keyword in desc_lower for keyword in light_keywords):
        return 'Street Lighting'
    
    # Solid waste management
    swm_keywords = ['garbage', 'waste', 'swm', 'solid waste', 'pourakarmikas', 'vehicle']
    if any(keyword in desc_lower for keyword in swm_keywords):
        return 'Solid Waste Management'
    
    # Parks & Gardens
    park_keywords = ['park', 'garden', 'playground', 'landscaping', 'horticulture']
    if any(keyword in desc_lower for keyword in park_keywords):
        return 'Parks & Gardens'
    
    # Buildings & Maintenance
    building_keywords = ['building', 'construction', 'repair', 'maintenance', 'renovation']
    if any(keyword in desc_lower for keyword in building_keywords):
        return 'Buildings & Maintenance'
    
    # Water supply
    water_keywords = ['water supply', 'pipeline', 'tank', 'bwssb', 'water']
    if any(keyword in desc_lower for keyword in water_keywords):
        return 'Water Supply'
    
    # Health & Sanitation
    health_keywords = ['toilet', 'sanitation', 'health', 'clinic']
    if any(keyword in desc_lower for keyword in health_keywords):
        return 'Health & Sanitation'
    
    return 'Other'

def update_categories():
    """Update work order categories"""
    conn = get_db_connection()
    if not conn:
        return False
    
    try:
        cursor = conn.cursor()
        
        print("🏷️  Categorizing Work Orders")
        print("=" * 60)
        
        # Get all work orders
        cursor.execute("""
            SELECT work_order_id, description, category
            FROM work_orders
        """)
        
        work_orders = cursor.fetchall()
        print(f"📊 Found {len(work_orders)} work orders")
        
        # Categorize and prepare updates
        updates = []
        stats = {}
        
        for work_order_id, description, current_category in work_orders:
            new_category = categorize_description(description)
            stats[new_category] = stats.get(new_category, 0) + 1
            
            if new_category != current_category:
                updates.append((new_category, work_order_id))
        
        # Update categories
        if updates:
            print(f"\n📝 Updating {len(updates)} work orders...")
            execute_batch(
                cursor,
                "UPDATE work_orders SET category = %s WHERE work_order_id = %s",
                updates,
                page_size=1000
            )
            conn.commit()
            print("✅ Categories updated successfully")
        else:
            print("✅ All categories are already up to date")
        
        # Print statistics
        print("\n📈 Category Distribution:")
        print("-" * 60)
        for category, count in sorted(stats.items(), key=lambda x: x[1], reverse=True):
            percentage = (count / len(work_orders)) * 100
            print(f"{category:30} {count:6} ({percentage:5.1f}%)")
        print("-" * 60)
        
        cursor.close()
        conn.close()
        return True
        
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    success = update_categories()
    exit(0 if success else 1)

