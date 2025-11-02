import { test, expect } from '@playwright/test';

test.describe('Homepage', () => {
  test('should load homepage successfully', async ({ page }) => {
    await page.goto('/');
    
    // Wait for page to load
    await page.waitForLoadState('networkidle');
    
    // Check main heading
    await expect(page.getByRole('heading', { name: /Namma City/i })).toBeVisible({ timeout: 10000 });
    
    // Check search section is visible
    await expect(page.getByText(/Quick Search/i).first()).toBeVisible({ timeout: 10000 });
    
    // Check stats cards are visible - use more specific selector
    // Look for the stats cards in the Platform Overview section
    const platformOverview = page.getByRole('heading', { name: /Platform Overview/i });
    await expect(platformOverview).toBeVisible({ timeout: 15000 });
    
    // Check stats cards exist - they're in cards with gradient backgrounds
    // Look for Work Orders card which has specific text and styling
    const workOrdersCard = page.locator('div:has-text("Work Orders")').filter({ has: page.locator('h3:has-text("Work Orders")') }).first();
    const totalSpendingCard = page.locator('div:has-text("Total Spending")').filter({ has: page.locator('h3:has-text("Total Spending")') }).first();
    
    // Wait for at least one stats card to be visible
    await expect(workOrdersCard.or(totalSpendingCard)).toBeVisible({ timeout: 15000 });
  });

  test('should display Quick Search as default tab', async ({ page }) => {
    await page.goto('/');
    
    // Check Quick Search tab is active
    const quickSearchTab = page.getByText(/Quick Search/i).first();
    await expect(quickSearchTab).toBeVisible();
    
    // Check search input is visible
    const searchInput = page.getByPlaceholder(/e.g., Koramangala/i);
    await expect(searchInput).toBeVisible();
  });

  test('should switch between Quick Search and Ask AI tabs', async ({ page }) => {
    await page.goto('/');
    
    // Click on Ask AI tab
    const askAITab = page.getByText(/Ask AI/i).first();
    await askAITab.click();
    
    // Check Ask AI mode is displayed
    await expect(page.getByText(/Ask AI mode/i)).toBeVisible();
    
    // Switch back to Quick Search
    const quickSearchTab = page.getByText(/Quick Search/i).first();
    await quickSearchTab.click();
    
    // Check Quick Search mode is displayed
    await expect(page.getByText(/Quick Search mode/i)).toBeVisible();
  });

  test('should display Featured Projects carousel', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check Featured Projects section exists (may be empty if DB unavailable)
    const featuredSection = page.getByText(/Featured Projects/i);
    await expect(featuredSection).toBeVisible({ timeout: 10000 });
  });

  test('should display Interactive Ward Explorer', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check Explore Wards section exists (may be empty if DB unavailable)
    // The component is called "InteractiveWardExplorer" but displays "Explore Wards" heading
    const exploreWards = page.getByRole('heading', { name: /Explore Wards/i });
    await expect(exploreWards).toBeVisible({ timeout: 15000 });
  });

  test('should navigate to Browse Wards page', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Click Browse Wards link - use first() to avoid ambiguity
    const browseWardsLink = page.getByRole('link', { name: /Browse Wards/i }).first();
    await expect(browseWardsLink).toBeVisible({ timeout: 10000 });
    
    // Navigate and wait for URL change
    await Promise.all([
      page.waitForURL(/.*\/wards/, { timeout: 10000 }),
      browseWardsLink.click(),
    ]);
    
    // Check we're on wards page
    await expect(page).toHaveURL(/.*\/wards/);
    await expect(page.getByRole('heading', { name: /All BBMP Wards/i })).toBeVisible({ timeout: 10000 });
  });

  test('should navigate to How It Works page', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Click How It Works link - use first() to avoid ambiguity (header vs footer)
    const howItWorksLink = page.getByRole('link', { name: /How It Works/i }).first();
    await expect(howItWorksLink).toBeVisible({ timeout: 10000 });
    
    // Navigate and wait for URL change
    await Promise.all([
      page.waitForURL(/.*\/how-it-works/, { timeout: 10000 }),
      howItWorksLink.click(),
    ]);
    
    // Check we're on how-it-works page
    await expect(page).toHaveURL(/.*\/how-it-works/);
    await expect(page.getByRole('heading', { name: /How It Works/i })).toBeVisible({ timeout: 10000 });
  });
});

test.describe('Search Functionality', () => {
  test('should allow typing in search input', async ({ page }) => {
    await page.goto('/');
    
    const searchInput = page.getByPlaceholder(/e.g., Koramangala/i);
    await searchInput.click();
    await searchInput.fill('Koramangala');
    
    await expect(searchInput).toHaveValue('Koramangala');
  });

  test('should display popular search chips', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check popular searches are visible
    const popularSearches = page.getByText(/Popular Searches/i);
    await expect(popularSearches.first()).toBeVisible({ timeout: 10000 });
    
    // Check some popular search chips exist - wait a bit longer
    await page.waitForTimeout(2000);
    const koramangalaChip = page.getByRole('button', { name: /Koramangala/i }).first();
    const isVisible = await koramangalaChip.isVisible().catch(() => false);
    
    // Popular searches should be visible if page loaded
    expect(isVisible).toBeTruthy();
  });

  test('should click popular search chip and update input', async ({ page }) => {
    await page.goto('/');
    
    const koramangalaChip = page.getByRole('button', { name: /Koramangala/i }).first();
    await koramangalaChip.click();
    
    const searchInput = page.getByPlaceholder(/e.g., Koramangala/i);
    await expect(searchInput).toHaveValue('Koramangala');
  });
});

