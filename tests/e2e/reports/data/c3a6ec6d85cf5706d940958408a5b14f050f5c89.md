# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: timeline-local.spec.ts >> Timeline Card — local dev >> Setup: inject auth + navigate to contact
- Location: tests\e2e\specs\timeline-local.spec.ts:47:3

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: page.waitForLoadState: Test timeout of 60000ms exceeded.
=========================== logs ===========================
  "commit" event fired
  "domcontentloaded" event fired
  "load" event fired
  "commit" event fired
  "domcontentloaded" event fired
  "load" event fired
  "commit" event fired
  "domcontentloaded" event fired
  "load" event fired
  "commit" event fired
  "domcontentloaded" event fired
  "load" event fired
  "commit" event fired
  "domcontentloaded" event fired
  "load" event fired
  "commit" event fired
  "domcontentloaded" event fired
  "load" event fired
  "commit" event fired
  "domcontentloaded" event fired
  "load" event fired
  "commit" event fired
  "domcontentloaded" event fired
  "load" event fired
  "commit" event fired
  "domcontentloaded" event fired
  "load" event fired
  "commit" event fired
  "domcontentloaded" event fired
  "load" event fired
  "commit" event fired
  "domcontentloaded" event fired
  "load" event fired
  "commit" event fired
  "domcontentloaded" event fired
  "load" event fired
  "commit" event fired
  "domcontentloaded" event fired
  "load" event fired
  "commit" event fired
  "domcontentloaded" event fired
  "load" event fired
  "commit" event fired
  "domcontentloaded" event fired
  "load" event fired
  "commit" event fired
  "domcontentloaded" event fired
  "load" event fired
  "commit" event fired
