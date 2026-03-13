# Implementation Plan: Fix UI Bugs — Chat Enter Key, Org Chart Icon, Contact Double Scroll

**Branch**: `001-fix-contact-page-bugs` | **Date**: 2026-03-13 | **Spec**: [spec-v2.md](spec-v2.md)

## Summary

Three independent UI bug fixes:
1. Add missing `onKeyDown` Enter handler to AskVivi.tsx input (matching AskViviSimple.tsx pattern)
2. Fix garbled UTF-8 ellipsis in PersonDetailsModal.tsx button text
3. Fix nested overflow-y-auto causing double scroll on contact page in ContactTabularView.tsx

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: shadcn/ui, Tailwind CSS 3
**Files modified**: 3 (AskVivi.tsx, PersonDetailsModal.tsx, ContactTabularView.tsx)
**All fixes are independent** — different files, can be implemented in parallel.

## Source Code (affected files)

```text
src/
├── components/
│   ├── askVivi/
│   │   └── AskVivi.tsx                          # Bug 1: Add onKeyDown Enter handler
│   ├── company/
│   │   └── orgChartComponents/
│   │       └── components/
│   │           └── PersonDetailsModal.tsx         # Bug 2: Fix garbled ellipsis text
│   └── contact/
│       └── ContactTabularView.tsx                # Bug 3: Fix nested overflow scroll
```
