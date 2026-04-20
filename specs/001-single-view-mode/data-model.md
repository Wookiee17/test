# Data Model: Single View Mode (SAL-65)

**Branch**: `001-single-view-mode` | **Date**: 2026-04-20

---

## State

### `isSingleView: boolean`

| Attribute | Value |
|-----------|-------|
| **Type** | `boolean` |
| **Source** | URL query parameter `?singleView=true` (read once on Dashboard mount) |
| **Storage** | React `useState` in `Dashboard.tsx` — in-memory only |
| **Persistence** | Survives client-side navigation (Dashboard does not remount); does NOT survive page reload (Mac app re-provides the param) |
| **Default** | `false` (normal browser mode) |
| **Activation rule** | Only `true` when `searchParams.get('singleView') === 'true'` (exact string, case-sensitive) |

---

## State Transitions

```
App loads with ?singleView=true
        │
        ▼
Dashboard mounts → isSingleView = true
        │
        ├── Client-side navigate → isSingleView stays true (Dashboard stays mounted)
        │
        └── Page reload → isSingleView re-evaluated from URL param
                          (Mac app always includes ?singleView=true → stays true)

App loads without ?singleView=true
        │
        ▼
Dashboard mounts → isSingleView = false (normal mode, no change to behaviour)
```

---

## Layout Impact

| UI Element | Normal Mode (`isSingleView = false`) | Single View Mode (`isSingleView = true`) |
|------------|--------------------------------------|------------------------------------------|
| `<AppHeader />` | Rendered (full-width top bar) | **Not rendered** (removed from DOM) |
| `<Sidebar />` | Rendered (80px fixed left column) | **Not rendered** (removed from DOM) |
| Content `<div>` | `flex-1 min-w-0 overflow-hidden` (fills remaining space) | Same class — now fills full viewport width |

---

## No External Entities

This feature introduces no new data entities, API calls, database records, or external service dependencies. It is a pure client-side UI conditional rendering feature.