============================================================
```

# Test source

```ts
  1   | /**
  2   |  * Timeline card verification — runs against local dev server (port 3001)
  3   |  * with staging auth tokens injected directly.
  4   |  */
  5   | import { test, expect, type Page, type BrowserContext } from '@playwright/test';
  6   | import { readFileSync } from 'fs';
  7   | import path from 'path';
  8   | 
  9   | const LOCAL_URL = 'http://localhost:3001';
  10  | // Try both possible contact IDs — pick whichever loads the timeline
  11  | const CONTACT_PATH = '/c/64944b02-7602-4019-9230-cba264505e50/prospecting-intelligence';
  12  | 
  13  | // Read auth tokens from saved state — use first available origin
  14  | const authState = JSON.parse(readFileSync('tests/e2e/.auth/user.json', 'utf-8'));
  15  | const anyOrigin = authState.origins?.[0];
  16  | const tokens: Record<string, string> = {};
  17  | if (anyOrigin?.localStorage) {
  18  |   for (const item of anyOrigin.localStorage) {
  19  |     tokens[item.name] = item.value;
  20  |   }
  21  | }
  22  | console.log('Auth tokens available:', Object.keys(tokens).join(', '));
  23  | 
  24  | // Inject tokens for localhost by loading the page, injecting via evaluate, then reloading
  25  | async function injectAuth(context: BrowserContext) {
  26  |   void context; // context not needed with this approach
  27  | }
  28  | 
  29  | async function screenshot(page: Page, name: string) {
  30  |   await page.screenshot({ path: `tests/e2e/reports/tl-${name}.png` });
  31  |   console.log(`📸 tl-${name}.png`);
  32  | }
  33  | 
  34  | async function gotoContact(page: Page) {
  35  |   // addInitScript runs BEFORE any page script on every navigation — ensures tokens
  36  |   // are in localStorage before the React app boots and checks auth
  37  |   await page.addInitScript((t) => {
  38  |     for (const [k, v] of Object.entries(t)) window.localStorage.setItem(k, v as string);
  39  |   }, tokens);
  40  | 
  41  |   await page.goto(LOCAL_URL + CONTACT_PATH);
> 42  |   await page.waitForLoadState('networkidle');
      |              ^ Error: page.waitForLoadState: Test timeout of 60000ms exceeded.
  43  | }
  44  | 
  45  | test.describe('Timeline Card — local dev', () => {
  46  | 
  47  |   test('Setup: inject auth + navigate to contact', async ({ page }) => {
  48  |     await gotoContact(page);
  49  |     await screenshot(page, '00-initial');
  50  |     const lsFinal = await page.evaluate(() => localStorage.getItem('authToken'));
  51  |     console.log('Final URL:', page.url(), '| token:', lsFinal ? '✓ present' : '✗ missing');
  52  |     const bodyText = await page.locator('body').innerText();
  53  |     console.log('Page excerpt:', bodyText.substring(0, 300));
  54  |   });
  55  | 
  56  |   test('1. Timeline renders correctly', async ({ page }) => {
  57  |     await gotoContact(page);
  58  |     await page.waitForTimeout(3000); // wait for API data
  59  | 
  60  |     await screenshot(page, '01-timeline');
  61  | 
  62  |     // Today divider
  63  |     const todayLocator = page.getByText(/TODAY.*JUN|TODAY.*JUL|Today · Jun|Today · Jul/i).first();
  64  |     const hasDivider = await todayLocator.isVisible().catch(() => false);
  65  |     console.log(`Today divider: ${hasDivider}`);
  66  | 
  67  |     // Timeline + Add button
  68  |     const addBtn = page.getByRole('button', { name: /\+ Add|Add/i }).first();
  69  |     const hasAdd = await addBtn.isVisible().catch(() => false);
  70  |     console.log(`+ Add button: ${hasAdd}`);
  71  | 
  72  |     // Filter pill
  73  |     const filterPill = page.getByRole('button').filter({ hasText: /All types/i }).first();
  74  |     const hasFilter = await filterPill.isVisible().catch(() => false);
  75  |     console.log(`Filter pill: ${hasFilter}`);
  76  |   });
  77  | 
  78  |   test('2. Click first timeline item — modal opens with From/To', async ({ page }) => {
  79  |     await gotoContact(page);
  80  |     await page.waitForTimeout(4000);
  81  | 
  82  |     // Find timeline cards (the bordered dark cards)
  83  |     const cards = page.locator('div').filter({
  84  |       has: page.locator('[style*="background: rgb(41, 41, 41)"], [style*="background: #292929"]')
  85  |     });
  86  |     const count = await cards.count();
  87  |     console.log(`Timeline cards found: ${count}`);
  88  | 
  89  |     if (count === 0) {
  90  |       await screenshot(page, '02-no-cards');
  91  |       console.log('⚠️ No timeline cards found');
  92  |       return;
  93  |     }
  94  | 
  95  |     await screenshot(page, '02-before-click');
  96  |     await cards.first().click();
  97  |     await page.waitForTimeout(3000); // wait for getActivity fetch
  98  | 
  99  |     const modal = page.locator('[role="dialog"]').last();
  100 |     const modalVisible = await modal.isVisible().catch(() => false);
  101 |     console.log(`Modal visible: ${modalVisible}`);
  102 | 
  103 |     if (modalVisible) {
  104 |       await screenshot(page, '02-modal-open');
  105 |       const modalText = await modal.innerText();
  106 |       console.log('Modal content:\n', modalText);
  107 | 
  108 |       // Data should persist — wait another 2s and check again
  109 |       await page.waitForTimeout(2000);
  110 |       await screenshot(page, '02-modal-after-2s');
  111 |       const modalText2 = await modal.innerText();
  112 |       console.log('Modal content after 2s:\n', modalText2);
  113 | 
  114 |       const dataVanished = modalText.length > 30 && modalText2.length < 20;
  115 |       console.log(`Data vanished: ${dataVanished}`);
  116 |       if (dataVanished) console.log('❌ DATA IS VANISHING');
  117 | 
  118 |       await page.keyboard.press('Escape');
  119 |     }
  120 |   });
  121 | 
  122 |   test('3. Call modal — From/To/Status/Duration/Outcome', async ({ page }) => {
  123 |     await gotoContact(page);
  124 |     await page.waitForTimeout(4000);
  125 | 
  126 |     // Find call items (pink/red icon color in marker)
  127 |     const allCards = page.locator('div[style*="#292929"]');
  128 |     const cardCount = await allCards.count();
  129 | 
  130 |     let callModalOpened = false;
  131 |     for (let i = 0; i < Math.min(cardCount, 10); i++) {
  132 |       const card = allCards.nth(i);
  133 |       const text = await card.innerText().catch(() => '');
  134 |       if (/call|s\b/i.test(text) || i < 3) {
  135 |         await card.click();
  136 |         await page.waitForTimeout(2500);
  137 |         const modal = page.locator('[role="dialog"]').last();
  138 |         if (await modal.isVisible().catch(() => false)) {
  139 |           const t = await modal.innerText();
  140 |           if (t.toLowerCase().includes('call') || t.toLowerCase().includes('from')) {
  141 |             callModalOpened = true;
  142 |             await screenshot(page, `03-call-modal-${i}`);
```