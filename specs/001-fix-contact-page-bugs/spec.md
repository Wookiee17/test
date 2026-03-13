# Feature Specification: Fix Contact Page Bugs — Profile Pic Cache & Tab Animation

**Feature Branch**: `001-fix-contact-page-bugs`
**Created**: 2026-03-13
**Status**: Draft
**Input**: User description: "1) Profile picture is being cached and showing old data. 2) In contact page, there is an effect while clicking on tab — remove that."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Profile Picture Shows Stale/Cached Image (Priority: P1)

When a contact's profile picture is updated (e.g., they change their LinkedIn photo), the contact page continues to display the old/stale image. The system uses a cache-busting mechanism, but it only regenerates the cache key when the profile picture URL string itself changes. If the URL remains the same (same image host, same path) but the image at that URL has been updated, the browser serves the cached version and the user never sees the new photo.

The system should ensure that profile pictures always reflect the most current version, either by properly busting the browser cache on each contact load or by using a time-based refresh strategy.

**Why this priority**: Users see incorrect/outdated profile photos, which undermines trust in the data accuracy of the platform and may cause confusion during sales calls.

**Independent Test**: Update a contact's profile picture via the enrichment service, then navigate to that contact's page and verify the new image displays immediately without requiring a hard browser refresh.

**Acceptance Scenarios**:

1. **Given** a contact whose profile picture has been updated at the source, **When** the user navigates to that contact's page, **Then** the system displays the current profile picture (not a stale cached version).
2. **Given** a contact with a profile picture URL that has not changed but the image content at that URL has been updated, **When** the user views the contact page, **Then** the updated image is displayed.
3. **Given** a contact with no profile picture, **When** the user views the contact page, **Then** a default placeholder avatar is shown (no broken image).

---

### User Story 2 - Remove Tab Switching Animation Effects (Priority: P1)

When a user clicks on a tab in the contact page, there are multiple visual effects: a color/background transition (300ms), a text scale-up animation (200ms), a pulsing glow effect on the active tab, and a ripple expand animation on click. These effects should be removed so that tab switching is instant — no transitions, no animations, no glow, no ripple.

**Why this priority**: The animations add visual noise and perceived latency to tab switching. Users want instant, snappy tab navigation.

**Independent Test**: Click through all tabs on a contact page and verify that each tab switch is instant with no visible transition, glow, ripple, or scale effects.

**Acceptance Scenarios**:

1. **Given** a contact page with multiple tabs, **When** the user clicks on a different tab, **Then** the tab content and active tab styling change instantly with no visible transition or animation.
2. **Given** the active tab, **When** it is selected, **Then** there is no pulsing glow effect overlaying the tab.
3. **Given** any tab, **When** the user clicks on it, **Then** there is no ripple expand animation.
4. **Given** the active tab text, **When** the tab becomes active, **Then** the text does not scale up — it remains the same size as inactive tab text (except for font weight which can change instantly).

---

### Edge Cases

- What happens if a profile picture URL returns a 404 or fails to load? The system should show the default placeholder avatar (existing behavior preserved).
- What happens if the contact page has only one tab? No animation removal needed since there's nothing to switch to, but the glow/ripple effects should still be removed from the single active tab.
- What happens with tab content transitions (fade-in/fade-out of card content)? Only the tab button animations are in scope; tab content rendering behavior should remain unchanged.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST display the current version of a contact's profile picture each time the contact page loads, bypassing any stale browser cache.
- **FR-002**: The system MUST show a default placeholder avatar when a contact has no profile picture or the image fails to load.
- **FR-003**: Tab switching on the contact page MUST be instant with no visible transition, animation, glow, or ripple effects on the tab buttons.
- **FR-004**: The active tab MUST NOT display a pulsing glow overlay effect.
- **FR-005**: Tab clicks MUST NOT trigger a ripple expand animation.
- **FR-006**: The active tab text MUST NOT scale up — text size must remain consistent between active and inactive states (font weight change is acceptable).
- **FR-007**: Existing tab functionality (content loading, disabled states during loading) MUST remain unchanged.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of contact page loads display the current profile picture without requiring a manual browser refresh.
- **SC-002**: Tab switching completes in under 50ms with zero visible animation or transition effects.
- **SC-003**: No regression in tab content loading behavior or disabled-state handling during loading.

## Assumptions

- Profile picture staleness is caused by browser-level image caching, not by stale data in the application's data store.
- The tab animation removal applies only to the contact page tab bar, not to tabs in other parts of the application.
- Removing animations does not require removing the custom keyframe definitions from the global configuration — only their usage on the contact page tabs.
- The profile picture fix applies to the contact detail card view; the app header profile picture is a separate concern and out of scope.
