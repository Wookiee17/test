# Implementation Plan: Miscellaneous UI Fixes (Batch 2)

**Branch**: `001-misc-ui-fixes` | **Date**: 2026-03-09 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-misc-ui-fixes/spec.md`

## Summary

9 UI fixes across 7 pages: color corrections (#444791), icon removals, a functional bug fix (Meetings collapse button), and dark mode sidebar highlight. All changes are frontend-only with no API or data model changes.

## Technical Context

**Language/Version**: TypeScript 5, React 18
**Primary Dependencies**: Tailwind CSS 3, shadcn/ui, lucide-react
**Storage**: N/A (no data changes)
**Testing**: Manual visual verification
**Target Platform**: Web (all modern browsers)
**Project Type**: Web application (SPA)
**Performance Goals**: N/A (cosmetic fixes)
**Constraints**: Must not regress existing functionality
**Scale/Scope**: 12 files modified across 7 pages

## Constitution Check

*No active constitution — template only. No gates to check.*

## Project Structure

### Documentation (this feature)

```text
specs/001-misc-ui-fixes/
├── plan.md              # This file
├── research.md          # Phase 0 output - complete
├── spec.md              # Feature specification
├── quickstart.md        # Quick reference
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code Changes

```text
src/
├── components/
│   ├── prompts/
│   │   └── PromptCategorySidebar.tsx     # Fix 1: Remove FileText icon
│   ├── emailTemplates/
│   │   └── EmailTemplateForm.tsx          # Fix 2: Citation link color
│   ├── knowledge/
│   │   └── KnowledgeList.tsx              # Fix 3: Remove icons
│   ├── dms/
│   │   └── DMView.tsx                     # Fix 4: Icon color
│   ├── playbooks/
│   │   └── PlaybookDetailView.tsx         # Fix 5+6: Empty icon + stage badge
│   ├── groups/
│   │   ├── GroupList.tsx                   # Fix 7a: Remove icons
│   │   └── GroupDetailView.tsx            # Fix 7b+7c: Add/Save button color
│   ├── battleCardTemplate/
│   │   └── BattleCardTemplateList.tsx     # Fix 7d: Remove filter icon
│   ├── meetings/
│   │   └── MeetingTabWrapper.tsx          # Fix 8: Thread toggle props
│   ├── tabs/
│   │   ├── TabManager.tsx                 # Fix 8: Thread toggle props
│   │   └── TabContent.tsx                 # Fix 8: Connect toggle handler
│   └── Sidebar.tsx                        # Fix 9: (reference only)
├── pages/
│   └── Dashboard.tsx                      # Fix 8: Pass toggle to MeetingTabWrapper
└── index.css                              # Fix 9: Update --teams-selected light mode
```

**Structure Decision**: Existing SPA structure. No new files needed — all changes modify existing components.

## Implementation Phases

### Phase 1: Color Fixes (FR-002, FR-004, FR-005, FR-006, FR-008, FR-009)

**Files**: EmailTemplateForm.tsx, DMView.tsx, PlaybookDetailView.tsx, GroupDetailView.tsx

| File | Change |
|------|--------|
| `EmailTemplateForm.tsx` | Change citation link class from `text-primary` to `text-[#444791]` |
| `DMView.tsx` | Change `#5558b6` to `#444791` in icon color and update rgba background to `rgba(68, 71, 145, 0.15)` |
| `PlaybookDetailView.tsx` | Change empty state icon `text-primary/70` to `text-[#444791]` |
| `PlaybookDetailView.tsx` | Change stage dot `bg-primary` to `bg-[#444791]` |
| `GroupDetailView.tsx` | Change Add button `bg-primary` to `bg-[#444791]` |
| `GroupDetailView.tsx` | Change Save button `bg-primary` to `bg-[#444791]` |

### Phase 2: Icon Removals (FR-001, FR-003, FR-007)

**Files**: PromptCategorySidebar.tsx, KnowledgeList.tsx, GroupList.tsx, BattleCardTemplateList.tsx

| File | Change |
|------|--------|
| `PromptCategorySidebar.tsx` | Remove `<div>` with FileText icon (lines 71-73) |
| `KnowledgeList.tsx` | Remove MoreHorizontal + Filter button elements (lines 78-84), remove unused imports |
| `GroupList.tsx` | Remove MoreHorizontal + Filter button elements (lines 62-67), remove unused imports |
| `BattleCardTemplateList.tsx` | Remove Filter button element (lines 64-66), remove unused import |

### Phase 3: Meetings Collapse Button Fix (FR-010)

**Files**: Dashboard.tsx, MeetingTabWrapper.tsx, TabManager.tsx, TabContent.tsx

Thread `onToggleMeetingList` and `isMeetingListCollapsed` props through component chain:
1. **Dashboard.tsx**: Pass `onToggleMeetingList={() => setIsMeetingListCollapsed(prev => !prev)}` and `isMeetingListCollapsed` to MeetingTabWrapper
2. **MeetingTabWrapper.tsx**: Add new props to interface, forward to TabManager
3. **TabManager.tsx**: Add new props to interface, forward to TabContent
4. **TabContent.tsx**: Replace empty function `() => { }` with received prop, pass `isMeetingListCollapsed`

### Phase 4: Sidebar Dark Mode Highlight (FR-011)

**File**: index.css

Change light mode `--teams-selected` from `#E1DFDD` to `#444791` to match dark mode. This ensures sidebar items have consistent purple highlight in both modes.

## Complexity Tracking

No complexity violations. All changes are direct UI modifications with no architectural concerns.
