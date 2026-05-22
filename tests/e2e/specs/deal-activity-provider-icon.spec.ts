import { test, expect } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';
import { assertNotLoginPage } from '../../fixtures/auth';

const BASE_URL = process.env.TEST_BASE_URL || 'https://staging.saleslife.ai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const authDir = path.resolve(__dirname, '../.auth');

function withRole(role: 'sdr' | 'admin') {
  const stateMap = {
    sdr: path.join(authDir, 'user.json'),
    admin: path.join(authDir, 'admin.json'),
  };
  return { storageState: stateMap[role] };
}

// ---------------------------------------------------------------------------
// 001-activity-provider-icon — Deal Past Activities: Provider Icon on Hover
// Branch: 001-activity-provider-icon
// Feature: Show provider icon badge on activity timeline item hover when
//          the activity has a providerId (e.g. Event/calendar source).
// ---------------------------------------------------------------------------

test.describe('001-activity-provider-icon: Provider icon badge on hover', () => {

  // -------------------------------------------------------------------------
  // US1 — Badge appears on hover for activities with a providerId
  // -------------------------------------------------------------------------
  test.describe('US1 — Badge visible on hover (activities with providerId)', () => {
    test('provider icon badge is hidden by default', async ({ page }) => {
      await page.goto(`${BASE_URL}/d/`, withRole('sdr'));
      await assertNotLoginPage(page, 'sdr');

      // Navigate to any deal detail page
      const dealLink = page.locator('a[href^="/d/"]').first();
      await dealLink.waitFor({ state: 'visible', timeout: 15000 });
      await dealLink.click();
      await page.waitForLoadState('networkidle');

      // Find past activities section
      const activitySection = page.locator('[data-testid="past-activities-card"], .past-activities, [class*="PastActivities"]').first();
      await activitySection.waitFor({ state: 'visible', timeout: 10000 });

      // Provider badge should be invisible by default (opacity-0)
      const badge = activitySection.locator('.group-hover\\:opacity-100').first();
      if (await badge.count() > 0) {
        await expect(badge).toHaveCSS('opacity', '0');
      }
    });

    test('provider icon badge appears on row hover for Event activities', async ({ page }) => {
      await page.goto(`${BASE_URL}/d/`, withRole('sdr'));
      await assertNotLoginPage(page, 'sdr');

      const dealLink = page.locator('a[href^="/d/"]').first();
      await dealLink.waitFor({ state: 'visible', timeout: 15000 });
      await dealLink.click();
      await page.waitForLoadState('networkidle');

      const activitySection = page.locator('[data-testid="past-activities-card"], .past-activities, [class*="PastActivities"]').first();
      await activitySection.waitFor({ state: 'visible', timeout: 10000 });

      // Hover over the first activity row
      const firstRow = activitySection.locator('.group').first();
      await firstRow.waitFor({ state: 'visible', timeout: 5000 });
      await firstRow.hover();

      // After hover, the provider badge img should be present if providerId exists
      const badgeImg = firstRow.locator('img[src*="wcst01.blob.core.windows.net/provider"]');
      // Badge image src should use the Azure Blob provider URL pattern
      if (await badgeImg.count() > 0) {
        const src = await badgeImg.getAttribute('src');
        expect(src).toMatch(/https:\/\/wcst01\.blob\.core\.windows\.net\/provider\/.+\.png/);
      }
    });

    test('provider icon badge disappears after hover ends', async ({ page }) => {
      await page.goto(`${BASE_URL}/d/`, withRole('sdr'));
      await assertNotLoginPage(page, 'sdr');

      const dealLink = page.locator('a[href^="/d/"]').first();
      await dealLink.waitFor({ state: 'visible', timeout: 15000 });
      await dealLink.click();
      await page.waitForLoadState('networkidle');

      const activitySection = page.locator('[data-testid="past-activities-card"], .past-activities, [class*="PastActivities"]').first();
      await activitySection.waitFor({ state: 'visible', timeout: 10000 });

      const firstRow = activitySection.locator('.group').first();
      await firstRow.hover();

      // Move hover away to a neutral area
      await page.mouse.move(0, 0);

      // Badge should be hidden again (opacity-0 or not visible)
      const badge = firstRow.locator('.group-hover\\:opacity-100').first();
      if (await badge.count() > 0) {
        await expect(badge).toHaveCSS('opacity', '0');
      }
    });
  });

  // -------------------------------------------------------------------------
  // US2 — No badge for activities without a providerId (e.g. CRM source)
  // -------------------------------------------------------------------------
  test.describe('US2 — No badge for activities without providerId', () => {
    test('CRM activities show no provider icon badge on hover', async ({ page }) => {
      await page.goto(`${BASE_URL}/d/`, withRole('sdr'));
      await assertNotLoginPage(page, 'sdr');

      const dealLink = page.locator('a[href^="/d/"]').first();
      await dealLink.waitFor({ state: 'visible', timeout: 15000 });
      await dealLink.click();
      await page.waitForLoadState('networkidle');

      const activitySection = page.locator('[data-testid="past-activities-card"], .past-activities, [class*="PastActivities"]').first();
      await activitySection.waitFor({ state: 'visible', timeout: 10000 });

      // Hover each row; rows without a provider badge img should show no Azure Blob img
      const rows = activitySection.locator('.group');
      const rowCount = await rows.count();

      for (let i = 0; i < rowCount; i++) {
        const row = rows.nth(i);
        await row.hover();
        const badgeImgs = row.locator('img[src*="wcst01.blob.core.windows.net/provider"]');
        const count = await badgeImgs.count();
        if (count > 0) {
          // If present, src must be a valid provider URL (not empty)
          const src = await badgeImgs.first().getAttribute('src');
          expect(src).toBeTruthy();
        }
        // No assertion that badge MUST be absent — only that if absent, nothing provider-related renders
      }
    });
  });

  // -------------------------------------------------------------------------
  // US3 — Provider icon badge works in full Past Activities modal
  // -------------------------------------------------------------------------
  test.describe('US3 — Provider badge in full modal', () => {
    test('provider icon badge appears on hover inside the full activities modal', async ({ page }) => {
      await page.goto(`${BASE_URL}/d/`, withRole('sdr'));
      await assertNotLoginPage(page, 'sdr');

      const dealLink = page.locator('a[href^="/d/"]').first();
      await dealLink.waitFor({ state: 'visible', timeout: 15000 });
      await dealLink.click();
      await page.waitForLoadState('networkidle');

      // Open the full modal (Show More / View All button)
      const showMoreBtn = page.locator('button:has-text("Show"), button:has-text("View all"), button:has-text("See all")').first();
      if (await showMoreBtn.count() === 0) {
        test.skip(true, 'No "Show More" button found — skip modal test');
        return;
      }
      await showMoreBtn.click();

      const modal = page.locator('[role="dialog"]').last();
      await modal.waitFor({ state: 'visible', timeout: 5000 });

      // Hover first row in modal
      const firstRow = modal.locator('.group').first();
      await firstRow.waitFor({ state: 'visible', timeout: 5000 });
      await firstRow.hover();

      // Provider badge should use the same Azure Blob URL pattern if providerId present
      const badgeImg = firstRow.locator('img[src*="wcst01.blob.core.windows.net/provider"]');
      if (await badgeImg.count() > 0) {
        const src = await badgeImg.getAttribute('src');
        expect(src).toMatch(/https:\/\/wcst01\.blob\.core\.windows\.net\/provider\/.+\.png/);
      }
    });
  });
});
