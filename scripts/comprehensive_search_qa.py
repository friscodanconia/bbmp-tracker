#!/usr/bin/env python3
"""
Comprehensive Search Quality Assurance Agent
Tests location search functionality against predefined criteria and generates detailed reports.
"""

import json
import time
import sys
from datetime import datetime
from typing import Dict, List, Optional, Tuple
import urllib.request
import urllib.parse
import urllib.error

# Configuration
API_BASE_URL = "http://localhost:3000"
TIMEOUT = 10  # seconds
MAX_RESPONSE_TIME = 2000  # milliseconds (acceptable)
SLOW_RESPONSE_TIME = 5000  # milliseconds (too slow)

# Color codes for terminal output
class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    PURPLE = '\033[95m'
    CYAN = '\033[96m'
    WHITE = '\033[97m'
    BOLD = '\033[1m'
    END = '\033[0m'

def print_header(text: str):
    print(f"\n{Colors.BOLD}{Colors.CYAN}{'='*80}{Colors.END}")
    print(f"{Colors.BOLD}{Colors.CYAN}{text.center(80)}{Colors.END}")
    print(f"{Colors.BOLD}{Colors.CYAN}{'='*80}{Colors.END}\n")

def print_section(text: str):
    print(f"\n{Colors.BOLD}{Colors.BLUE}{'─'*80}{Colors.END}")
    print(f"{Colors.BOLD}{Colors.BLUE}{text}{Colors.END}")
    print(f"{Colors.BOLD}{Colors.BLUE}{'─'*80}{Colors.END}")

def test_location_search(query: str) -> Tuple[str, Dict, int]:
    """
    Test a location search query.
    Returns: (status, response_data, response_time_ms)
    """
    url = f"{API_BASE_URL}/api/location-to-ward"
    
    # Prepare POST request body
    data = json.dumps({'address': query}).encode('utf-8')
    
    start_time = time.time()
    
    try:
        req = urllib.request.Request(
            url,
            data=data,
            headers={'Content-Type': 'application/json'},
            method='POST'
        )
        with urllib.request.urlopen(req, timeout=TIMEOUT) as response:
            response_time_ms = int((time.time() - start_time) * 1000)
            
            if response.status == 200:
                data = json.loads(response.read().decode('utf-8'))
                return ("PASS", data, response_time_ms)
            else:
                return ("FAIL", {"error": f"HTTP {response.status}"}, response_time_ms)
                
    except urllib.error.HTTPError as e:
        response_time_ms = int((time.time() - start_time) * 1000)
        try:
            error_data = json.loads(e.read().decode('utf-8'))
            return ("FAIL", error_data, response_time_ms)
        except:
            return ("FAIL", {"error": f"HTTP {e.code}", "message": str(e)}, response_time_ms)
            
    except urllib.error.URLError as e:
        response_time_ms = int((time.time() - start_time) * 1000)
        return ("ERROR", {"error": "Network error", "message": str(e)}, response_time_ms)
        
    except Exception as e:
        response_time_ms = int((time.time() - start_time) * 1000)
        return ("ERROR", {"error": "Unexpected error", "message": str(e)}, response_time_ms)

