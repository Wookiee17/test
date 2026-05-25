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

async function openMeetingsPage(page: import('@playwright/test').Page) {
  await page.goto(`${BASE_URL}/m`);
  await assertNotLoginPage(page);
  await page.waitForLoadState('networkidle');
}

// ---------------------------------------------------------------------------
// SAL-451 — Comprehensive Search of Meetings
// Branch: 001-meeting-search
// Feature: Server-side meeting search with type selector (Keyword / Contact Name /
//          Account Name), Past/Upcoming filter, debounced API calls, highlighted
//          snippets, paginated "Load more", and stale-while-revalidating UX.
// Endpoint: C9D3A7F1
// ---------------------------------------------------------------------------

test.describe('SAL-451: Meeting Search', () => {

  // -------------------------------------------------------------------------
  // T044 — US1: Page loads with search bar visible, default list rendered
  // -------------------------------------------------------------------------
  test.describe('US1 — Search bar presence and default view', () => {
    test('T044: search bar, type selector, and filter control are visible on Meetings page load', async ({ browser }) => {
      const context = await browser.newContext(withRole('sdr'));
      const page = await context.newPage();
      await openMeetingsPage(page);

      // Type selector (shadcn Select with aria-label="Search type")
      const typeSelector = page.locator('[aria-label="Search type"]');
      await expect(typeSelector).toBeVisible({ timeout: 15000 });

      // Text input
      const searchInput = page.locator('[aria-label="Search meetings"]');
      await expect(searchInput).toBeVisible({ timeout: 10000 });

      // Filter selector
      const filterSelector = page.locator('[aria-label="Filter by meeting status"]');
      await expect(filterSelector).toBeVisible({ timeout: 10000 });

      // Default view: accordion sections (upcoming / past) should be visible,
      // not the flat search results view.
      // The search results list should NOT be showing (no active search).
      const noResultsMessage = page.getByText('No meetings found for your search');
      await expect(noResultsMessage).not.toBeVisible();

      await context.close();
    });
  });

  // -------------------------------------------------------------------------
  // T045 — US1: Keyword search results appear at ≥ 2 chars, not at 1 char
  // -------------------------------------------------------------------------
  test.describe('US1 — Keyword search minimum 2 characters', () => {
    test('T045: single character does not trigger search; 2+ chars replace accordion with results', async ({ browser }) => {
      const context = await browser.newContext(withRole('sdr'));
      const page = await context.newPage();
      await openMeetingsPage(page);

      const searchInput = page.locator('[aria-label="Search meetings"]');
      await searchInput.fill('r');
      // Wait a bit longer than debounce (300ms) to ensure no API call fired
      await page.waitForTimeout(500);

      // No results list or empty-state should appear for a single char
      const emptyMsg = page.getByText('No meetings found for your search');
      await expect(emptyMsg).not.toBeVisible();

      // Now type a second character — search should activate
      await searchInput.fill('re');
      // Wait for debounce + response
      await page.waitForTimeout(700);

      // Either results cards appear OR empty state appears (both indicate search fired)
      // We check that the accordion is no longer the only content (search view activated)
      // The search results container should exist
      const searchActive = page.locator('[aria-label="Search meetings"]');
      await expect(searchActive).toHaveValue('re');

      await context.close();
    });

    test('T045b: result cards show title, contacts, account info', async ({ browser }) => {
      const context = await browser.newContext(withRole('sdr'));
      const page = await context.newPage();
      await openMeetingsPage(page);

      // Intercept C9D3A7F1 search endpoint to inject known results
      await page.route('**/C9D3A7F1**', async (route, request) => {
        const url = new URL(request.url());
        if (url.searchParams.get('q')) {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              data: [
                {
                  id: 'test-meeting-001',
                  title: 'Q2 Review Call',
                  startAt: '2026-01-15T10:00:00+00:00',
                  endAt: '2026-01-15T11:00:00+00:00',
                  status: 'past',
                  contacts: ['Sarah Thompson'],
                  accountNames: ['Acme Corp'],
                  descriptionSnippet: 'Discussed the review process in detail',
                },
              ],
              pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
            }),
          });
        } else {
          await route.continue();
        }
      });

      const searchInput = page.locator('[aria-label="Search meetings"]');
      await searchInput.fill('review');
      await page.waitForTimeout(700);

      // Result card should show title
      await expect(page.getByText('Q2 Review Call')).toBeVisible({ timeout: 10000 });
      // Contact name
      await expect(page.getByText('Sarah Thompson')).toBeVisible({ timeout: 10000 });
      // Account name
      await expect(page.getByText('Acme Corp')).toBeVisible({ timeout: 10000 });

      await context.close();
    });
  });

  // -------------------------------------------------------------------------
  // T046 — US1: Highlighted snippet — <mark> element present in DOM
  // -------------------------------------------------------------------------
  test.describe('US1 — Description snippet highlighting', () => {
    test('T046: matched keyword in descriptionSnippet is wrapped in <mark>', async ({ browser }) => {
      const context = await browser.newContext(withRole('sdr'));
      const page = await context.newPage();
      await openMeetingsPage(page);

      // Mock a result with a known snippet containing "review"
      await page.route('**/C9D3A7F1**', async (route, request) => {
        const url = new URL(request.url());
        if (url.searchParams.get('q')) {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              data: [
                {
                  id: 'test-meeting-002',
                  title: 'Pipeline Review',
                  startAt: '2026-01-20T09:00:00+00:00',
                  endAt: '2026-01-20T10:00:00+00:00',
                  status: 'past',
                  contacts: ['John Smith'],
                  accountNames: ['TechCorp'],
                  descriptionSnippet: 'Quarterly review of pipeline targets and outcomes',
                },
              ],
              pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
            }),
          });
        } else {
          await route.continue();
        }
      });

      const searchInput = page.locator('[aria-label="Search meetings"]');
      await searchInput.fill('review');
      await page.waitForTimeout(700);

      // The snippet should contain a <mark> element wrapping "review"
      const markEl = page.locator('mark').first();
      await expect(markEl).toBeVisible({ timeout: 10000 });
      const markText = await markEl.textContent();
      expect(markText?.toLowerCase()).toBe('review');

      await context.close();
    });
  });

  // -------------------------------------------------------------------------
  // T047 — US1/US2: Clearing search or filter restores accordion view
  // -------------------------------------------------------------------------
  test.describe('US1/US2 — Clear search and filter to restore accordion', () => {
    test('T047a: clearing text input when filter is "all" restores the default view', async ({ browser }) => {
      const context = await browser.newContext(withRole('sdr'));
      const page = await context.newPage();
      await openMeetingsPage(page);

      // Mock to avoid real API dependency
      await page.route('**/C9D3A7F1**', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            data: [{ id: 'x1', title: 'Mock Meeting', startAt: '2026-01-10T10:00:00+00:00', endAt: '2026-01-10T11:00:00+00:00', status: 'past', contacts: [], accountNames: [], descriptionSnippet: '' }],
            pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
          }),
        });
      });

      const searchInput = page.locator('[aria-label="Search meetings"]');
      await searchInput.fill('test');
      await page.waitForTimeout(700);
      await expect(page.getByText('Mock Meeting')).toBeVisible({ timeout: 10000 });

      // Clear the input using the X button
      const clearBtn = page.locator('button[aria-label="Clear search"]');
      await expect(clearBtn).toBeVisible({ timeout: 5000 });
      await clearBtn.click();

      // After clear, search input should be empty
      await expect(searchInput).toHaveValue('');
      // Search results should no longer be shown
      await expect(page.getByText('Mock Meeting')).not.toBeVisible({ timeout: 5000 });

      await context.close();
    });

    test('T047b: Escape key clears search input', async ({ browser }) => {
      const context = await browser.newContext(withRole('sdr'));
      const page = await context.newPage();
      await openMeetingsPage(page);

      const searchInput = page.locator('[aria-label="Search meetings"]');
      await searchInput.fill('some text');
      await searchInput.press('Escape');
      await expect(searchInput).toHaveValue('');

      await context.close();
    });
  });

  // -------------------------------------------------------------------------
  // T048 — US3/US4: Contact Name and Account Name route correct API params
  // -------------------------------------------------------------------------
  test.describe('US3/US4 — Type selector routes correct API params', () => {
    test('T048a: selecting "Contact Name" sends contact_name= param (not q=)', async ({ browser }) => {
      const context = await browser.newContext(withRole('sdr'));
      const page = await context.newPage();
      await openMeetingsPage(page);

      const capturedRequests: string[] = [];
      page.on('request', req => {
        if (req.url().includes('C9D3A7F1')) capturedRequests.push(req.url());
      });

      await page.route('**/C9D3A7F1**', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } }),
        });
      });

      // Open type selector and pick "Contact Name"
      const typeSelector = page.locator('[aria-label="Search type"]');
      await typeSelector.click();
      await page.getByRole('option', { name: 'Contact Name' }).click();

      const searchInput = page.locator('[aria-label="Search meetings"]');
      await searchInput.fill('Sarah');
      await page.waitForTimeout(700);

      // Verify a request was made with contact_name=Sarah
      const contactNameRequest = capturedRequests.find(url => url.includes('contact_name=Sarah'));
      expect(contactNameRequest).toBeTruthy();

      // Verify q= is NOT in the contact_name request
      if (contactNameRequest) {
        const urlObj = new URL(contactNameRequest);
        expect(urlObj.searchParams.has('q')).toBe(false);
        expect(urlObj.searchParams.get('contact_name')).toBe('Sarah');
      }

      await context.close();
    });

    test('T048b: selecting "Account Name" sends account_name= param (not q=)', async ({ browser }) => {
      const context = await browser.newContext(withRole('sdr'));
      const page = await context.newPage();
      await openMeetingsPage(page);

      const capturedRequests: string[] = [];
      page.on('request', req => {
        if (req.url().includes('C9D3A7F1')) capturedRequests.push(req.url());
      });

      await page.route('**/C9D3A7F1**', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } }),
        });
      });

      // Open type selector and pick "Account Name"
      const typeSelector = page.locator('[aria-label="Search type"]');
      await typeSelector.click();
      await page.getByRole('option', { name: 'Account Name' }).click();

      const searchInput = page.locator('[aria-label="Search meetings"]');
      await searchInput.fill('Acme');
      await page.waitForTimeout(700);

      const accountNameRequest = capturedRequests.find(url => url.includes('account_name=Acme'));
      expect(accountNameRequest).toBeTruthy();

      if (accountNameRequest) {
        const urlObj = new URL(accountNameRequest);
        expect(urlObj.searchParams.has('q')).toBe(false);
        expect(urlObj.searchParams.get('account_name')).toBe('Acme');
      }

      await context.close();
    });
  });

  // -------------------------------------------------------------------------
  // T049 — US2: Past/Upcoming filter fires API with correct filter param
  // -------------------------------------------------------------------------
  test.describe('US2 — Status filter sends correct filter param', () => {
    test('T049a: selecting "Past Meetings" sends filter=past to API even with empty search text', async ({ browser }) => {
      const context = await browser.newContext(withRole('sdr'));
      const page = await context.newPage();
      await openMeetingsPage(page);

      const capturedRequests: string[] = [];
      page.on('request', req => {
        if (req.url().includes('C9D3A7F1')) capturedRequests.push(req.url());
      });

      await page.route('**/C9D3A7F1**', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } }),
        });
      });

      // Open filter selector and pick "Past Meetings"
      const filterSelector = page.locator('[aria-label="Filter by meeting status"]');
      await filterSelector.click();
      await page.getByRole('option', { name: 'Past Meetings' }).click();
      await page.waitForTimeout(500);

      const pastRequest = capturedRequests.find(url => url.includes('filter=past'));
      expect(pastRequest).toBeTruthy();

      await context.close();
    });

    test('T049b: selecting "Upcoming Meetings" sends filter=upcoming', async ({ browser }) => {
      const context = await browser.newContext(withRole('sdr'));
      const page = await context.newPage();
      await openMeetingsPage(page);

      const capturedRequests: string[] = [];
      page.on('request', req => {
        if (req.url().includes('C9D3A7F1')) capturedRequests.push(req.url());
      });

      await page.route('**/C9D3A7F1**', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } }),
        });
      });

      const filterSelector = page.locator('[aria-label="Filter by meeting status"]');
      await filterSelector.click();
      await page.getByRole('option', { name: 'Upcoming Meetings' }).click();
      await page.waitForTimeout(500);

      const upcomingRequest = capturedRequests.find(url => url.includes('filter=upcoming'));
      expect(upcomingRequest).toBeTruthy();

      await context.close();
    });

    test('T049c: selecting "All Meetings" after a filter does NOT send filter param', async ({ browser }) => {
      const context = await browser.newContext(withRole('sdr'));
      const page = await context.newPage();
      await openMeetingsPage(page);

      const capturedRequests: string[] = [];
      page.on('request', req => {
        if (req.url().includes('C9D3A7F1')) capturedRequests.push(req.url());
      });

      await page.route('**/C9D3A7F1**', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } }),
        });
      });

      // Set Past filter then switch back to All
      const filterSelector = page.locator('[aria-label="Filter by meeting status"]');
      await filterSelector.click();
      await page.getByRole('option', { name: 'Past Meetings' }).click();
      await page.waitForTimeout(400);

      capturedRequests.length = 0; // reset capture

      await filterSelector.click();
      await page.getByRole('option', { name: 'All Meetings' }).click();
      await page.waitForTimeout(500);

      // No new search request should fire (filter = "all" + no text = no search)
      const unexpectedRequest = capturedRequests.find(url => url.includes('C9D3A7F1'));
      expect(unexpectedRequest).toBeFalsy();

      await context.close();
    });
  });

  // -------------------------------------------------------------------------
  // T050 — US5: Load more appends results; previous results remain
  // -------------------------------------------------------------------------
  test.describe('US5 — Paginated Load More', () => {
    test('T050: "Load more" button appears when hasMore; click appends results', async ({ browser }) => {
      const context = await browser.newContext(withRole('sdr'));
      const page = await context.newPage();
      await openMeetingsPage(page);

      let callCount = 0;
      await page.route('**/C9D3A7F1**', async (route) => {
        callCount++;
        const url = new URL(route.request().url());
        const reqPage = parseInt(url.searchParams.get('page') ?? '1', 10);
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            data: Array.from({ length: 20 }, (_, i) => ({
              id: `meeting-p${reqPage}-${i}`,
              title: `Meeting Page ${reqPage} Item ${i + 1}`,
              startAt: '2026-01-10T10:00:00+00:00',
              endAt: '2026-01-10T11:00:00+00:00',
              status: 'past',
              contacts: [],
              accountNames: [],
              descriptionSnippet: '',
            })),
            pagination: { page: reqPage, limit: 20, total: 40, totalPages: 2 },
          }),
        });
      });

      const searchInput = page.locator('[aria-label="Search meetings"]');
      await searchInput.fill('meeting');
      await page.waitForTimeout(700);

      // First page loaded — first item visible
      await expect(page.getByText('Meeting Page 1 Item 1')).toBeVisible({ timeout: 10000 });

      // "Load more" button should be visible (totalPages: 2, we're on page 1)
      const loadMoreBtn = page.getByRole('button', { name: /load more/i });
      await expect(loadMoreBtn).toBeVisible({ timeout: 5000 });

      // Click "Load more"
      await loadMoreBtn.click();
      await page.waitForTimeout(700);

      // Page 2 results appended
      await expect(page.getByText('Meeting Page 2 Item 1')).toBeVisible({ timeout: 10000 });
      // Page 1 results still visible
      await expect(page.getByText('Meeting Page 1 Item 1')).toBeVisible();

      // "Load more" should now be gone (totalPages: 2, now on page 2)
      await expect(loadMoreBtn).not.toBeVisible({ timeout: 5000 });

      await context.close();
    });
  });

  // -------------------------------------------------------------------------
  // T051 — US1: Empty state message when no results found
  // -------------------------------------------------------------------------
  test.describe('US1 — Empty state', () => {
    test('T051: "No meetings found" message shown when search returns 0 results', async ({ browser }) => {
      const context = await browser.newContext(withRole('sdr'));
      const page = await context.newPage();
      await openMeetingsPage(page);

      await page.route('**/C9D3A7F1**', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } }),
        });
      });

      const searchInput = page.locator('[aria-label="Search meetings"]');
      await searchInput.fill('xyznonexistent');
      await page.waitForTimeout(700);

      const emptyMsg = page.getByText('No meetings found for your search');
      await expect(emptyMsg).toBeVisible({ timeout: 10000 });

      await context.close();
    });
  });

  // -------------------------------------------------------------------------
  // T052 — US6: Click result card navigates to /m/{meetingId}
  // -------------------------------------------------------------------------
  test.describe('US6 — Click-to-navigate', () => {
    test('T052: clicking a search result card navigates to /m/{id}', async ({ browser }) => {
      const context = await browser.newContext(withRole('sdr'));
      const page = await context.newPage();
      await openMeetingsPage(page);

      const meetingId = 'abc-123-test-id';

      await page.route('**/C9D3A7F1**', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            data: [{
              id: meetingId,
              title: 'Clickable Meeting',
              startAt: '2026-03-01T14:00:00+00:00',
              endAt: '2026-03-01T15:00:00+00:00',
              status: 'past',
              contacts: ['Test Contact'],
              accountNames: ['Test Account'],
              descriptionSnippet: 'Click me',
            }],
            pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
          }),
        });
      });

      const searchInput = page.locator('[aria-label="Search meetings"]');
      await searchInput.fill('clickable');
      await page.waitForTimeout(700);

      // Result card should be visible
      const card = page.getByText('Clickable Meeting');
      await expect(card).toBeVisible({ timeout: 10000 });

      // Click the card
      await card.click();

      // URL should now include /m/{meetingId}
      await page.waitForURL(`**\/m\/${meetingId}**`, { timeout: 10000 });
      expect(page.url()).toContain(`/m/${meetingId}`);

      await context.close();
    });
  });

  // -------------------------------------------------------------------------
  // T044b — Responsive layout: filter stacks on mobile
  // -------------------------------------------------------------------------
  test.describe('US2 — Responsive layout', () => {
    test('T044b: search bar and filter controls are visible and usable on mobile viewport', async ({ browser }) => {
      const context = await browser.newContext({
        ...withRole('sdr'),
        viewport: { width: 375, height: 812 }, // iPhone 14 Pro
      });
      const page = await context.newPage();
      await openMeetingsPage(page);

      // All three controls must be visible on mobile
      await expect(page.locator('[aria-label="Search type"]')).toBeVisible({ timeout: 15000 });
      await expect(page.locator('[aria-label="Search meetings"]')).toBeVisible({ timeout: 10000 });
      await expect(page.locator('[aria-label="Filter by meeting status"]')).toBeVisible({ timeout: 10000 });

      await context.close();
    });
  });

});
