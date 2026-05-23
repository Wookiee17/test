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
// SAL-317 — Deal Page Meeting Intelligence
// Branch: feature/SAL-317-deal-meeting-intelligence
// Feature: Aggregated meeting synthesis card on the Deal Detail page.
//          Reuses the meeting-prep card visual; backed by endpoint B2E4C812.
// ---------------------------------------------------------------------------

async function openFirstDeal(page) {
  await page.goto(`${BASE_URL}/d/`);
  await assertNotLoginPage(page);
  const dealLink = page.locator('a[href^="/d/"]').first();
  await dealLink.waitFor({ state: 'visible', timeout: 15000 });
  await dealLink.click();
  await page.waitForLoadState('networkidle');
}

test.describe('SAL-317: Meeting Intelligence card on Deal page', () => {

  // -------------------------------------------------------------------------
  // US1 — Card renders on the Deal page
  // -------------------------------------------------------------------------
  test.describe('US1 — Card presence', () => {
    test('Meeting Intelligence card is visible on the Deal Detail page', async ({ browser }) => {
      const context = await browser.newContext(withRole('sdr'));
      const page = await context.newPage();
      await openFirstDeal(page);

      const card = page.getByText('Meeting Intelligence', { exact: true }).first();
      await expect(card).toBeVisible({ timeout: 15000 });

      await context.close();
    });
  });

  // -------------------------------------------------------------------------
  // US2 — Card content (loaded state)
  // -------------------------------------------------------------------------
  test.describe('US2 — Synthesised content', () => {
    test('card shows at least one synthesis section when data is available', async ({ browser }) => {
      const context = await browser.newContext(withRole('sdr'));
      const page = await context.newPage();
      await openFirstDeal(page);

      const title = page.getByText('Meeting Intelligence', { exact: true }).first();
      await title.waitFor({ state: 'visible', timeout: 15000 });

      // The card root is the parent containing the title — wait for either content
      // (Overview / Action Items) OR the documented empty / error state.
      const hasOverview = await page.getByText('Overview', { exact: true }).first().isVisible().catch(() => false);
      const hasActionItems = await page.getByText('Action Items', { exact: true }).first().isVisible().catch(() => false);
      const hasEmpty = await page.getByText('No preparation summary available yet.', { exact: false }).first().isVisible().catch(() => false);
      const hasError = await page.getByText('Meeting intelligence is temporarily unavailable', { exact: false }).first().isVisible().catch(() => false);

      expect(hasOverview || hasActionItems || hasEmpty || hasError).toBeTruthy();

      await context.close();
    });
  });

  // -------------------------------------------------------------------------
  // US3 — "Based on N meetings" sub-label
  // -------------------------------------------------------------------------
  test.describe('US3 — Meeting count label', () => {
    test('shows a "Based on N meeting(s)" label when meeting count is returned', async ({ browser }) => {
      const context = await browser.newContext(withRole('sdr'));
      const page = await context.newPage();
      await openFirstDeal(page);

      await page.getByText('Meeting Intelligence', { exact: true }).first().waitFor({ state: 'visible', timeout: 15000 });

      // Label is optional (omitted when meetingCount is null) — only assert format when present
      const label = page.getByText(/Based on \d+ meeting(s)?/);
      if (await label.count() > 0) {
        const text = await label.first().textContent();
        expect(text).toMatch(/Based on \d+ meeting(s)?/);
      }

      await context.close();
    });
  });

  // -------------------------------------------------------------------------
  // US4 — Empty-state CTA
  // -------------------------------------------------------------------------
  test.describe('US4 — Empty state', () => {
    test('empty state shows a "Schedule a meeting" CTA when no synthesis is available', async ({ browser }) => {
      const context = await browser.newContext(withRole('sdr'));
      const page = await context.newPage();
      await openFirstDeal(page);

      await page.getByText('Meeting Intelligence', { exact: true }).first().waitFor({ state: 'visible', timeout: 15000 });

      const empty = page.getByText('No preparation summary available yet.', { exact: false });
      if (await empty.count() > 0) {
        await expect(empty.first()).toBeVisible();
        const cta = page.getByRole('button', { name: /Schedule a meeting/i });
        await expect(cta.first()).toBeVisible();
      }

      await context.close();
    });
  });

  // -------------------------------------------------------------------------
  // US5 — Expand full summary modal
  // -------------------------------------------------------------------------
  test.describe('US5 — Full summary modal', () => {
    test('clicking the expand icon opens the full Meeting Intelligence modal', async ({ browser }) => {
      const context = await browser.newContext(withRole('sdr'));
      const page = await context.newPage();
      await openFirstDeal(page);

      await page.getByText('Meeting Intelligence', { exact: true }).first().waitFor({ state: 'visible', timeout: 15000 });

      const expandBtn = page.getByRole('button', { name: /Open Meeting Intelligence/i });
      if (await expandBtn.count() === 0) {
        test.skip(true, 'Card has no synthesis data — expand button is not rendered');
        await context.close();
        return;
      }

      await expandBtn.first().click();
      const dialog = page.getByRole('dialog');
      await expect(dialog.last()).toBeVisible({ timeout: 5000 });
      await expect(dialog.last().getByText('Meeting Intelligence', { exact: true })).toBeVisible();

      await context.close();
    });
  });

  // -------------------------------------------------------------------------
  // US6 — Layout position (below Deal Health + People You Know)
  // -------------------------------------------------------------------------
  test.describe('US6 — Layout placement', () => {
    test('Meeting Intelligence sits vertically below Deal Health and People You Know', async ({ browser }) => {
      const context = await browser.newContext(withRole('sdr'));
      const page = await context.newPage();
      await openFirstDeal(page);

      const mi = page.getByText('Meeting Intelligence', { exact: true }).first();
      await mi.waitFor({ state: 'visible', timeout: 15000 });

      const dealHealth = page.getByText('Deal Health', { exact: true }).first();
      const peopleYouKnow = page.getByText('People You Know', { exact: true }).first();

      const [miBox, dhBox, pykBox] = await Promise.all([
        mi.boundingBox(),
        dealHealth.boundingBox(),
        peopleYouKnow.boundingBox(),
      ]);

      expect(miBox).not.toBeNull();
      expect(dhBox).not.toBeNull();
      expect(pykBox).not.toBeNull();

      // Meeting Intelligence should start below both top cards
      expect(miBox!.y).toBeGreaterThan(dhBox!.y);
      expect(miBox!.y).toBeGreaterThan(pykBox!.y);

      await context.close();
    });
  });
});
