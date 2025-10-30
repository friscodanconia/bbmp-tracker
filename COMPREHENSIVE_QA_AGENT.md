# Comprehensive Search QA Agent - User Guide

## 🎯 What Is This?

A systematic testing agent that automatically tests your location search functionality against 67 predefined queries across 7 different categories. It validates that searches work correctly, performs well, and provides detailed failure analysis.

---

## 🚀 Quick Start

### Run the Agent

```bash
# Full comprehensive test (67 queries)
npm run qa-full

# Quick test (8 popular searches only)
npm run qa-check

# Test before building for deployment
npm run qa-build
```

### Direct Python Execution

```bash
# From project root
python3 scripts/comprehensive_search_qa.py

# Make it executable
chmod +x scripts/comprehensive_search_qa.py
./scripts/comprehensive_search_qa.py
```

---

## 📋 What Gets Tested

### Test Coverage (67 Queries)

| Priority | Test Suite | Queries | Expected Success | Purpose |
|----------|-----------|---------|------------------|---------|
| **P0** | Popular Searches (Verified) | 8 | 100% | Core user experience |
| **P1** | Major Localities | 15 | 85% | Common areas |
| **P1** | Sub-Areas & Blocks | 10 | 70% | Specific neighborhoods |
| **P2** | PIN Codes | 10 | 60% | Postal code search |
| **P2** | Landmarks & Shopping | 10 | 50% | Tourist & shopping |
| **P2** | Apartment Complexes | 7 | 40% | Residential properties |
| **P3** | Edge Cases & Typos | 7 | 30% | Error handling |

**Total:** 67 queries across all major use cases

---

## 📊 Understanding the Results

### Success Categories

#### ✅ PERFECT (Success)
- Query mapped to correct ward
- Ward has work orders (data available)
- Response time acceptable
- **User Impact:** Excellent experience

#### ⚠️ ACCEPTABLE (Warning)
- Query mapped to ward successfully
- Ward has no work orders (empty but valid)
- **User Impact:** Informative message shown

#### ❌ ERROR (Failed)
- Query could not be mapped to ward
- API returned error message
- **User Impact:** Error shown, needs alias

#### 🔥 CRITICAL (Infrastructure Failure)
- Server error or timeout
- Database connection issue
- **User Impact:** Broken experience

---

### Performance Thresholds

| Metric | Threshold | Severity |
|--------|-----------|----------|
| < 1000ms | Excellent | ✅ |
| 1000-2000ms | Good | ✅ |
| 2000-5000ms | Slow | ⚠️ |
| > 5000ms | Too Slow | ❌ |
| Timeout (10s+) | Critical | 🔥 |

---

## 📈 Reading the Report

### Terminal Output

The agent provides real-time feedback:

```
Running: Popular Searches (Verified) (Priority: P0)
Expected Success Rate: 100%
  [1/8] Testing: Koramangala... ✓ 759ms
  [2/8] Testing: Indiranagar... ✓ 593ms
  ...
```

**Symbols:**
- ✓ (Green) = Success
- ⚠ (Yellow) = Warning
- ✗ (Red) = Error
- 🔥 (Red) = Critical

### Summary Report

```
Overall Results
✅ SUCCESS:    56 (83.6%)
⚠️  WARNING:    4 (6.0%)
❌ ERROR:       7 (10.4%)
🔥 CRITICAL:    0 (0.0%)

Success Rate:    83.6%
Acceptable Rate: 89.6%
```

### Test Suite Breakdown

```
✓ Popular Searches (Verified)      8/8  (100.0%) [Expected: 100%]
✗ Major Localities                10/15 ( 66.7%) [Expected: 85%]
✓ Sub-Areas & Blocks              10/10 (100.0%) [Expected: 70%]
```

- ✓ = Meets or exceeds expectations
- ✗ = Below expected success rate

### Detailed Failure Report

For each failure, you get:

```
1. "Whitefield"
   Response Time: 1409ms
   Details: {'error': 'Could not determine ward for this location'}
   Suggestions:
   • API returned error: Could not determine ward for this location
```

---

## 📁 Output Files

### qa-results.json

Detailed JSON output with all test results:

```json
{
  "timestamp": "2025-10-14T09:50:34.234915",
  "total_queries": 67,
  "summary": {
    "success": 56,
    "warning": 4,
    "error": 7,
    "critical": 0
  },
  "results": [
    {
      "query": "Koramangala",
      "status": "PASS",
      "response_time_ms": 759,
      "category": "✅ PERFECT",
      "severity": "SUCCESS",
      "details": {
        "ward_name": "Koramangala",
        "work_orders_count": 20,
        "total_spending": 48896000
      }
    }
  ]
}
```

**Use Cases:**
- Programmatic analysis
- Trend tracking over time
- Integration with dashboards
- Historical comparison

---

## 🔧 Customizing the Tests

### Adding New Test Queries

Edit `scripts/comprehensive_search_qa.py`:

```python
{
    "name": "Your Custom Test Suite",
    "priority": "P1",
    "expectedSuccessRate": 80,
    "queries": [
        "Your Query 1",
        "Your Query 2",
        "Your Query 3"
    ]
}
```

### Adjusting Success Criteria

Modify the `categorize_result()` function:

```python
# Current criteria
if len(work_orders) > 0:
    result["category"] = "✅ PERFECT"
else:
    result["category"] = "⚠️ ACCEPTABLE"

# You can change this logic as needed
```

### Changing Performance Thresholds

Update constants at top of file:

```python
TIMEOUT = 10  # seconds
MAX_RESPONSE_TIME = 2000  # milliseconds (acceptable)
SLOW_RESPONSE_TIME = 5000  # milliseconds (too slow)
```

---

## 🎯 Success Criteria & Exit Codes

