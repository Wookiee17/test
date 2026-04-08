# Manual Test Report: Fix Duplicate Tabs on Entity Card Click

**Branch**: `001-fix-duplicate-tabs`
**Date**: 2026-04-03
**Tester**: _____________________
**App URL**: http://localhost:3000

---

## How to Read This Report

For each test step:
- Follow the numbered instructions exactly
- Record what you actually see in the **Actual Result** field
- Mark **Pass** or **Fail** in the Result column
- Add any notes if something looks unexpected

---

## Phase 3 — US1: Contact Tabs on Meeting Page

### T008 — Open contact tab from meeting page

**Steps:**
1. Open the app at http://localhost:3000
2. Click **Meetings** in the left sidebar
3. Click on any meeting from the list (e.g. "Evening Stand Up")
4. The tab bar at the top should show 1 tab: the meeting name (e.g. "Evening Stand Up")
5. Scroll down in the meeting detail to find the **Attendees** or **Contacts** section
6. Click on any contact/attendee card (e.g. "Gagandeep Singh")
7. Count the tabs in the tab bar

**Expected**: Tab bar shows exactly 2 tabs — the meeting tab + 1 contact tab. No duplicates.

| Field | Value |
|-------|-------|
| Actual tabs visible | ___________________________ |
| Result | ☐ Pass &nbsp;&nbsp; ☐ Fail |
| Notes | ___________________________ |

---

### T009 — Click same contact card again (no duplicate)

**Steps:**
1. Continue from T008 (you should have 2 tabs: meeting + contact)
2. Go back to viewing the meeting tab — click the meeting tab in the tab bar
3. Scroll to the **Attendees / Contacts** section again
4. Click the **same contact card** you clicked in T008
5. Count the tabs in the tab bar

**Expected**: Still exactly 2 tabs. The existing contact tab becomes active — no new tab is added.

| Field | Value |
|-------|-------|
| Actual tabs visible | ___________________________ |
| Active tab after click | ___________________________ |
| Result | ☐ Pass &nbsp;&nbsp; ☐ Fail |
| Notes | ___________________________ |

---

### T010 — Click a different contact card (new tab opens)

**Steps:**
1. Continue from T009 (2 tabs open)
2. Click the meeting tab to go back to meeting view
3. Click a **different contact card** (different person than T008)
4. Count the tabs in the tab bar

**Expected**: 3 tabs total — meeting + contact A + contact B. Each contact has its own tab.

| Field | Value |
|-------|-------|
| Actual tabs visible | ___________________________ |
| Result | ☐ Pass &nbsp;&nbsp; ☐ Fail |
| Notes | ___________________________ |

---

## Phase 4 — US2: Meeting Cards on Meeting Page

### T011 — Open related meeting tab from meeting page

**Steps:**
1. Close all tabs (click X on each) or refresh the page and open a fresh meeting
2. You should have 1 tab: the meeting tab
3. Scroll down in the meeting detail to find the **Related Meetings**, **Events**, or **Past Meetings** section
4. Click on any related meeting card
5. Count the tabs in the tab bar

**Expected**: 2 tabs — the original meeting + 1 new meeting tab. No duplicates.

| Field | Value |
|-------|-------|
| Actual tabs visible | ___________________________ |
| Result | ☐ Pass &nbsp;&nbsp; ☐ Fail |
| Notes | ___________________________ |

---

### T012 — Click same related meeting card again (no duplicate)

**Steps:**
1. Continue from T011 (2 meeting tabs open)
2. Click back to the first meeting tab
3. Find the same related meeting card and click it again
4. Count the tabs

**Expected**: Still 2 tabs. The existing meeting tab activates — no new tab added.

| Field | Value |
|-------|-------|
| Actual tabs visible | ___________________________ |
| Result | ☐ Pass &nbsp;&nbsp; ☐ Fail |
| Notes | ___________________________ |

---

## Phase 5 — US3: Regression on Other Pages

### T013 — Deal page: contact card

**Steps:**
1. Click **Deals** in the left sidebar
2. Click any deal from the list
3. A deal tab opens in the tab bar
4. Scroll to find the **Key Personnel** or **Contacts** section inside the deal
5. Click a contact name/card
6. Click the **same contact card** again
7. Count the tabs

**Expected**: Only 1 contact tab (no duplicate). Tab bar: deal + contact = 2 tabs.

| Field | Value |
|-------|-------|
| Actual tabs visible | ___________________________ |
| Result | ☐ Pass &nbsp;&nbsp; ☐ Fail |
| Notes | ___________________________ |

---

### T014 — Deal page: company card

**Steps:**
1. Stay on the Deal page from T013 (or open a new deal)
2. Close any open contact tabs first
3. Find the **Company** section in the deal view
4. Click the company name/card
5. Click the **same company card** again
6. Count the tabs

**Expected**: Only 1 company tab. Tab bar: deal + company = 2 tabs.

| Field | Value |
|-------|-------|
| Actual tabs visible | ___________________________ |
| Result | ☐ Pass &nbsp;&nbsp; ☐ Fail |
| Notes | ___________________________ |

---

### T015 — Company page: person card

**Steps:**
1. Click **Companies** in the left sidebar
2. Click any company from the list
3. A company tab opens
4. Scroll to find the **Key Personnel** or **People You Know** section
5. Click a person's card
6. Click the **same person card** again
7. Count the tabs

**Expected**: Only 1 contact tab. Tab bar: company + contact = 2 tabs.

| Field | Value |
|-------|-------|
| Actual tabs visible | ___________________________ |
| Result | ☐ Pass &nbsp;&nbsp; ☐ Fail |
| Notes | ___________________________ |