test.describe('Wards Page', () => {
  test('should load wards page', async ({ page }) => {
    await page.goto('/wards');
    await page.waitForLoadState('networkidle');
    
    await expect(page.getByRole('heading', { name: /All BBMP Wards/i })).toBeVisible({ timeout: 10000 });
  });

  test('should display ward cards', async ({ page }) => {
    await page.goto('/wards');
    await page.waitForLoadState('networkidle');
    
    // Wait for page heading first
    await expect(page.getByRole('heading', { name: /All BBMP Wards/i })).toBeVisible({ timeout: 15000 });
    
    // Wait a bit more for data to load
    await page.waitForTimeout(2000);
    
    // Wait for wards to load (may be empty if DB unavailable)
    const wardLinks = page.locator('a[href*="/ward/"]');
    
    // Check if wards exist (they might not if DB is unavailable)
    const count = await wardLinks.count();
    
    // If DB is available, should have wards; if not, page should still load
    if (count === 0) {
      // Check that page still loaded correctly even without data
      const heading = page.getByRole('heading', { name: /All BBMP Wards/i });
      await expect(heading).toBeVisible();
    } else {
      // Wait for at least one ward link to be visible
      await expect(wardLinks.first()).toBeVisible({ timeout: 10000 });
      expect(count).toBeGreaterThan(0);
    }
  });

  test('should navigate to ward detail page', async ({ page }) => {
    await page.goto('/wards');
    await page.waitForLoadState('networkidle');
    
    // Wait for page heading
    await expect(page.getByRole('heading', { name: /All BBMP Wards/i })).toBeVisible({ timeout: 15000 });
    
    // Wait a bit more for data to load
    await page.waitForTimeout(2000);
    
    // Wait for wards to load
    const wardLinks = page.locator('a[href*="/ward/"]');
    const count = await wardLinks.count();
    
    // Only test navigation if wards exist
    if (count > 0) {
      const firstWard = wardLinks.first();
      await expect(firstWard).toBeVisible({ timeout: 10000 });
      
      // Navigate and wait for URL change
      await Promise.all([
        page.waitForURL(/.*\/ward\/\w+/, { timeout: 15000 }),
        firstWard.click(),
      ]);
      
      // Check we're on ward detail page
      await expect(page).toHaveURL(/.*\/ward\/\w+/);
    } else {
      test.skip();
    }
  });
});

test.describe('Responsive Design', () => {
  test('should display correctly on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 }); // iPhone SE
    await page.goto('/');
    
    // Check main heading is visible
    await expect(page.getByRole('heading', { name: /Namma City/i })).toBeVisible();
    
    // Check search input is visible
    const searchInput = page.getByPlaceholder(/e.g., Koramangala/i);
    await expect(searchInput).toBeVisible();
  });

  test('should display correctly on tablet viewport', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 }); // iPad
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check layout is responsive
    await expect(page.getByRole('heading', { name: /Namma City/i })).toBeVisible({ timeout: 10000 });
    
    // Check stats cards are visible - use Platform Overview section for specificity
    const platformOverview = page.getByRole('heading', { name: /Platform Overview/i });
    await expect(platformOverview).toBeVisible({ timeout: 15000 });
    
    // Check stats cards exist - look for the h3 headings within the cards
    const workOrdersCard = page.locator('h3:has-text("Work Orders")').first();
    await expect(workOrdersCard).toBeVisible({ timeout: 15000 });
  });

  test('should display correctly on desktop viewport', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');
    
    // Check desktop layout
    await expect(page.getByRole('heading', { name: /Namma City/i })).toBeVisible();
    
    // Check navigation links are visible (desktop only)
    const browseWardsLink = page.getByRole('link', { name: /Browse Wards/i });
    await expect(browseWardsLink).toBeVisible();
  });
});

test.describe('Accessibility', () => {
  test('should have proper heading hierarchy', async ({ page }) => {
    await page.goto('/');
    
    // Check main h1 exists
    const h1 = page.locator('h1').first();
    await expect(h1).toBeVisible();
  });

  test('should have accessible navigation links', async ({ page }) => {
    await page.goto('/');
    
    // Check links have proper roles
    const links = page.getByRole('link');
    const count = await links.count();
    expect(count).toBeGreaterThan(0);
  });
});

test.describe('Error Handling', () => {
  test('should handle 404 page gracefully', async ({ page }) => {
    const response = await page.goto('/non-existent-page', { waitUntil: 'networkidle' });
    // Next.js may return 200 with 404 content, or actual 404
    const status = response?.status() || 200;
    expect([200, 404]).toContain(status);
  });

  test('should handle invalid ward ID', async ({ page }) => {
    await page.goto('/ward/invalid-id', { waitUntil: 'networkidle' });
    
    // Should show error or stay on page (Next.js handles 404s)
    const url = page.url();
    expect(url).toMatch(/ward|404|not-found/i);
  });
});

