#!/usr/bin/env python3
"""
Test script for Google Places API integration
This script demonstrates how the integration works with a real API key
"""

import os
import requests
import json
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def test_places_api():
    """Test Google Places API directly"""
    api_key = os.getenv('GOOGLE_PLACES_API_KEY')
    
    if not api_key:
        print("❌ GOOGLE_PLACES_API_KEY not found in environment variables")
        print("📝 Add your API key to .env.local:")
        print("   GOOGLE_PLACES_API_KEY=your_api_key_here")
        return False
    
    print(f"🔑 Testing with API key: {api_key[:10]}...")
    
    # Test query
    query = "Prestige Apartments Bangalore"
    url = f"https://maps.googleapis.com/maps/api/place/textsearch/json?query={query}&key={api_key}"
    
    try:
        response = requests.get(url)
        data = response.json()
        
        if data.get('status') == 'OK':
            print(f"✅ Google Places API working!")
            print(f"📊 Found {len(data.get('results', []))} results")
            
            # Show first result
            if data.get('results'):
                first_result = data['results'][0]
                print(f"🏢 First result: {first_result.get('name')}")
                print(f"📍 Address: {first_result.get('formatted_address')}")
                print(f"⭐ Rating: {first_result.get('rating', 'N/A')}")
                print(f"🏷️ Types: {', '.join(first_result.get('types', [])[:3])}")
            
            return True
        else:
            print(f"❌ Google Places API error: {data.get('status')}")
            print(f"📝 Error message: {data.get('error_message', 'No error message')}")
            return False
            
    except Exception as e:
        print(f"❌ Error testing Google Places API: {e}")
        return False

def test_integrated_search():
    """Test the integrated search endpoint"""
    print("\n🔍 Testing integrated search endpoint...")
    
    # Test queries
    test_queries = [
        "Prestige Apartments",
        "Manyata Tech Park",
        "Apollo Hospital",
        "SomeRandomApartment",
        "Koramangala",
    ]
    
    for query in test_queries:
        print(f"\n🔍 Testing: '{query}'")
        
        try:
            response = requests.get(f"http://localhost:3000/api/lookup?q={query}")
            data = response.json()
            
            if data.get('results'):
                print(f"✅ Found {len(data['results'])} results")
                for result in data['results'][:2]:  # Show first 2 results
                    match_type = result.get('matchType', 'unknown')
                    ward_info = f"Ward {result.get('wardNumberNew')} - {result.get('wardNameOfficial')}"
                    
                    if match_type == 'google_places':
                        place_name = result.get('placeName', 'Unknown')
                        print(f"  🏢 {ward_info} (Google Places: {place_name})")
                    elif match_type == 'landmark':
                        landmark_name = result.get('landmarkName', 'Unknown')
                        print(f"  📍 {ward_info} (Landmark: {landmark_name})")
                    else:
                        print(f"  🔍 {ward_info} ({match_type})")
            else:
                print(f"❌ No results found")
                if data.get('suggestions'):
                    print(f"💡 Suggestions: {data['suggestions'][0]}")
                    
        except Exception as e:
            print(f"❌ Error: {e}")

def test_places_endpoint():
    """Test the dedicated places search endpoint"""
    print("\n🏢 Testing places search endpoint...")
    
    query = "Prestige Apartments"
    try:
        response = requests.get(f"http://localhost:3000/api/places-search?q={query}")
        data = response.json()
        
        if 'error' in data:
            print(f"❌ Error: {data['error']}")
        else:
            print(f"✅ Found {len(data.get('results', []))} places")
            for result in data.get('results', [])[:2]:
                print(f"  🏢 {result.get('name')} - {result.get('address')}")
                
    except Exception as e:
        print(f"❌ Error: {e}")

def main():
    """Main test function"""
    print("🚀 Testing Google Places API Integration")
    print("=" * 50)
    
    # Test 1: Direct Google Places API
    places_working = test_places_api()
    
    # Test 2: Integrated search endpoint
    test_integrated_search()
    
    # Test 3: Places endpoint
    test_places_endpoint()
    
    print("\n" + "=" * 50)
    if places_working:
        print("✅ Google Places API integration is working!")
        print("🎉 Users can now search for any apartment complex, building, or landmark")
    else:
        print("⚠️ Google Places API not configured")
        print("📝 Follow GOOGLE_PLACES_SETUP.md to set up the API key")
        print("💡 The system will fall back to database search and suggestions")

if __name__ == "__main__":
    main()
