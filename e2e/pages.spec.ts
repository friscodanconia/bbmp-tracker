import { test, expect } from '@playwright/test';

test.describe('Work Order Detail Page', () => {
  test('should load work order detail page', async ({ page }) => {
    // First, get a valid work order ID from the API or homepage
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Wait for featured projects to load (may be empty if DB unavailable)
    const projectLinks = page.locator('a[href*="/work-order/"]');
    const count = await projectLinks.count();
    
    if (count > 0) {
      const firstProject = projectLinks.first();
      await firstProject.click();
      
      // Check we're on work order detail page
      await expect(page).toHaveURL(/.*\/work-order\/\w+/, { timeout: 10000 });
      
      // Check main heading exists
      const heading = page.locator('h1').first();
      await expect(heading).toBeVisible({ timeout: 10000 });
    } else {
      test.skip();
    }
  });

  test('should display cleaned description in headline', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Wait for featured projects
    const projectLinks = page.locator('a[href*="/work-order/"]');
    const count = await projectLinks.count();
    
    if (count > 0) {
      const firstProject = projectLinks.first();
      await firstProject.click();
      
      // Check headline doesn't contain HTML tags or work order numbers
      const heading = page.locator('h1').first();
      await expect(heading).toBeVisible({ timeout: 10000 });
      const headingText = await heading.textContent();
      
      if (headingText) {
        expect(headingText).not.toContain('</a>');
        expect(headingText).not.toMatch(/^\d+-\d+-\d+/); // No work order numbers at start
      }
    } else {
      test.skip();
    }
  });

  test('should display Home button', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const projectLinks = page.locator('a[href*="/work-order/"]');
    const count = await projectLinks.count();
    
    if (count > 0) {
      const firstProject = projectLinks.first();
      await firstProject.click();
      
      // Check Home button exists
      const homeButton = page.getByRole('link', { name: /Namma City/i });
      await expect(homeButton).toBeVisible({ timeout: 10000 });
    } else {
      test.skip();
    }
  });

  test('should navigate back to home from work order page', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const projectLinks = page.locator('a[href*="/work-order/"]');
    const count = await projectLinks.count();
    
    if (count > 0) {
      const firstProject = projectLinks.first();
      await firstProject.click();
      
      // Click Home button
      const homeButton = page.getByRole('link', { name: /Namma City/i });
      await expect(homeButton).toBeVisible({ timeout: 10000 });
      await homeButton.click();
      
      // Should be back on homepage
      await expect(page).toHaveURL('/', { timeout: 10000 });
    } else {
      test.skip();
    }
  });
});

test.describe('Ward Detail Page', () => {
  test('should load ward detail page', async ({ page }) => {
    await page.goto('/wards');
    await page.waitForLoadState('networkidle');
    
    const wardLinks = page.locator('a[href*="/ward/"]');
    const count = await wardLinks.count();
    
    if (count > 0) {
      const firstWard = wardLinks.first();
      await firstWard.click();
      
      // Check we're on ward detail page
      await expect(page).toHaveURL(/.*\/ward\/\w+/, { timeout: 10000 });
      
      // Check ward name heading exists
      const heading = page.locator('h1').first();
      await expect(heading).toBeVisible({ timeout: 10000 });
    } else {
      test.skip();
    }
  });

  test('should display Home button on ward page', async ({ page }) => {
    await page.goto('/wards');
    await page.waitForLoadState('networkidle');
    
    const wardLinks = page.locator('a[href*="/ward/"]');
    const count = await wardLinks.count();
    
    if (count > 0) {
      const firstWard = wardLinks.first();
      await firstWard.click();
      
      // Check Home button exists
      const homeButton = page.getByRole('link', { name: /Namma City/i });
      await expect(homeButton).toBeVisible({ timeout: 10000 });
    } else {
      test.skip();
    }
  });
});

test.describe('Featured Projects Carousel', () => {
  test('should display featured projects carousel', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check Featured Projects section (may be empty if DB unavailable)
    const featuredSection = page.getByText(/Featured Projects/i);
    await expect(featuredSection).toBeVisible({ timeout: 10000 });
  });

  test('should navigate to work order from carousel', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Wait for carousel to load
    const projectLinks = page.locator('a[href*="/work-order/"]');
    const count = await projectLinks.count();
    
    if (count > 0) {
      const firstProject = projectLinks.first();
      await firstProject.click();
      
      // Should navigate to work order detail page
      await expect(page).toHaveURL(/.*\/work-order\/\w+/, { timeout: 10000 });
    } else {
      test.skip();
    }
  });
});

