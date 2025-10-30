#!/usr/bin/env python3
"""
QA Test Script: Verify Popular Search Suggestions
Run before every deployment to ensure all suggested searches work.
"""

import os
import sys
from dotenv import load_dotenv
import psycopg2

# Load environment
load_dotenv('.env.local')
DATABASE_URL = os.getenv('DATABASE_URL')

if not DATABASE_URL:
    print("❌ ERROR: DATABASE_URL not found in .env.local")
    sys.exit(1)

# Define the popular searches (sync with LocationSearch.tsx line 277)
POPULAR_SEARCHES = [
    'Koramangala', 
    'Indiranagar', 
    'HSR Layout', 
    'Jayanagar', 
    'Malleshwaram',
    'BTM Layout',
    'Kengeri',
    'Yelahanka'
]

def test_popular_searches():
    """Test that all popular search suggestions return valid results."""
    
    try:
        conn = psycopg2.connect(DATABASE_URL)
        cur = conn.cursor()
        
        print("=" * 60)
        print("QA TEST: Popular Search Suggestions")
        print("=" * 60)
        print()
        
        all_pass = True
        results = []
        
        for search in POPULAR_SEARCHES:
            cur.execute("""
                SELECT ward_number_new, ward_name_official 
                FROM wards 
                WHERE LOWER(ward_name_official) LIKE LOWER(%s)
                LIMIT 1
            """, (f'%{search}%',))
            
            result = cur.fetchone()
            
            if result:
                status = "✓ PASS"
                details = f"Ward {result[0]} - {result[1]}"
                results.append((search, True, details))
                print(f"{status:8} '{search}': {details}")
            else:
                status = "✗ FAIL"
                details = "NO MATCH FOUND IN DATABASE"
                results.append((search, False, details))
                print(f"{status:8} '{search}': {details}")
                all_pass = False
        
        cur.close()
        conn.close()
        
        print()
        print("=" * 60)
        
        if all_pass:
            print("✅ SUCCESS: All {} suggestions verified working".format(len(POPULAR_SEARCHES)))
            print("=" * 60)
            return 0
        else:
            failed = [r[0] for r in results if not r[1]]
            print("❌ FAILURE: {} suggestion(s) will cause errors".format(len(failed)))
            print("Failed searches: {}".format(', '.join(failed)))
            print()
            print("ACTION REQUIRED:")
            print("1. Remove failing suggestions from LocationSearch.tsx")
            print("2. Find working alternatives in the database")
            print("3. Re-run this test script")
            print("=" * 60)
            return 1
            
    except Exception as e:
        print("❌ CRITICAL ERROR: Test script failed")
        print(f"Error: {e}")
        return 1

if __name__ == "__main__":
    sys.exit(test_popular_searches())



