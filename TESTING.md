# Testing Guide

## Overview

This project includes comprehensive unit tests for critical functionality using Jest and React Testing Library.

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode (for development)
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

## Test Coverage

### ✅ Utility Functions (`lib/__tests__/`)

#### `description-utils.test.ts`
Tests for the `cleanDescription` function that cleans work order descriptions:
- ✅ Removes HTML tags
- ✅ Removes work order numbers at start
- ✅ Handles multiple locations by extracting main description
- ✅ Extracts text after colon or dash
- ✅ Capitalizes first letter
- ✅ Limits length to 150 characters
- ✅ Returns category fallback for empty descriptions
- ✅ Handles mixed content correctly

#### `rate-limit.test.ts`
Tests for the rate limiting functionality:
- ✅ Allows requests within limit
- ✅ Blocks requests exceeding limit
- ✅ Returns correct remaining count
- ✅ Tracks different tokens separately
- ✅ Window reset logic

### ✅ Component Tests (`app/components/__tests__/`)

#### `CategoryIcons.test.ts`
Tests for category icon mapping:
- ✅ Returns correct icon for Road category
- ✅ Handles case-insensitive matching
- ✅ Handles partial matches
- ✅ Returns default icon for unknown category
- ✅ Handles various category types (Drainage, Street Lighting, etc.)

## Test Results

```
Test Suites: 3 passed, 3 total
Tests:       21 passed, 21 total
Snapshots:   0 total
```

## Browser Testing

### Manual Testing Checklist

For comprehensive browser testing, test the following scenarios:

#### Desktop Browsers
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

#### Mobile Browsers
- [ ] Chrome Mobile (iOS)
- [ ] Safari Mobile (iOS)
- [ ] Chrome Mobile (Android)
- [ ] Samsung Internet (Android)

#### Tablet Browsers
- [ ] Safari (iPad)
- [ ] Chrome (iPad)
- [ ] Chrome (Android tablet)

### Key Functionality to Test

1. **Search Functionality**
   - [ ] Quick Search autocomplete works
   - [ ] Ask AI chat interface works
   - [ ] Tab switching doesn't cause page jumps
   - [ ] Popular searches chips are clickable

2. **Featured Projects Carousel**
   - [ ] Images display correctly
   - [ ] Auto-rotation works
   - [ ] Navigation dots work
   - [ ] Category badges are readable
   - [ ] Clicking opens work order detail page

3. **Work Order Detail Page**
   - [ ] Cleaned description displays correctly
   - [ ] Category badge readability
   - [ ] Image carousel works
   - [ ] All links navigate correctly

4. **Responsive Design**
   - [ ] Mobile layout displays correctly
   - [ ] Tablet layout displays correctly
   - [ ] Desktop layout displays correctly
   - [ ] No horizontal scrolling on mobile

5. **Cross-Browser Compatibility**
   - [ ] Safari input typing works
   - [ ] Fonts render correctly
   - [ ] Animations work smoothly
   - [ ] Click feedback works

## Future Testing Enhancements

### Integration Tests (Recommended)
Set up Playwright or Cypress for end-to-end testing:

```bash
# Install Playwright
npm install --save-dev @playwright/test

# Install Cypress
npm install --save-dev cypress
```

### Component Tests (Recommended)
Add React Testing Library tests for interactive components:
- SearchTabSwitcher
- LocationSearch
- NaturalLanguageSearch
- FeaturedProjectsCarousel
- AnimatedCounter

### API Route Tests (Recommended)
Add tests for API endpoints:
- `/api/places-autocomplete`
- `/api/nl-search`
- `/api/work-orders/[id]`
- `/api/wards`

## Continuous Integration

To run tests in CI/CD:

```yaml
# Example GitHub Actions workflow
- name: Run tests
  run: npm test
```

## Troubleshooting

### Tests failing with module resolution errors
Ensure `jest.config.js` includes the correct path mappings:
```javascript
moduleNameMapper: {
  '^@/(.*)$': '<rootDir>/$1',
}
```

### Component tests failing
Ensure `jest.setup.js` includes:
```javascript
import '@testing-library/jest-dom'
```

## Coverage Goals

Current coverage focuses on critical utility functions. Future goals:
- ✅ Utility functions: 100% coverage
- 🎯 Component tests: 70%+ coverage
- 🎯 API routes: 80%+ coverage

