/**
 * Timeline card verification — runs against local dev server (port 3001)
 * with staging auth tokens injected directly.
 */
import { test, expect, type Page, type BrowserContext } from '@playwright/test';
import { readFileSync } from 'fs';
import path from 'path';

const LOCAL_URL = 'http://localhost:3001';
// Try both possible contact IDs — pick whichever loads the timeline
const CONTACT_PATH = '/c/64944b02-7602-4019-9230-cba264505e50/prospecting-intelligence';

// Read auth tokens from saved state — use first available origin
const authState = JSON.parse(readFileSync('tests/e2e/.auth/user.json', 'utf-8'));
const anyOrigin = authState.origins?.[0];
const tokens: Record<string, string> = {};
if (anyOrigin?.localStorage) {
  for (const item of anyOrigin.localStorage) {
    tokens[item.name] = item.value;
  }
}
console.log('Auth tokens available:', Object.keys(tokens).join(', '));

// Inject tokens for localhost by loading the page, injecting via evaluate, then reloading
async function injectAuth(context: BrowserContext) {
  void context; // context not needed with this approach
}

async function screenshot(page: Page, name: string) {
  await page.screenshot({ path: `tests/e2e/reports/tl-${name}.png` });
  console.log(`📸 tl-${name}.png`);
}

async function gotoContact(page: Page) {
  // addInitScript runs BEFORE any page script on every navigation — ensures tokens
  // are in localStorage before the React app boots and checks auth
  await page.addInitScript((t) => {
    for (const [k, v] of Object.entries(t)) window.localStorage.setItem(k, v as string);
  }, tokens);

  await page.goto(LOCAL_URL + CONTACT_PATH);
  await page.waitForLoadState('networkidle');
}

