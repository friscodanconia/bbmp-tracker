# QA Checklist for BBMP Tracker

## Critical Failure: October 8, 2025
**Issue**: Popular search suggestions included "560034" and "560066" which were NOT in the database.
**Impact**: Users clicking suggested searches received errors.
**Root Cause**: No automated testing of user-facing suggestions.

---

## Mandatory QA Checks Before ANY Code Changes

### 1. Popular Search Suggestions
**Before deploying ANY changes to `LocationSearch.tsx`:**

```bash
cd "/Users/Soumyo/Documents/BBMP Tracker"
source venv/bin/activate
python3 scripts/test_popular_searches.py
```

**All suggestions MUST pass 100% before deployment.**

### 2. API Endpoints
Test all public endpoints:
- `/api/location-to-ward` - Test with 5 different locations
- `/api/places-autocomplete` - Test with partial inputs
- `/api/wards` - Verify returns all wards
- `/api/work-orders/[id]` - Test with valid and invalid IDs

### 3. Database Schema Changes
Before ANY schema migration:
- [ ] Test migration on local database
- [ ] Verify existing data integrity
- [ ] Update TypeScript interfaces
- [ ] Update API response types
- [ ] Test all affected UI components

### 4. Environment Variables
- [ ] All `.env.example` placeholders are fake
- [ ] No real credentials in any committed file
- [ ] `.gitignore` blocks all `.env*` except `.env.example`
- [ ] Run `gitleaks detect` before every commit

### 5. UI Component Testing
Before deploying component changes:
- [ ] Test on desktop (Chrome, Safari, Firefox)
- [ ] Test on mobile (iOS Safari, Android Chrome)
- [ ] Test all interactive elements (buttons, forms, filters)
- [ ] Test error states (empty results, API failures)
- [ ] Test loading states

### 6. Data Quality
- [ ] Verify data freshness (last updated date)
- [ ] Check for N/A or null values in critical fields
- [ ] Validate currency formatting (₹, not $)
- [ ] Ensure dates are parsed correctly

### 7. Performance
- [ ] API response time < 2s for location searches
- [ ] No console errors in browser
- [ ] No unnecessary re-renders
- [ ] Images optimized (if applicable)

### 8. Security
- [ ] No API keys in client-side code
- [ ] No SQL injection vulnerabilities
- [ ] CORS configured correctly
- [ ] Rate limiting on public endpoints (future)

### 9. Accessibility
- [ ] All buttons have proper labels
- [ ] Color contrast meets WCAG AA standards
- [ ] Keyboard navigation works
- [ ] Screen reader compatible

### 10. Git Hygiene
Before EVERY commit:
- [ ] Run `gitleaks detect --verbose`
- [ ] Check `git status` for untracked sensitive files
- [ ] Review `git diff` for hardcoded credentials
- [ ] Meaningful commit messages

---

## Automated Testing Script

Created: `/scripts/test_popular_searches.py`

Run before every deployment:
```bash
npm run qa-check
```

Add to `package.json`:
```json
{
  "scripts": {
    "qa-check": "python3 scripts/test_popular_searches.py && npm run build"
  }
}
```

---

## Incident Response Protocol

1. **User reports error** → Acknowledge within 5 minutes
2. **Reproduce error** → Test in local environment
3. **Fix immediately** → Don't wait for "next session"
4. **Test fix** → Run full QA checklist
5. **Deploy** → Monitor for 10 minutes post-deployment
6. **Document** → Update this checklist with new checks

---

## Current Status (October 8, 2025)

✅ Fixed: Popular search suggestions now 100% tested
✅ Created: Automated test script
⏳ Pending: Integrate into CI/CD pipeline
⏳ Pending: Add unit tests for critical functions
⏳ Pending: Add E2E tests with Playwright

---

## Lessons Learned

1. **NEVER suggest something you haven't tested**
2. **Database lookups are cheap - verify everything**
3. **User-facing features need 100% reliability**
4. **Automated testing > Manual review**
5. **QA is not optional - it's mandatory**



