# Research: CRM Deal Creation Flow

**Branch**: `001-deal-creation-flow` | **Date**: 2026-06-10

## Decision 1 — Modal Size & Trigger

**Decision**: Full-screen modal (98vw × 98vh) triggered from the existing "New Deal" (+ icon) button in `DealList.tsx`.

**Rationale**: The two-step flow requires ample vertical space for the two-column contact panel and the activity list. 98% viewport ensures no content is clipped on typical laptop screens. Reusing the existing trigger button avoids a new entry point and preserves muscle memory for existing users.

**Alternatives considered**:
- Drawer/side panel — insufficient width for two-column contacts layout.
- New dedicated route — breaks the "stay on Deals list" expectation; adds navigation overhead.

## Decision 2 — Step Navigation Model

**Decision**: Linear two-step stepper (Step 1 → Step 2) with a "Back" button on Step 2. No skip allowed.

**Rationale**: Enforcing sequence ensures a deal always has an account before activities are fetched (activities query depends on the account's company ID). It also guides less experienced reps through the full context-building flow.

**Alternatives considered**:
- Tabs (non-linear) — would allow reps to skip account selection, breaking the activity fetch dependency.
- Single long scrolling form — too much content for one step; activity list alone can be 50+ rows.

## Decision 3 — Activity Fetch Scope

**Decision**: Fetch all available history for the account's contacts, no time-based cutoff, with pageSize=50 per request.

**Rationale**: The association bar's "backdate to first interaction" value proposition requires the full history. Arbitrary cutoffs (6 or 12 months) would silently exclude early-stage interactions that are often the most valuable for deal narrative. Pagination at 50 items balances completeness with load time.

**Alternatives considered**:
- Last 6/12 months — cheaper to fetch but defeats the backdate concept.
- Load all at once without pagination — risk of timeout for high-volume accounts.

## Decision 4 — Contact Panel Scope

**Decision**: Left panel shows only contacts linked to the selected account; global CRM search is not offered in this flow.

**Rationale**: Showing only account-scoped contacts keeps the stakeholder list focused and meaningful. A deal's contacts should be from the company the deal is with. Global search introduces irrelevant noise and complicates the UI.

**Alternatives considered**:
- Global CRM contacts — too broad; a deal for Acme Corp should not suggest contacts from other companies.
- Account contacts + global search fallback — adds complexity without clear user need; deferred to future iteration.

## Decision 5 — Activity Association Failure Handling

**Decision**: Activity association is non-fatal. If the associate API call fails after deal creation, the deal is still saved and the rep can retry via the standalone AssociateActivityModal on the deal detail view.

**Rationale**: Deal creation is the primary business action. Losing a deal record due to a secondary enrichment step failure would be worse than losing the activity links. The standalone modal provides a natural retry path.

**Alternatives considered**:
- Atomic transaction (rollback deal if associate fails) — not supported by the current API architecture; would require a combined endpoint.
- Fail the entire flow — unacceptable UX for a non-critical enrichment step.

## Decision 6 — Button Colour

**Decision**: Use `bg-[#444791]` (Tailwind arbitrary value) directly on all primary action buttons. Do not use `bg-primary` or `bg-teams-accent`.

**Rationale**: The `--primary` CSS variable in this project resolves to a near-black in light mode and near-white in dark mode (shadcn defaults). `teams-accent` is not registered in the Tailwind config and has no effect. Hardcoding `#444791` via Tailwind arbitrary value is the only reliable way to render the correct Teams deep-indigo brand colour.

**Alternatives considered**:
- Updating `--primary` in globals.css — high blast radius; affects all shadcn components project-wide.
- Adding `teams-accent` to tailwind.config.ts — viable future improvement; deferred to avoid unrelated config change in this PR.