def categorize_result(status: str, data: Dict, response_time: int, query: str) -> Dict:
    """
    Categorize test result based on predefined criteria.
    """
    result = {
        "query": query,
        "status": status,
        "response_time_ms": response_time,
        "category": "UNKNOWN",
        "severity": "INFO",
        "details": {},
        "suggestions": []
    }
    
    # Check response time first
    if response_time > SLOW_RESPONSE_TIME:
        result["severity"] = "WARNING"
        result["suggestions"].append(f"Response time ({response_time}ms) exceeds threshold ({SLOW_RESPONSE_TIME}ms)")
    
    # Analyze based on status
    if status == "PASS":
        ward = data.get("ward", {})
        work_orders = data.get("workOrders", [])
        summary = data.get("summary", {})
        
        result["details"] = {
            "ward_name": ward.get("wardNameOfficial", "Unknown"),
            "ward_number": ward.get("wardNumber", "Unknown"),
            "work_orders_count": len(work_orders),
            "total_spending": summary.get("totalSpending", 0),
            "completion_rate": summary.get("completionRate", 0)
        }
        
        if len(work_orders) > 0:
            result["category"] = "✅ PERFECT"
            result["severity"] = "SUCCESS"
        else:
            result["category"] = "⚠️  ACCEPTABLE"
            result["severity"] = "WARNING"
            result["suggestions"].append("Ward found but no work orders available")
    
    elif status == "FAIL":
        error_msg = data.get("error", "").lower()
        
        if "not found" in error_msg or "unable to find" in error_msg:
            result["category"] = "❌ MISSING_ALIAS"
            result["severity"] = "ERROR"
            result["suggestions"].append("Location could not be mapped to a ward")
            result["suggestions"].append("Consider adding alias to ward_aliases table")
        elif "geocod" in error_msg:
            result["category"] = "❌ GEOCODING_FAILED"
            result["severity"] = "ERROR"
            result["suggestions"].append("Google Places API failed to geocode this location")
        else:
            result["category"] = "❌ API_ERROR"
            result["severity"] = "ERROR"
            result["suggestions"].append(f"API returned error: {data.get('error', 'Unknown')}")
        
        result["details"] = {"error": data.get("error", "Unknown error")}
    
    else:  # ERROR
        result["category"] = "🔥 INFRASTRUCTURE_ERROR"
        result["severity"] = "CRITICAL"
        result["details"] = {"error": data.get("error", "Unknown error")}
        result["suggestions"].append("Check if dev server is running")
        result["suggestions"].append("Check network connectivity")
    
    return result

def run_test_suite(test_suite: Dict) -> List[Dict]:
    """
    Run a test suite and return results.
    """
    print_section(f"Running: {test_suite['name']} (Priority: {test_suite['priority']})")
    print(f"Expected Success Rate: {test_suite['expectedSuccessRate']}%")
    
    results = []
    queries = test_suite['queries']
    
    for i, query in enumerate(queries, 1):
        print(f"  [{i}/{len(queries)}] Testing: {query[:50]}...", end=" ", flush=True)
        
        status, data, response_time = test_location_search(query)
        result = categorize_result(status, data, response_time, query)
        results.append(result)
        
        # Print inline result
        if result["severity"] == "SUCCESS":
            print(f"{Colors.GREEN}✓{Colors.END} {response_time}ms")
        elif result["severity"] == "WARNING":
            print(f"{Colors.YELLOW}⚠{Colors.END} {response_time}ms")
        elif result["severity"] == "ERROR":
            print(f"{Colors.RED}✗{Colors.END} {response_time}ms")
        else:
            print(f"{Colors.RED}🔥{Colors.END} {response_time}ms")
        
        # Small delay to avoid overwhelming the server
        time.sleep(0.1)
    
    return results

