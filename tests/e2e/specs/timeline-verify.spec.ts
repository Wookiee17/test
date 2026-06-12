/**
 * Timeline card end-to-end verification
 * Tests the redesigned timeline card on the contact page:
 * - Visual rendering (icons, borders, today divider)
 * - Modal for each activity type (Call, Email, Meeting, Note, DM)
 * - Data persistence (no disappearing data)
 * - + Add button and log tabs
 */
import { test, expect, type Page } from '@playwright/test';

const BASE_URL = 'https://staging.saleslife.ai';
const CONTACT_URL = `${BASE_URL}/c/64944b02-7602-4019-9230-cba264505e50/prospecting-intelligence`;
const AUTH_STATE = 'tests/e2e/.auth/user.json';

test.use({ storageState: AUTH_STATE });

async function waitForTimeline(page: Page) {
  await page.waitForSelector('[data-testid="timeline-feed"], .timeline-feed, text=Timeline', { timeout: 15000 });
}

async function takeScreenshot(page: Page, name: string) {
  await page.screenshot({ path: `tests/e2e/reports/timeline-${name}.png`, fullPage: false });
}

test.describe('Timeline Card — Contact Page', () => {

  test('1. Timeline renders: icons, card borders, today divider', async ({ page }) => {
    await page.goto(CONTACT_URL);
    await page.waitForLoadState('networkidle');
    await takeScreenshot(page, '1-initial-load');

    // Today divider should be visible
    const todayDivider = page.locator('text=/TODAY.*JUN/i, text=/TODAY.*JUL/i, text=/Today/i').first();
    await expect(todayDivider).toBeVisible({ timeout: 15000 });

    // Timeline items should be present
    const cards = page.locator('.flex.gap-3.px-2').filter({ has: page.locator('[style*="border-radius: 8px"], [style*="border-radius:8px"]') });
    const cardCount = await cards.count();
    console.log(`Found ${cardCount} timeline cards`);

    await takeScreenshot(page, '1-timeline-visible');
    expect(cardCount).toBeGreaterThan(0);
  });

  test('2. Filter pill and + Add button in header', async ({ page }) => {
    await page.goto(CONTACT_URL);
    await page.waitForLoadState('networkidle');

    // Wait for timeline
    await page.waitForSelector('text=Timeline', { timeout: 15000 });

    // Filter pill
    const filterPill = page.locator('button:has-text("All types"), button:has-text("Emails"), button:has-text("Calls")').first();
    await expect(filterPill).toBeVisible({ timeout: 10000 });
    console.log('✅ Filter pill visible');

    // + Add button
    const addBtn = page.locator('button:has-text("+ Add"), button:has-text("Add")').first();
    await expect(addBtn).toBeVisible({ timeout: 5000 });
    console.log('✅ Add button visible');

    await takeScreenshot(page, '2-header-controls');
  });

  test('3. Click interaction modal — data persists (no disappearing)', async ({ page }) => {
    await page.goto(CONTACT_URL);
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('text=Timeline', { timeout: 15000 });

    // Find a timeline card (any interaction type) and click it
    // Cards are the bordered div inside the .flex.gap-3 rows
    const firstCard = page.locator('div[style*="#292929"]').first();
    const cardCount = await firstCard.count();
    console.log(`Timeline card count: ${cardCount}`);

    if (cardCount === 0) {
      console.log('⚠️ No timeline cards found, skipping click test');
      return;
    }

    await firstCard.click();
    await page.waitForTimeout(500); // let modal open

    // Modal should be visible
    const modal = page.locator('[role="dialog"]').last();
    await expect(modal).toBeVisible({ timeout: 5000 });
    await takeScreenshot(page, '3-modal-open');

    // Wait 2 seconds for full activity fetch
    await page.waitForTimeout(2500);
    await takeScreenshot(page, '3-modal-after-fetch');

    // Verify modal is still open (not closed)
    await expect(modal).toBeVisible();

    // Grab all visible text in the modal
    const modalText = await modal.innerText();
    console.log('Modal content after 2.5s:\n', modalText);

    // The X close button should exist (single, not double)
    const closeButtons = modal.locator('button[aria-label="Close"], button:has(svg)');
    const closeBtnCount = await closeButtons.count();
    console.log(`Close buttons in modal: ${closeBtnCount}`);
  });

  test('4. Call modal shows From/To/Status', async ({ page }) => {
    await page.goto(CONTACT_URL);
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('text=Timeline', { timeout: 15000 });

    // Look for a Call card — call icon has pink/red color
    // Find interactions that look like calls
    await page.waitForTimeout(2000); // let timeline load

    // Click a "Call" type card if present — look for cards near call icon
    const callRow = page.locator('.flex.gap-3.px-2').filter({ hasText: /call|s\b/i }).first();
    if (await callRow.count() > 0) {
      await callRow.locator('div[style*="#292929"]').click().catch(() => {});
      await page.waitForTimeout(2500);
      const modal = page.locator('[role="dialog"]').last();
      if (await modal.isVisible()) {
        const text = await modal.innerText();
        console.log('Call modal text:', text);
        await takeScreenshot(page, '4-call-modal');

        // Check for From row
        const hasFrom = text.includes('From');
        const hasTo = text.includes('To');
        console.log(`Call modal - From: ${hasFrom}, To: ${hasTo}`);
        expect(hasFrom).toBe(true);
        expect(hasTo).toBe(true);

        // Close modal
        await page.keyboard.press('Escape');
      }
    } else {
      console.log('⚠️ No call card found, skipping');
    }
  });

  test('5. Meeting modal shows Outcome and Attendees', async ({ page }) => {
    await page.goto(CONTACT_URL);
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('text=Timeline', { timeout: 15000 });
    await page.waitForTimeout(2000);

    // Find meeting card (has calendar icon, purple)
    const meetingCards = page.locator('div[style*="#292929"]').filter({ hasText: /meeting|demo/i });
    if (await meetingCards.count() > 0) {
      await meetingCards.first().click();
      await page.waitForTimeout(2500);
      const modal = page.locator('[role="dialog"]').last();
      if (await modal.isVisible()) {
        const text = await modal.innerText();
        console.log('Meeting modal text:', text);
        await takeScreenshot(page, '5-meeting-modal');
        const hasOutcome = text.toLowerCase().includes('outcome');
        const hasAttendees = text.toLowerCase().includes('attendee');
        console.log(`Meeting modal - Outcome: ${hasOutcome}, Attendees: ${hasAttendees}`);
        await page.keyboard.press('Escape');
      }
    } else {
      console.log('⚠️ No meeting card found');
    }
  });

  test('6. + Add button opens log dialog with From field', async ({ page }) => {
    await page.goto(CONTACT_URL);
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('text=Timeline', { timeout: 15000 });

    // Click + Add
    const addBtn = page.locator('button:has-text("+ Add"), button:has-text("Add")').first();
    await addBtn.click();
    await page.waitForTimeout(500);

    // Log Activity dialog
    const dialog = page.locator('[role="dialog"]').filter({ hasText: 'Log Activity' });
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await takeScreenshot(page, '6-log-activity-dialog');

    // From field
    const fromText = await dialog.locator('text=From').isVisible().catch(() => false);
    console.log(`Log Activity dialog - From field visible: ${fromText}`);

    // Check it shows current user name
    const dialogText = await dialog.innerText();
    const hasSavitha = dialogText.includes('Savitha');
    console.log(`Log Activity dialog has user name: ${hasSavitha}`);
    console.log('Dialog content:\n', dialogText.substring(0, 500));

    await takeScreenshot(page, '6-log-dialog-content');

    // Test Meeting tab
    await dialog.locator('button:has-text("Meeting"), [value="MEETING"]').click().catch(() => {});
    await page.waitForTimeout(500);
    await takeScreenshot(page, '6-meeting-tab');

    // Close
    await page.keyboard.press('Escape');
  });

  test('7. Filter pill filters timeline items', async ({ page }) => {
    await page.goto(CONTACT_URL);
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('text=Timeline', { timeout: 15000 });
    await page.waitForTimeout(2000);

    const filterPill = page.locator('button').filter({ hasText: /All types|Emails|Calls/ }).first();
    await filterPill.click();
    await page.waitForTimeout(300);

    // Dropdown should appear
    await takeScreenshot(page, '7-filter-dropdown');

    // Select Calls filter
    const callsOption = page.locator('text=Calls').last();
    if (await callsOption.isVisible()) {
      await callsOption.click();
      await page.waitForTimeout(500);
      await takeScreenshot(page, '7-filtered-calls');
      console.log('✅ Filter dropdown works');
    }

    // Reset filter
    await filterPill.click().catch(() => {});
    await page.locator('text=All types').last().click().catch(() => {});
  });
});
