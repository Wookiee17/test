# Quickstart: ICP Three-Pane UI

**Feature**: 001-icp-three-pane  
**Date**: 2026-04-03  
**Purpose**: Manual integration test scenarios for verifying the ICP section end-to-end

---

## Prerequisites

1. v2.backend.fresh deployed (dev or staging) with ICP tables migrated and test data seeded
2. `VITE_API_BASE_URL` pointing to the deployed v2 backend
3. A user account with at least one ICP definition and 2+ segments including persona map and deals data
4. Local dev server running: `npm run dev`

---

## Scenario 1 — Navigate to ICP Section

**Setup**: Log in as a valid user. Start on the Dashboard (`/dashboard`).

**Steps**:
1. Look at the left sidebar — verify "ICPs" appears with a target icon
2. Click "ICPs" in the sidebar
3. Observe the URL changes to `/icp`
4. Verify the second pane loads with a list of ICP segment cards (or empty state if no data)
5. Verify the third pane shows a placeholder: "Select an ICP segment to view details"

**Expected**:
- Sidebar item "ICPs" renders with correct icon and active highlight state on `/icp`
- Second pane shows skeleton loaders while data fetches, then segment cards
- Third pane is blank with placeholder text

---

## Scenario 2 — Browse Segment Cards

**Setup**: At least 3 ICP segments exist in the backend.

**Steps**:
1. Navigate to `/icp`
2. Inspect each card in the second pane

**Expected per card**:
- Segment name displayed (e.g., "I-ICP-1")
- Tier badge: green for Tier 1, amber for Tier 2, grey for Tier 3
- Fit score badge shows win rate % (e.g., "73%")
- Deal count (e.g., "42 deals")
- Avg ACV formatted as "$85k"
- Avg velocity as "47 days"
- Win rate as "73%"

**Edge case**: Segment with 0 deals → deal count shows "0", ACV/velocity/win rate show "—"

---

## Scenario 3 — Select Segment and View Detail

**Setup**: At least one segment with complete data (criteria, persona map, deals, accounts).

**Steps**:
1. Navigate to `/icp`
2. Click a segment card
3. Inspect the third pane

**Expected**:
- Selected card is visually highlighted in the list
- Third pane shows segment name + tier badge in header
- Metrics bar: deal count, avg ACV, avg velocity, win rate
- Four collapsible panels: Firmographic Criteria, Technographic Criteria, Pain & Behaviour, Economic Criteria
- Scoring weights bar: proportional horizontal segments for 4 layers
- Persona Map table (role, stance badge, inferred titles, frequency bar, confidence %)
- Accounts list with company names
- Deals section with three groups: Closed Won, Active, Closed Lost

---

## Scenario 4 — Criteria Panels Expand/Collapse

**Setup**: Segment detail loaded with criteria data in all 4 layers.

**Steps**:
1. Open segment detail
2. Click "Firmographic Criteria" panel header
3. Verify it expands to show key-value pairs (e.g., industry, company size)
4. Click again to collapse
5. Repeat for Technographic, Pain & Behaviour, Economic

**Expected**: Each panel toggles independently; content shows key-value pairs from the segment's criteria JSON.

**Edge case**: Criteria JSON is null/empty → panel shows "No criteria defined"

---

## Scenario 5 — Scoring Weights Bar

**Setup**: Segment with scoringWeights set to `{ firmographic: 0.35, technographic: 0.20, painBehavior: 0.30, economic: 0.15 }`.

**Steps**:
1. Open segment detail
2. Find the Scoring Weights section

**Expected**:
- Horizontal segmented bar with 4 colour-coded sections
- Proportional widths: firmographic 35%, technographic 20%, painBehavior 30%, economic 15%
- Labels and percentages displayed

---

## Scenario 6 — Persona Map Table

**Setup**: Segment with 3+ persona map entries including Champion and Blocker stances.

**Steps**:
1. Open segment detail
2. Scroll to Persona Map section

**Expected**:
- Table with columns: Role, Stance, Inferred Titles, Frequency, Confidence
- Champion stance badge: green
- Blocker stance badge: red
- Frequency shown as % with visual bar
- Inferred titles: comma-separated list (e.g., "VP Sales, Head of Revenue")
- Empty inferred titles: shows "—"

---

## Scenario 7 — Deals Grouped by Outcome

**Setup**: Segment with deals across all three statuses.

**Steps**:
1. Open segment detail
2. Scroll to Deals section
3. Verify three groups: Closed Won, Active, Closed Lost
4. Click a group header to collapse it
5. Click again to expand

**Expected**:
- Each group is collapsible with a count badge
- Each deal shows: deal identifier, fit score %, predicted closure date
- Empty group: shows "No deals" or is hidden

---

## Scenario 8 — Empty State

**Setup**: Organisation has no ICP definitions.

**Steps**:
1. Navigate to `/icp`

**Expected**:
- Second pane shows: "No ICP segments configured yet."
- Third pane shows placeholder
- No skeleton loaders after data finishes loading

---

## Scenario 9 — Error State and Retry

**Setup**: Temporarily set `VITE_API_BASE_URL` to an invalid URL (or use devtools to block the request).

**Steps**:
1. Navigate to `/icp`
2. Observe error state

**Expected**:
- Second pane shows error message + "Retry" button
- Clicking "Retry" re-fetches the segment list

---

## Scenario 10 — Deep Link / Navigation Persistence

**Steps**:
1. Navigate to `/icp`
2. Select a segment (observe URL updates to `/icp/{segmentId}` or state preserved)
3. Navigate to `/c` (Contacts)
4. Navigate back to `/icp`

**Expected**:
- Selected segment is preserved (last selected segment still highlighted and detail still loaded)
- If not preserved: detail pane shows placeholder, list is still populated

---

## Scenario 11 — tierOverride Display

**Setup**: A segment has `tierOverride: 2` but `tier: 1`.

**Steps**:
1. View the segment card

**Expected**:
- Tier badge shows Tier 2 (amber), not Tier 1 (green)
- Detail pane header also shows Tier 2 badge

---

## Scenario 12 — Loading Skeletons

**Steps**:
1. Throttle network to "Slow 3G" in DevTools
2. Navigate to `/icp`

**Expected**:
- Second pane shows 4–6 skeleton card placeholders (animated grey blocks)
- No white flash or blank screen
- After data loads, skeletons are replaced by real cards
