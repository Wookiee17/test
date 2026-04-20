# Quickstart: Single View Mode (SAL-65)

**Branch**: `001-single-view-mode` | **Date**: 2026-04-20

---

## What This Feature Does

Adds `?singleView=true` URL param support so the Mac app can embed any web page in a WebView and get a clean, chrome-free content area (no left sidebar, no top header).

---

## Implementation (1 file, ~5 lines)

**File**: `src/pages/Dashboard.tsx`

### Step 1 — Read the param

`useSearchParams` is already imported. Add one state variable at the top of the Dashboard component, alongside the existing `useSearchParams` call:

```typescript
const [searchParams] = useSearchParams();
const isSingleView = searchParams.get('singleView') === 'true';
```

> If `useSearchParams` destructuring already has a setter (e.g., `const [searchParams, setSearchParams]`), just add the const after that line.

### Step 2 — Conditionally render AppHeader

Find the `<AppHeader ... />` JSX in Dashboard.tsx and wrap it:

```tsx
{!isSingleView && <AppHeader ... />}
```

### Step 3 — Conditionally render Sidebar

Find the `<Sidebar ... />` JSX and wrap it:

```tsx
{!isSingleView && <Sidebar ... />}
```

That's the entire implementation.

---

## Testing

### Manual test (browser)

1. Open the app normally → sidebar and header visible ✅
2. Append `?singleView=true` to any URL → sidebar and header gone, content fills full viewport ✅
3. Navigate to another page (click any internal link) → still no sidebar/header ✅
4. Remove `?singleView=true` from URL and reload → sidebar and header return ✅
5. Test `?singleView=false`, `?singleView=1`, `?singleView=yes` → normal mode (chrome visible) ✅

### Key routes to verify

| Route | Expected in singleView=true |
|-------|-----------------------------|
| `/c/:contactId` | Content only, no chrome |
| `/a/:companyId` | Content only, no chrome |
| `/d/:dealId` | Content only, no chrome |
| `/m/:meetingId` | Content only, no chrome |
| `/vivi` | Content only, no chrome |

---

## No New Dependencies

No packages to install. No new files to create. No API changes.