test.describe('Timeline Card — local dev', () => {

  test('Setup: inject auth + navigate to contact', async ({ page }) => {
    await gotoContact(page);
    await screenshot(page, '00-initial');
    const lsFinal = await page.evaluate(() => localStorage.getItem('authToken'));
    console.log('Final URL:', page.url(), '| token:', lsFinal ? '✓ present' : '✗ missing');
    const bodyText = await page.locator('body').innerText();
    console.log('Page excerpt:', bodyText.substring(0, 300));
  });

  test('1. Timeline renders correctly', async ({ page }) => {
    await gotoContact(page);
    await page.waitForTimeout(3000); // wait for API data

    await screenshot(page, '01-timeline');

    // Today divider
    const todayLocator = page.getByText(/TODAY.*JUN|TODAY.*JUL|Today · Jun|Today · Jul/i).first();
    const hasDivider = await todayLocator.isVisible().catch(() => false);
    console.log(`Today divider: ${hasDivider}`);

    // Timeline + Add button
    const addBtn = page.getByRole('button', { name: /\+ Add|Add/i }).first();
    const hasAdd = await addBtn.isVisible().catch(() => false);
    console.log(`+ Add button: ${hasAdd}`);

    // Filter pill
    const filterPill = page.getByRole('button').filter({ hasText: /All types/i }).first();
    const hasFilter = await filterPill.isVisible().catch(() => false);
    console.log(`Filter pill: ${hasFilter}`);
  });

  test('2. Click first timeline item — modal opens with From/To', async ({ page }) => {
    await gotoContact(page);
    await page.waitForTimeout(4000);

    // Find timeline cards (the bordered dark cards)
    const cards = page.locator('div').filter({
      has: page.locator('[style*="background: rgb(41, 41, 41)"], [style*="background: #292929"]')
    });
    const count = await cards.count();
    console.log(`Timeline cards found: ${count}`);

    if (count === 0) {
      await screenshot(page, '02-no-cards');
      console.log('⚠️ No timeline cards found');
      return;
    }

    await screenshot(page, '02-before-click');
    await cards.first().click();
    await page.waitForTimeout(3000); // wait for getActivity fetch

    const modal = page.locator('[role="dialog"]').last();
    const modalVisible = await modal.isVisible().catch(() => false);
    console.log(`Modal visible: ${modalVisible}`);

    if (modalVisible) {
      await screenshot(page, '02-modal-open');
      const modalText = await modal.innerText();
      console.log('Modal content:\n', modalText);

      // Data should persist — wait another 2s and check again
      await page.waitForTimeout(2000);
      await screenshot(page, '02-modal-after-2s');
      const modalText2 = await modal.innerText();
      console.log('Modal content after 2s:\n', modalText2);

      const dataVanished = modalText.length > 30 && modalText2.length < 20;
      console.log(`Data vanished: ${dataVanished}`);
      if (dataVanished) console.log('❌ DATA IS VANISHING');

      await page.keyboard.press('Escape');
    }
  });

  test('3. Call modal — From/To/Status/Duration/Outcome', async ({ page }) => {
    await gotoContact(page);
    await page.waitForTimeout(4000);

    // Find call items (pink/red icon color in marker)
    const allCards = page.locator('div[style*="#292929"]');
    const cardCount = await allCards.count();

    let callModalOpened = false;
    for (let i = 0; i < Math.min(cardCount, 10); i++) {
      const card = allCards.nth(i);
      const text = await card.innerText().catch(() => '');
      if (/call|s\b/i.test(text) || i < 3) {
        await card.click();
        await page.waitForTimeout(2500);
        const modal = page.locator('[role="dialog"]').last();
        if (await modal.isVisible().catch(() => false)) {
          const t = await modal.innerText();
          if (t.toLowerCase().includes('call') || t.toLowerCase().includes('from')) {
            callModalOpened = true;
            await screenshot(page, `03-call-modal-${i}`);
            console.log(`Card ${i} modal:`, t);

            const rows = { from: /From/i.test(t), to: /To/i.test(t), status: /Status|Direction/i.test(t), duration: /Duration/i.test(t), outcome: /Outcome/i.test(t) };
            console.log('Rows present:', rows);
            break;
          }
          await page.keyboard.press('Escape');
          await page.waitForTimeout(300);
        }
      }
    }
    if (!callModalOpened) console.log('⚠️ No call modal found in first 10 cards');
  });

  test('4. Meeting modal — Outcome/Attendees', async ({ page }) => {
    await gotoContact(page);
    await page.waitForTimeout(4000);

    const allCards = page.locator('div[style*="#292929"]');
    const count = await allCards.count();

    for (let i = 0; i < Math.min(count, 15); i++) {
      const card = allCards.nth(i);
      await card.click();
      await page.waitForTimeout(2500);
      const modal = page.locator('[role="dialog"]').last();
      if (await modal.isVisible().catch(() => false)) {
        const t = await modal.innerText();
        if (t.toLowerCase().includes('meeting') || t.toLowerCase().includes('attendee')) {
          await screenshot(page, `04-meeting-modal-${i}`);
          console.log(`Meeting modal (card ${i}):`, t);
          const rows = { outcome: /Outcome/i.test(t), attendees: /Attendee/i.test(t), loggedBy: /Logged by/i.test(t) };
          console.log('Meeting modal rows:', rows);
          break;
        }
        await page.keyboard.press('Escape');
        await page.waitForTimeout(300);
      }
    }
  });

  test('5. + Add → Log Activity → From field shows user', async ({ page }) => {
    await gotoContact(page);
    await page.waitForTimeout(3000);

    const addBtn = page.getByRole('button').filter({ hasText: /\+ ?Add/i }).first();
    const hasAdd = await addBtn.isVisible().catch(() => false);
    if (!hasAdd) {
      console.log('⚠️ + Add button not found');
      await screenshot(page, '05-no-add-btn');
      return;
    }

    await addBtn.click();
    await page.waitForTimeout(1000);
    const dialog = page.locator('[role="dialog"]').filter({ hasText: 'Log Activity' });
    if (!await dialog.isVisible().catch(() => false)) {
      console.log('⚠️ Log Activity dialog not found');
      return;
    }

    await screenshot(page, '05-log-activity-call');
    const callText = await dialog.innerText();
    console.log('Call tab content:\n', callText.substring(0, 400));
    const hasFrom = /From/i.test(callText);
    const hasSavitha = /Savitha/i.test(callText);
    console.log(`Call tab - From: ${hasFrom}, User name: ${hasSavitha}`);

    // Switch to Meeting tab
    const meetingTab = dialog.getByRole('button').filter({ hasText: 'Meeting' }).first();
    if (await meetingTab.isVisible().catch(() => false)) {
      await meetingTab.click();
      await page.waitForTimeout(800);
      await screenshot(page, '05-log-activity-meeting');
      const meetText = await dialog.innerText();
      console.log('Meeting tab content:\n', meetText.substring(0, 400));
      const hasAttendees = /Attendee/i.test(meetText);
      console.log(`Meeting tab - Attendees section: ${hasAttendees}`);
    }

    await page.keyboard.press('Escape');
  });

  test('6. Filter pill works', async ({ page }) => {
    await gotoContact(page);
    await page.waitForTimeout(3000);

    const filterBtn = page.getByRole('button').filter({ hasText: /All types/i }).first();
    if (!await filterBtn.isVisible().catch(() => false)) {
      console.log('⚠️ Filter pill not found');
      return;
    }

    const cardsBefore = await page.locator('div[style*="#292929"]').count();
    console.log(`Cards before filter: ${cardsBefore}`);

    await filterBtn.click();
    await page.waitForTimeout(500);
    await screenshot(page, '06-filter-dropdown');

    // Select Calls
    const callsOpt = page.getByText('Calls').last();
    if (await callsOpt.isVisible().catch(() => false)) {
      await callsOpt.click();
      await page.waitForTimeout(500);
      const cardsAfter = await page.locator('div[style*="#292929"]').count();
      console.log(`Cards after Calls filter: ${cardsAfter}`);
      await screenshot(page, '06-calls-filtered');
    }
  });
});
