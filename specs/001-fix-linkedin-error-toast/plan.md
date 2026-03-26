# Implementation Plan: Fix LinkedIn Error Toast Notification

**Branch**: `001-fix-linkedin-error-toast` | **Date**: 2026-03-26 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-fix-linkedin-error-toast/spec.md`

## Summary

When the LinkedIn enrichment API in `CompanyInsightsTab.tsx` fails (non-2xx response or invalid JSON), the component currently returns `null` silently. Users see no feedback. The fix adds a `useEffect` that watches the `error` state returned by `useContactCardData` and shows a destructive toast notification with title "Wrong LinkedIn" and description "Could not load data for this LinkedIn URL. Please verify it is correct." when both `error` is truthy and `linkedinUrl` is present.

## Technical Context

**Language/Version**: TypeScript 5, React 18
**Primary Dependencies**: React hooks (`useEffect`), shadcn/ui toast system (`@/components/ui/use-toast`)
**Storage**: N/A
**Testing**: Set an invalid LinkedIn URL on a company — toast should appear within 2 seconds
**Target Platform**: Web browser
**Project Type**: React SPA
**Constraints**: Hook must be called before any conditional returns (React Rules of Hooks)
**Scale/Scope**: 1 `useEffect` + 2 import additions in `CompanyInsightsTab.tsx`

## Constitution Check

- No new dependencies (toast system already exists)
- No structural changes
- `useEffect` placed before early returns — Rules of Hooks compliant

## Project Structure

### Source Code

```text
src/components/company/
└── CompanyInsightsTab.tsx    # Target file — add useEffect + imports
```

## Phase Design

### Phase 1 — Add imports (P1)

Add `useEffect` to the React import and add `import { toast } from "@/components/ui/use-toast"`.

### Phase 2 — Add toast useEffect (P1)

After the `useContactCardData` call and before the `useMemo` hooks (i.e., before any early returns), add:

```tsx
useEffect(() => {
    if (error && linkedinUrl) {
        toast({
            title: "Wrong LinkedIn",
            description: "Could not load data for this LinkedIn URL. Please verify it is correct.",
            variant: "destructive",
        });
    }
}, [error, linkedinUrl]);
```

## Implementation Verification

**Placement**: `useEffect` is called at the top level of the component function body, before the `if (loading)` and `if (error)` early returns — fully compliant with React Rules of Hooks.

**Toast content**:
- Title: "Wrong LinkedIn"
- Description: "Could not load data for this LinkedIn URL. Please verify it is correct."
- Variant: "destructive" (red/error styling)