### Exit Codes

| Code | Meaning | Condition |
|------|---------|-----------|
| 0 | Success | < 20% errors, 0 critical |
| 1 | Warning | > 20% errors |
| 2 | Critical | Any critical failures |

### Deployment Gates

**Minimum Requirements to Deploy:**
- ✅ P0 (Popular Searches): Must be 100%
- ✅ Overall success rate: Must be > 80%
- ✅ Critical failures: Must be 0
- ✅ Average response time: Should be < 2s

**Optional Targets:**
- ⭐ Overall success rate: > 90%
- ⭐ Average response time: < 1s
- ⭐ All test suites meet expected rates

---

## 📊 Tracking Trends

### Create a Trend Log

```bash
# Run and save results with date
npm run qa-full > qa-logs/qa-$(date +%Y-%m-%d).log
```

### Compare Over Time

```bash
# View success rate trend
grep "Success Rate:" qa-logs/*.log
```

### Example Trend Table

| Date | Success Rate | Failures | Notes |
|------|--------------|----------|-------|
| 2025-10-14 | 83.6% | 7 | Initial baseline |
| 2025-10-15 | 89.6% | 5 | Added Whitefield aliases |
| 2025-10-16 | 94.0% | 4 | Added Electronic City |

---

## 🔍 Debugging Failed Queries

### Step 1: Check QA Results

```bash
cat qa-results.json | grep -A 10 '"query": "Whitefield"'
```

### Step 2: Test Manually

Visit in browser:
```
http://localhost:3000
Search for: Whitefield
```

### Step 3: Check Server Logs

The dev server will show detailed logs for each request.

### Step 4: Debug Ward Mapping

Check `lib/ward-mapping.ts` to see why the query failed to match.

### Step 5: Add Missing Alias

```sql
INSERT INTO ward_aliases (ward_uid, alias, alias_type, lang)
VALUES ('<ward-uid>', 'Whitefield', 'locality', 'en');
```

### Step 6: Re-test

```bash
npm run qa-full
```

---

## 🚨 Common Issues & Solutions

### Issue: All Tests Failing with HTTP 405

**Cause:** API endpoint expects POST but receiving GET  
**Fix:** Already fixed in the agent (uses POST now)

### Issue: All Tests Failing with Connection Error

**Cause:** Dev server not running  
**Fix:** Start server with `npm run dev`

### Issue: Slow Response Times (>2s)

**Possible Causes:**
- Google Places API is slow
- Database queries not optimized
- Network latency

**Solutions:**
- Add caching layer (Redis)
- Optimize database indexes
- Use connection pooling

### Issue: High Failure Rate (>20%)

**Possible Causes:**
- Missing ward aliases
- Ward mapping logic broken
- Database missing data

**Solutions:**
- Run alias generation script
- Check ward mapping logic
- Verify database has all 243 wards

---

## 🔄 CI/CD Integration

### GitHub Actions Example

```yaml
name: Search QA Tests

on:
  pull_request:
  push:
    branches: [main]

jobs:
  qa-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - name: Setup Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.12'
      
      - name: Install dependencies
        run: npm install
      
      - name: Start dev server
        run: npm run dev &
        
      - name: Wait for server
        run: sleep 10
      
      - name: Run QA tests
        run: npm run qa-full
        env:
          GOOGLE_PLACES_API_KEY: ${{ secrets.GOOGLE_PLACES_API_KEY }}
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
      
      - name: Upload results
        uses: actions/upload-artifact@v3
        with:
          name: qa-results
          path: qa-results.json
```

### Pre-commit Hook

Add to `.git/hooks/pre-commit`:

```bash
#!/bin/bash
echo "Running search QA tests..."
npm run qa-check

if [ $? -ne 0 ]; then
  echo "❌ QA tests failed. Fix issues before committing."
  exit 1
fi

echo "✅ QA tests passed!"
```

---

## 📚 Best Practices

### When to Run Tests

1. **Before every deployment** - Use `npm run qa-build`
2. **After adding new aliases** - Verify they work
3. **After code changes** - Ensure no regressions
4. **Weekly/Monthly** - Track trends over time

### Maintaining Test Quality

1. **Keep queries realistic** - Use actual user searches
2. **Update expected rates** - Based on real performance
3. **Add new test cases** - When users report issues
4. **Remove obsolete tests** - If they're no longer relevant

### Interpreting Results

- **100% success isn't realistic** - Some queries will always fail
- **Focus on P0 tests** - These must work
- **Acceptable results are OK** - Wards with no data are expected
- **Track trends, not absolutes** - Improvement over time matters

---

## 🎓 Next Steps

### Immediate (Week 1)
1. ✅ Run baseline QA test
2. ✅ Document current success rate
3. ⏳ Add aliases for failed P1 queries
4. ⏳ Re-test and compare results

### Short-term (Month 1)
1. ⏳ Integrate into CI/CD pipeline
2. ⏳ Set up weekly automated runs
3. ⏳ Create dashboard for trends
4. ⏳ Expand test coverage to 100+ queries

### Long-term (3-6 months)
1. ⏳ Add user search analytics
2. ⏳ Test real user queries
3. ⏳ A/B test ward mapping algorithms
4. ⏳ Optimize for 95%+ success rate

---

## 📞 Support

**Script Location:** `scripts/comprehensive_search_qa.py`  
**Documentation:** This file  
**Test Results:** `qa-results.json`  
**Detailed Analysis:** `QA_TEST_RESULTS.md`

**For Questions:**
- Check the detailed failure report in terminal output
- Review `qa-results.json` for programmatic analysis
- Read `QA_TEST_RESULTS.md` for insights

---

**Remember:** The goal isn't 100% success - it's continuous improvement. Track trends, prioritize failures, and iterate based on real user feedback.


