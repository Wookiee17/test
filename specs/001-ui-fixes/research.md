# Research: UI Fixes – Release Notes Version, Team Pills Layout, LinkedIn Window

**Date**: 2026-04-07
**Branch**: `001-ui-fixes`

---

## Fix 1: Release Notes Version Badge

### Finding
**File**: `src/components/releaseNotes/WhatsNewCard.tsx`

The version badge is rendered conditionally:
```jsx
{note.version && (
  <span className="shrink-0 text-xs text-muted-foreground">
    {note.version}
  </span>
)}
```
It sits in the card header row next to the release title. The `note.version` value comes from the release notes data model (e.g. `"v1.3.12-production"`).

### Decision
**Remove the conditional render block** (`{note.version && <span>...`).
The version data remains in the model — only the display is suppressed.

**Rationale**: Simplest possible change. No CSS needed. Title on the left is unaffected.

**Alternatives considered**:
- CSS `hidden` class: works but leaves dead markup
- Backend: out of scope, no API changes allowed

---

## Fix 2: Team Pills Layout

### Finding

All three list components use a `flex items-center gap-2` row that places name + pill side by side:

**ContactListSimple.tsx** (~line 1260):
```jsx
<div className="flex items-center gap-2 flex-1 min-w-0">
  <h3 className="text-sm font-medium truncate">Name</h3>
  {isTeamManager && contact.ownerName && contact.ownerUserId !== currentUserId && (
    <Badge className="text-xs px-1.5 py-0 bg-blue-100 text-blue-700 border border-blue-200 font-normal flex-shrink-0">
      {contact.ownerName}
    </Badge>
  )}
  {/* LinkedIn button also here */}
</div>
```

**DealList.tsx** (~line 450):
```jsx
<h3 className="text-sm font-medium truncate">{deal.name}</h3>
{isTeamManager && deal.ownerName && deal.ownerUserId !== currentUserId && (
  <Badge ...>{deal.ownerName}</Badge>
)}
```

**CompanyListSimple.tsx** (~line 1505):
```jsx
<div className="flex items-center gap-2 min-w-0">
  <h3 className="text-sm font-medium truncate">{company.name}</h3>
  {isTeamManager && company.ownerName && company.ownerUserId !== currentUserId && (
    <Badge ...>{company.ownerName}</Badge>
  )}
</div>
```

Each list item also has a subtitle row (role/title for contacts, stage/value for deals, domain for companies) rendered separately below.

### Decision
**Move the Badge outside the name row, appending it after the subtitle row** using `flex-col` wrapping.

Layout order: `Name → Subtitle → Pills`

**Rationale**: Matches clarified spec requirement. Uses only Tailwind flex utilities — no new components, no new dependencies. Pills only render when `isTeamManager && ownerName` — no empty space for items without pills.

**Alternatives considered**:
- CSS grid: more complex, no benefit for this use case
- Separate pill row component: overkill for a one-line change

---

## Fix 3: LinkedIn New Window

### Finding

LinkedIn is opened in multiple places across the codebase. **In-scope (list views only)**:

- `ContactListSimple.tsx` — inline button with `window.open(url, '_blank', 'noopener,noreferrer')`

**Out of scope** (detail panels, per FR-010):
- `ContactBasicInfoCard.tsx` — detail panel
- `ContactDMsCard.tsx` — detail panel
- `LinkedInPostsCard.tsx` — uses `<a target="_blank">` for post links (not profile icon)
- `AppHeader.tsx` — profile modal

### Decision
**Replace `'_blank'` target with a named window + explicit dimensions** in `ContactListSimple.tsx`:

```typescript
const newWindow = window.open(
  linkedinUrl,
  'linkedin_window',
  'noopener,noreferrer,width=1024,height=768'
);
if (!newWindow) {
  toast({ title: "Popup blocked", description: "Please allow popups for this site to open LinkedIn profiles." });
}
```

Using a named window target (`'linkedin_window'`) causes browsers to reuse the same window for repeated clicks, which is better UX than spawning multiple windows.

**Rationale**: Named window + size features is the standard cross-browser approach to request a new window. The `window.open` return value is `null` when blocked by popup blocker — this is the standard detection mechanism.

**Popup blocked notification**: Use the existing shadcn/ui toast system already in use throughout the app.

**Alternatives considered**:
- `window.open(url, '_blank')` with no features string: browser decides tab vs window (not acceptable per B answer in clarification)
- Custom popup-blocked modal: overkill; toast is sufficient
- `noopener` only on the features string: `noreferrer` also needed for security (prevents referrer leakage)
