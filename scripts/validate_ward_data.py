#!/usr/bin/env python3
"""
Ward Data Validation Script
Validates ward data accuracy and completeness
"""

import os
import sys
import psycopg2
from dotenv import load_dotenv
import pandas as pd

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

def validate_ward_data():
    """Validate ward data accuracy and completeness"""
    conn = get_db_connection()
    if not conn:
        return False
    
    try:
        cursor = conn.cursor()
        
        print("🔍 BBMP Ward Data Validation Report")
        print("=" * 50)
        
        # 1. Check total ward count
        cursor.execute("SELECT COUNT(*) FROM wards")
        total_wards = cursor.fetchone()[0]
        print(f"📊 Total Wards: {total_wards}")
        
        if total_wards != 243:
            print(f"⚠️  WARNING: Expected 243 wards, found {total_wards}")
        else:
            print("✅ Ward count is correct (243)")
        
        # 2. Check ward number range
        cursor.execute("""
            SELECT MIN(ward_number_new), MAX(ward_number_new) 
            FROM wards
        """)
        min_ward, max_ward = cursor.fetchone()
        print(f"📊 Ward Number Range: {min_ward} - {max_ward}")
        
        if min_ward != 1 or max_ward != 243:
            print(f"⚠️  WARNING: Ward numbers should be 1-243, found {min_ward}-{max_ward}")
        else:
            print("✅ Ward number range is correct")
        
        # 3. Check for missing ward names
        cursor.execute("""
            SELECT COUNT(*) FROM wards 
            WHERE ward_name_official IS NULL OR ward_name_official = ''
        """)
        missing_names = cursor.fetchone()[0]
        print(f"📊 Wards with Missing Names: {missing_names}")
        
        if missing_names > 0:
            print("⚠️  WARNING: Some wards have missing names")
            cursor.execute("""
                SELECT ward_number_new FROM wards 
                WHERE ward_name_official IS NULL OR ward_name_official = ''
                ORDER BY ward_number_new
            """)
            missing_wards = [row[0] for row in cursor.fetchall()]
            print(f"   Missing names for wards: {missing_wards}")
        else:
            print("✅ All wards have names")
        
        # 4. Check for duplicate ward numbers
        cursor.execute("""
            SELECT ward_number_new, COUNT(*) 
            FROM wards 
            GROUP BY ward_number_new 
            HAVING COUNT(*) > 1
        """)
        duplicates = cursor.fetchall()
        print(f"📊 Duplicate Ward Numbers: {len(duplicates)}")
        
        if duplicates:
            print("⚠️  WARNING: Found duplicate ward numbers:")
            for ward_num, count in duplicates:
                print(f"   Ward {ward_num}: {count} entries")
        else:
            print("✅ No duplicate ward numbers")
        
        # 5. Check ward name patterns
        cursor.execute("""
            SELECT ward_name_official, COUNT(*) 
            FROM wards 
            GROUP BY ward_name_official 
            HAVING COUNT(*) > 1
        """)
        duplicate_names = cursor.fetchall()
        print(f"📊 Duplicate Ward Names: {len(duplicate_names)}")
        
        if duplicate_names:
            print("⚠️  WARNING: Found duplicate ward names:")
            for name, count in duplicate_names:
                print(f"   '{name}': {count} entries")
        else:
            print("✅ No duplicate ward names")
        
        # 6. Check for placeholder names
        cursor.execute("""
            SELECT ward_number_new, ward_name_official 
            FROM wards 
            WHERE ward_name_official LIKE 'Ward %' 
            ORDER BY ward_number_new
        """)
        placeholder_wards = cursor.fetchall()
        print(f"📊 Wards with Placeholder Names: {len(placeholder_wards)}")
        
        if placeholder_wards:
            print("⚠️  WARNING: Found wards with placeholder names:")
            for ward_num, name in placeholder_wards:
                print(f"   Ward {ward_num}: '{name}'")
        else:
            print("✅ No placeholder names found")
        
        # 7. Check zone coverage
        cursor.execute("""
            SELECT zone, COUNT(*) 
            FROM wards 
            WHERE zone IS NOT NULL 
            GROUP BY zone 
            ORDER BY COUNT(*) DESC
        """)
        zones = cursor.fetchall()
        print(f"📊 Zone Coverage:")
        for zone, count in zones:
            print(f"   {zone}: {count} wards")
        
        cursor.execute("SELECT COUNT(*) FROM wards WHERE zone IS NULL")
        no_zone = cursor.fetchone()[0]
        if no_zone > 0:
            print(f"⚠️  WARNING: {no_zone} wards have no zone information")
        
        # 8. Check work order data coverage
        cursor.execute("""
            SELECT COUNT(DISTINCT w.ward_uid) 
            FROM wards w 
            LEFT JOIN work_orders wo ON w.ward_uid = wo.ward_uid 
            WHERE wo.ward_uid IS NOT NULL
        """)
        wards_with_orders = cursor.fetchone()[0]
        print(f"📊 Wards with Work Orders: {wards_with_orders}")
        
        cursor.execute("""
            SELECT w.ward_number_new, w.ward_name_official 
            FROM wards w 
            LEFT JOIN work_orders wo ON w.ward_uid = wo.ward_uid 
            WHERE wo.ward_uid IS NULL 
            ORDER BY w.ward_number_new
        """)
        wards_without_orders = cursor.fetchall()
        print(f"📊 Wards without Work Orders: {len(wards_without_orders)}")
        
        if len(wards_without_orders) > 0:
            print("   Wards without work orders:")
            for ward_num, name in wards_without_orders[:10]:  # Show first 10
                print(f"   Ward {ward_num}: {name}")
            if len(wards_without_orders) > 10:
                print(f"   ... and {len(wards_without_orders) - 10} more")
        
        # 9. Data quality summary
        print("\n📋 Data Quality Summary:")
        print("=" * 30)
        
        quality_score = 0
        total_checks = 6
        
        if total_wards == 243:
            quality_score += 1
            print("✅ Ward count: PASS")
        else:
            print("❌ Ward count: FAIL")
        
        if min_ward == 1 and max_ward == 243:
            quality_score += 1
            print("✅ Ward range: PASS")
        else:
            print("❌ Ward range: FAIL")
        
        if missing_names == 0:
            quality_score += 1
            print("✅ Ward names: PASS")
        else:
            print("❌ Ward names: FAIL")
        
        if len(duplicates) == 0:
            quality_score += 1
            print("✅ No duplicates: PASS")
        else:
            print("❌ No duplicates: FAIL")
        
        if len(placeholder_wards) == 0:
            quality_score += 1
            print("✅ No placeholders: PASS")
        else:
            print("❌ No placeholders: FAIL")
        
        if len(duplicate_names) == 0:
            quality_score += 1
            print("✅ Unique names: PASS")
        else:
            print("❌ Unique names: FAIL")
        
        quality_percentage = (quality_score / total_checks) * 100
        print(f"\n🎯 Overall Data Quality: {quality_percentage:.1f}% ({quality_score}/{total_checks})")
        
        if quality_percentage >= 90:
            print("🟢 EXCELLENT: Data quality is very good")
        elif quality_percentage >= 75:
            print("🟡 GOOD: Data quality is acceptable")
        else:
            print("🔴 POOR: Data quality needs improvement")
        
        return True
        
    except Exception as e:
        print(f"❌ Error during validation: {e}")
        return False
    finally:
        conn.close()

def main():
    """Main function"""
    print("Starting ward data validation...")
    
    if not os.getenv('DATABASE_URL'):
        print("❌ DATABASE_URL environment variable not set")
        print("Please set DATABASE_URL in your .env.local file")
        return False
    
    success = validate_ward_data()
    
    if success:
        print("\n✅ Validation completed successfully")
    else:
        print("\n❌ Validation failed")
    
    return success

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