---

### T016 — Contact page: related cards

**Steps:**
1. Click **Contacts** in the left sidebar
2. Click any contact from the list
3. A contact tab opens
4. Look for any related company or contact cards within the contact detail
5. If any exist, click one twice
6. Count the tabs

**Expected**: No duplicate tabs.

| Field | Value |
|-------|-------|
| Related cards found? | ☐ Yes &nbsp;&nbsp; ☐ No (skip if none) |
| Actual tabs visible | ___________________________ |
| Result | ☐ Pass &nbsp;&nbsp; ☐ Skip (no cards) |
| Notes | ___________________________ |

---

## Phase 6 — Tab Behavior Regression

### T017 — Close contact tab, meeting tab activates

**Steps:**
1. Open a meeting → click a contact → you have 2 tabs (meeting + contact)
2. Click the **X** on the contact tab to close it
3. Observe which tab becomes active
4. Observe the URL in the browser address bar

**Expected**: Meeting tab becomes active. URL changes to `/m/{meetingId}` (no `/c/...` at the end).

| Field | Value |
|-------|-------|
| Active tab after close | ___________________________ |
| URL after close | ___________________________ |
| Result | ☐ Pass &nbsp;&nbsp; ☐ Fail |
| Notes | ___________________________ |

---

### T018 — Close last tab shows empty state

**Steps:**
1. Continue from T017 (only the meeting tab remains)
2. Click the **X** on the meeting tab
3. Observe what the tab area shows

**Expected**: Tab bar disappears or shows "No tabs open" / "Select an item from the list" empty state. No crash.

| Field | Value |
|-------|-------|
| What is shown after closing | ___________________________ |
| Result | ☐ Pass &nbsp;&nbsp; ☐ Fail |
| Notes | ___________________________ |

---

### T019 — Switch to meeting tab updates URL

**Steps:**
1. Open a meeting → click a contact → you have 2 tabs
2. The contact tab is currently active
3. Click the **meeting tab** in the tab bar
4. Check the URL in the browser

**Expected**: Meeting detail content loads. URL is `/m/{meetingId}` (no contact suffix).

| Field | Value |
|-------|-------|
| Content shown | ___________________________ |
| URL | ___________________________ |
| Result | ☐ Pass &nbsp;&nbsp; ☐ Fail |
| Notes | ___________________________ |

---

### T020 — Switch to contact tab updates URL

**Steps:**
1. Continue from T019 (meeting tab is active, contact tab also open)
2. Click the **contact tab** in the tab bar
3. Check the URL in the browser

**Expected**: Contact detail content loads. URL is `/m/{meetingId}/c/{contactId}`.

| Field | Value |
|-------|-------|
| Content shown | ___________________________ |
| URL | ___________________________ |
| Result | ☐ Pass &nbsp;&nbsp; ☐ Fail |
| Notes | ___________________________ |

---

### T021 — Rapid clicks produce only 1 tab

**Steps:**
1. Open a fresh meeting (1 tab only)
2. Find a contact card in the attendees section
3. Click the **same contact card 5 times quickly** (as fast as you can)
4. Wait 2 seconds for React to settle
5. Count the tabs

**Expected**: Exactly 2 tabs — the meeting tab + exactly 1 contact tab. No matter how fast you click.

| Field | Value |
|-------|-------|
| Tabs after 5 rapid clicks | ___________________________ |
| Result | ☐ Pass &nbsp;&nbsp; ☐ Fail |
| Notes | ___________________________ |

---

## Summary Scorecard

| ID | Test | Result |
|----|------|--------|
| T008 | Meeting → contact card opens 1 tab | ☐ Pass ☐ Fail |
| T009 | Same contact card again → no duplicate | ☐ Pass ☐ Fail |
| T010 | Different contact card → separate tab | ☐ Pass ☐ Fail |
| T011 | Meeting → related meeting opens 1 tab | ☐ Pass ☐ Fail |
| T012 | Same meeting card again → no duplicate | ☐ Pass ☐ Fail |
| T013 | Deal → contact card twice → no duplicate | ☐ Pass ☐ Fail |
| T014 | Deal → company card twice → no duplicate | ☐ Pass ☐ Fail |
| T015 | Company → person card twice → no duplicate | ☐ Pass ☐ Fail |
| T016 | Contact → related cards twice → no duplicate | ☐ Pass ☐ Skip |
| T017 | Close contact tab → meeting activates + URL correct | ☐ Pass ☐ Fail |
| T018 | Close last tab → empty state shown | ☐ Pass ☐ Fail |
| T019 | Switch to meeting tab → URL updates | ☐ Pass ☐ Fail |
| T020 | Switch to contact tab → URL updates | ☐ Pass ☐ Fail |
| T021 | 5 rapid clicks → still only 1 tab | ☐ Pass ☐ Fail |

**Total Pass**: _____ / 14
**Total Fail**: _____
**Total Skip**: _____

---

## Overall Sign-off

| Story | Status |
|-------|--------|
| US1 — No duplicate contact tabs on Meeting page | ☐ Pass ☐ Fail |
| US2 — No duplicate meeting tabs on Meeting page | ☐ Pass ☐ Fail |
| US3 — No regressions on Deal / Company / Contact pages | ☐ Pass ☐ Fail |
| Tab behavior (close, switch, rapid click) | ☐ Pass ☐ Fail |

**Tester sign-off**: _____________________ **Date**: _____________

**Blocker issues found** (describe any Fail results):
```
T___ :
T___ :
```