def generate_summary_report(all_results: List[Dict], test_suites: List[Dict]):
    """
    Generate and print summary report.
    """
    print_header("SEARCH QUALITY ASSURANCE REPORT")
    
    print(f"{Colors.BOLD}Test Run:{Colors.END} {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"{Colors.BOLD}Total Queries Tested:{Colors.END} {len(all_results)}")
    
    # Overall statistics
    success_count = sum(1 for r in all_results if r["severity"] == "SUCCESS")
    warning_count = sum(1 for r in all_results if r["severity"] == "WARNING")
    error_count = sum(1 for r in all_results if r["severity"] == "ERROR")
    critical_count = sum(1 for r in all_results if r["severity"] == "CRITICAL")
    
    total = len(all_results)
    success_rate = (success_count / total * 100) if total > 0 else 0
    acceptable_rate = ((success_count + warning_count) / total * 100) if total > 0 else 0
    
    print_section("Overall Results")
    
    print(f"{Colors.GREEN}✅ SUCCESS:{Colors.END}   {success_count:3d} ({success_count/total*100:.1f}%)")
    print(f"{Colors.YELLOW}⚠️  WARNING:{Colors.END}   {warning_count:3d} ({warning_count/total*100:.1f}%)")
    print(f"{Colors.RED}❌ ERROR:{Colors.END}     {error_count:3d} ({error_count/total*100:.1f}%)")
    print(f"{Colors.RED}🔥 CRITICAL:{Colors.END}  {critical_count:3d} ({critical_count/total*100:.1f}%)")
    
    print(f"\n{Colors.BOLD}Success Rate:{Colors.END}    {success_rate:.1f}%")
    print(f"{Colors.BOLD}Acceptable Rate:{Colors.END} {acceptable_rate:.1f}%")
    
    # Performance statistics
    avg_time = sum(r["response_time_ms"] for r in all_results) / len(all_results)
    max_time = max(r["response_time_ms"] for r in all_results)
    min_time = min(r["response_time_ms"] for r in all_results)
    
    print_section("Performance Metrics")
    print(f"Average Response Time: {avg_time:.0f}ms")
    print(f"Fastest Response:      {min_time}ms")
    print(f"Slowest Response:      {max_time}ms")
    
    slow_queries = [r for r in all_results if r["response_time_ms"] > MAX_RESPONSE_TIME]
    if slow_queries:
        print(f"{Colors.YELLOW}⚠️  {len(slow_queries)} queries exceeded {MAX_RESPONSE_TIME}ms threshold{Colors.END}")
    
    # Category breakdown
    print_section("Failure Categories")
    
    categories = {}
    for r in all_results:
        cat = r["category"]
        categories[cat] = categories.get(cat, 0) + 1
    
    for cat, count in sorted(categories.items(), key=lambda x: x[1], reverse=True):
        percentage = (count / total * 100)
        print(f"{cat:30s} {count:3d} ({percentage:5.1f}%)")
    
    # Test suite breakdown
    print_section("Results by Test Suite")
    
    current_idx = 0
    for suite in test_suites:
        suite_size = len(suite['queries'])
        suite_results = all_results[current_idx:current_idx + suite_size]
        current_idx += suite_size
        
        suite_success = sum(1 for r in suite_results if r["severity"] == "SUCCESS")
        suite_rate = (suite_success / suite_size * 100) if suite_size > 0 else 0
        expected = suite['expectedSuccessRate']
        
        status_icon = Colors.GREEN + "✓" if suite_rate >= expected else Colors.RED + "✗"
        
        print(f"{status_icon}{Colors.END} {suite['name']:40s} {suite_success:3d}/{suite_size:3d} ({suite_rate:5.1f}%) [Expected: {expected}%]")

def generate_failure_report(all_results: List[Dict]):
    """
    Generate detailed failure report with actionable suggestions.
    """
    failures = [r for r in all_results if r["severity"] in ["ERROR", "CRITICAL"]]
    
    if not failures:
        print_section("Failure Analysis")
        print(f"{Colors.GREEN}🎉 No failures detected! All queries passed or returned acceptable results.{Colors.END}")
        return
    
    print_section(f"Detailed Failure Report ({len(failures)} failures)")
    
    # Group by category
    by_category = {}
    for f in failures:
        cat = f["category"]
        if cat not in by_category:
            by_category[cat] = []
        by_category[cat].append(f)
    
    for category, items in sorted(by_category.items()):
        print(f"\n{Colors.BOLD}{category} ({len(items)} queries){Colors.END}")
        print("━" * 80)
        
        for i, item in enumerate(items[:10], 1):  # Show first 10 per category
            print(f"\n{i}. {Colors.BOLD}\"{item['query']}\"{Colors.END}")
            print(f"   Response Time: {item['response_time_ms']}ms")
            
            if item['details']:
                print(f"   Details: {item['details']}")
            
            if item['suggestions']:
                print(f"   {Colors.YELLOW}Suggestions:{Colors.END}")
                for suggestion in item['suggestions']:
                    print(f"   • {suggestion}")
        
        if len(items) > 10:
            print(f"\n   ... and {len(items) - 10} more")

def save_detailed_results(all_results: List[Dict], filename: str = "qa-results.json"):
    """
    Save detailed results to JSON file for further analysis.
    """
    output = {
        "timestamp": datetime.now().isoformat(),
        "total_queries": len(all_results),
        "summary": {
            "success": sum(1 for r in all_results if r["severity"] == "SUCCESS"),
            "warning": sum(1 for r in all_results if r["severity"] == "WARNING"),
            "error": sum(1 for r in all_results if r["severity"] == "ERROR"),
            "critical": sum(1 for r in all_results if r["severity"] == "CRITICAL"),
        },
        "results": all_results
    }
    
    with open(filename, 'w') as f:
        json.dump(output, f, indent=2)
    
    print(f"\n{Colors.GREEN}✓{Colors.END} Detailed results saved to: {filename}")

def main():
    """
    Main test execution.
    """
    # Define test suites
    test_suites = [
        {
            "name": "Popular Searches (Verified)",
            "priority": "P0",
            "expectedSuccessRate": 100,
            "queries": [
                "Koramangala",
                "Indiranagar",
                "HSR Layout",
                "Jayanagar",
                "Malleshwaram",
                "BTM Layout",
                "Kengeri",
                "Yelahanka"
            ]
        },
        {
            "name": "Apartment Complexes - Prestige Group (PRIMARY USE CASE)",
            "priority": "P0",
            "expectedSuccessRate": 85,
            "queries": [
                "Prestige Shantiniketan",
                "Prestige Lakeside Habitat",
                "Prestige Falcon City",
                "Prestige Tranquility",
                "Prestige Tech Park",
                "Prestige Kew Gardens",
                "Prestige Sunrise Park",
                "Prestige Jade Pavilion",
                "Prestige Song of the South",
                "Prestige Glenbrook"
            ]
        },
        {
            "name": "Apartment Complexes - Brigade Group",
            "priority": "P0",
            "expectedSuccessRate": 85,
            "queries": [
                "Brigade Gateway",
                "Brigade Metropolis",
                "Brigade Millennium",
                "Brigade Orchards",
                "Brigade Cosmopolis",
                "Brigade Lakefront",
                "Brigade Crescent",
                "Brigade Panorama",
                "Brigade Caladium",
                "Brigade Golden Triangle"
            ]
        },
        {
            "name": "Apartment Complexes - Sobha Group",
            "priority": "P0",
            "expectedSuccessRate": 85,
            "queries": [
                "Sobha City",
                "Sobha Dream Acres",
                "Sobha Silicon Oasis",
                "Sobha Iris",
                "Sobha Carnation",
                "Sobha Morzaria Grandeur",
                "Sobha Indraprastha",
                "Sobha Emerald",
                "Sobha Rain Forest",
                "Sobha Winchester"
            ]
        },
        {
            "name": "Apartment Complexes - Purva & Embassy",
            "priority": "P0",
            "expectedSuccessRate": 85,
            "queries": [
                "Purva Venezia",
                "Purva Fountain Square",
                "Purva Riviera",
                "Purva Skydale",
                "Purva Highland",
                "Embassy Golf Links",
                "Embassy Springs",
                "Embassy Pristine",
                "Embassy Lake Terraces",
                "Embassy Boulevard"
            ]
        },
        {
            "name": "Apartment Complexes - Other Major Builders",
            "priority": "P0",
            "expectedSuccessRate": 80,
            "queries": [
                "Mantri Classic",
                "Mantri Espana",
                "Mantri Synergy",
                "Salarpuria Sattva",
                "Salarpuria Greenage",
                "Adarsh Palm Retreat",
                "Adarsh Palm Meadows",
                "Godrej E City",
                "Godrej Woodsman Estate",
                "Total Environment Windmills of Your Mind"
            ]
        },
        {
            "name": "Major Localities",
            "priority": "P1",
            "expectedSuccessRate": 85,
            "queries": [
                "Whitefield",
                "Electronic City",
                "Marathahalli",
                "Banashankari",
                "Rajajinagar",
                "Hebbal",
                "JP Nagar",
                "Basavanagudi",
                "Frazer Town",
                "CV Raman Nagar",
                "Sadashivanagar",
                "RT Nagar",
                "Vijayanagar",
                "Yeshwanthpur",
                "Mahalakshmi Layout"
            ]
        },
        {
            "name": "Sub-Areas & Blocks",
            "priority": "P1",
            "expectedSuccessRate": 70,
            "queries": [
                "Koramangala 4th Block",
                "Koramangala 5th Block",
                "HSR Sector 1",
                "HSR Sector 2",
                "HSR Sector 3",
                "JP Nagar 7th Phase",
                "BTM 1st Stage",
                "BTM 2nd Stage",
                "Jayanagar 4th Block",
                "Jayanagar 9th Block"
            ]
        },
        {
            "name": "PIN Codes (Sample)",
            "priority": "P2",
            "expectedSuccessRate": 60,
            "queries": [
                "560034",  # Koramangala
                "560038",  # Jayanagar
                "560102",  # HSR Layout
                "560076",  # BTM Layout
                "560003",  # Malleshwaram
                "560008",  # Indiranagar
                "560064",  # Kengeri
                "560064",  # Yelahanka
                "560001",  # Central Bangalore
                "560066"   # Whitefield
            ]
        },
        {
            "name": "Landmarks & Shopping",
            "priority": "P2",
            "expectedSuccessRate": 50,
            "queries": [
                "MG Road",
                "Brigade Road",
                "Commercial Street",
                "Mantri Square Mall",
                "Forum Mall Koramangala",
                "Orion Mall",
                "Lalbagh",
                "Cubbon Park",
                "Bangalore Palace",
                "Vidhana Soudha"
            ]
        },
        {
            "name": "Apartment Typos & Variations (HIGH PRIORITY)",
            "priority": "P1",
            "expectedSuccessRate": 75,
            "queries": [
                # Apartment name typos
                "Mantri Classik",
                "Brigade Gatway",
                "Prestige Shanti",
                "Sobha Sillicon Oasis",
                "Purva Venesia",
                "Embassy Golf Link",
                "Salarpuria Sattava",
                # Partial apartment names
                "Prestige Lakeside",
                "Brigade Metro",
                "Sobha Dream",
                # Common misspellings
                "Windmills of your mind",
                "Palm Retreat",
                "Fountain Square",
                # Area typos (for context)
                "Kormangala",
                "Indirangar",
                "HSR",
                "Domlur",
                "Whitfiled",
                "Electronic city phase 1",
                "Marathalli"
            ]
        }
    ]
    
    print_header("BBMP TRACKER - SEARCH QUALITY ASSURANCE AGENT")
    print(f"Testing against: {API_BASE_URL}")
    print(f"Total Test Suites: {len(test_suites)}")
    print(f"Total Queries: {sum(len(s['queries']) for s in test_suites)}")
    
    # Run all test suites
    all_results = []
    for suite in test_suites:
        results = run_test_suite(suite)
        all_results.extend(results)
    
    # Generate reports
    generate_summary_report(all_results, test_suites)
    generate_failure_report(all_results)
    
    # Save detailed results
    save_detailed_results(all_results)
    
    # Exit code based on results
    critical_failures = sum(1 for r in all_results if r["severity"] == "CRITICAL")
    if critical_failures > 0:
        print(f"\n{Colors.RED}💥 CRITICAL FAILURES DETECTED{Colors.END}")
        sys.exit(2)
    
    error_failures = sum(1 for r in all_results if r["severity"] == "ERROR")
    if error_failures > len(all_results) * 0.2:  # More than 20% errors
        print(f"\n{Colors.RED}⚠️  HIGH ERROR RATE DETECTED{Colors.END}")
        sys.exit(1)
    
    print(f"\n{Colors.GREEN}✅ QA PASSED - Ready for deployment!{Colors.END}")
    sys.exit(0)

if __name__ == "__main__":
    main()

