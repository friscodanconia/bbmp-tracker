# E2E Testing with Playwright

## Overview

This project includes comprehensive end-to-end (E2E) tests using Playwright that test the application across multiple browsers and devices.

## Running E2E Tests

```bash
# Run all E2E tests (headless, all browsers)
npm run test:e2e

# Run tests with UI mode (interactive)
npm run test:e2e:ui

# Run tests in headed mode (see browser)
npm run test:e2e:headed

# Run tests on specific browser
npm run test:e2e -- --project=chromium
npm run test:e2e -- --project=firefox
npm run test:e2e -- --project=webkit

# Run tests on specific device
npm run test:e2e -- --project="Mobile Chrome"
npm run test:e2e -- --project="Mobile Safari"
npm run test:e2e -- --project="iPad"

# View test report
npm run test:e2e:report
```

## Test Coverage

### ✅ Homepage Tests (`e2e/homepage.spec.ts`)
- Homepage loading and content display
- Quick Search tab as default
- Tab switching (Quick Search ↔ Ask AI)
- Featured Projects carousel
- Interactive Ward Explorer
- Navigation links (Browse Wards, How It Works)
- Search functionality
- Popular search chips
- Responsive design (mobile, tablet, desktop)
- Accessibility checks
- Error handling (404, invalid IDs)

### ✅ Page Tests (`e2e/pages.spec.ts`)
- Work order detail page loading
- Description cleaning in headlines
- Home button presence and navigation
- Ward detail page loading
- Featured projects carousel navigation

## Browsers Tested

### Desktop
- ✅ Chromium (Chrome/Edge)
- ✅ Firefox
- ✅ WebKit (Safari)

### Mobile
- ✅ Mobile Chrome (Android)
- ✅ Mobile Safari (iOS)

### Tablet
- ✅ iPad Pro

## Test Results Summary

**Note:** Tests are designed to be resilient and handle cases where:
- Database may not be available (tests skip gracefully)
- Network requests may timeout
- Elements may take time to load

## Important Notes

1. **Database Dependency**: Some tests require database connection. If the database is unavailable, tests will skip gracefully rather than fail.

2. **Timeouts**: Tests have generous timeouts (60s) to handle slow database connections or network issues.

3. **Dev Server**: Playwright automatically starts the Next.js dev server before running tests.

4. **Screenshots**: Failed tests automatically capture screenshots for debugging.

5. **Traces**: Test traces are collected on retry for debugging failed tests.

## CI/CD Integration

For CI/CD, set environment variables:
```bash
CI=true npm run test:e2e
```

This will:
- Run tests serially (1 worker)
- Retry failed tests twice
- Collect traces on failures

## Troubleshooting

### Tests timing out
- Check if dev server is running: `npm run dev`
- Verify database connection is available
- Check network connectivity

### Tests failing on specific browsers
- Tests are designed to work across all browsers
- Check browser-specific console errors
- Review screenshots in `test-results/` directory

### Database connection issues
- Tests will skip gracefully if database is unavailable
- Ensure `.env.local` has correct `DATABASE_URL`
- Verify database is accessible from test environment

## Future Enhancements

- [ ] Add visual regression tests
- [ ] Add performance tests
- [ ] Add API endpoint tests
- [ ] Add authentication flow tests (if added)
- [ ] Add more mobile device variants

