# Research: Miscellaneous UI Fixes (Batch 2)

**Feature**: 001-misc-ui-fixes
**Date**: 2026-03-09

## Summary

All 9 UI fixes have been researched. Each affected file has been identified with exact line numbers and current code. No NEEDS CLARIFICATION items remain.

## Decisions

### D1: Color Value for All Color Fixes

- **Decision**: Use `#444791` as the brand accent color for all color-related fixes
- **Rationale**: User-specified requirement. In dark mode, `--teams-selected` is already `#444791`.
- **Alternatives considered**: `#5558b6` (previously used in DM icon), `#6264A7` (teams-icon-DEFAULT). User explicitly chose `#444791`.

### D2: Icon Removal Approach

- **Decision**: Remove entire JSX elements (buttons/divs) containing the icons, not just hide them
- **Rationale**: Clean removal prevents dead code. Icons have no functional purpose.
- **Alternatives considered**: CSS `display: none` (leaves dead code), feature flag (unnecessary for permanent removal)

### D3: Meeting Collapse Button Fix Approach

- **Decision**: Thread `onToggleMeetingList` and `isMeetingListCollapsed` from Dashboard through MeetingTabWrapper → TabManager → TabContent
- **Rationale**: The state already exists in Dashboard.tsx (line 314). TabContent.tsx currently passes empty function `() => { }` (line 199). The fix connects the existing state to the button.
- **Alternatives considered**: Moving state into TabContent (breaks existing Dashboard rendering of MeetingList)

### D4: Sidebar Dark Mode Highlight

- **Decision**: The `bg-teams-selected` class maps to `--teams-selected` CSS variable, which is already `#444791` in dark mode. The issue is in light mode where it's `#E1DFDD` (too subtle).
- **Rationale**: User says "bright mode" sidebar items should be highlighted with purple. Need to update light mode `--teams-selected` or add specific sidebar styling.
- **Alternatives considered**: Separate sidebar-specific class (over-engineering), keeping light mode subtle (doesn't match user requirement)

### D5: Button Color Fix Approach

- **Decision**: Replace `bg-primary` with `bg-[#444791]` for Knowledge Base Groups Add/Save buttons
- **Rationale**: The `bg-primary` Tailwind class maps to the shadcn primary variable which is different from `#444791`. Using direct Tailwind arbitrary value matches the exact design spec.
- **Alternatives considered**: Updating the global `--primary` CSS variable (would affect too many components)

## File Mapping

| Fix | File | Lines | Change Type |
|-----|------|-------|-------------|
| 1. Prompts icon | `src/components/prompts/PromptCategorySidebar.tsx` | 71-73 | Remove div with FileText icon |
| 2. Email citations color | `src/components/emailTemplates/EmailTemplateForm.tsx` | ~691 | Change `text-primary` to `text-[#444791]` |
| 3. Knowledge Base icons | `src/components/knowledge/KnowledgeList.tsx` | 78-84 | Remove MoreHorizontal + Filter buttons |
| 4. DM icon color | `src/components/dms/DMView.tsx` | 40-41 | Change `#5558b6` to `#444791` |
| 5. Playbooks empty icon | `src/components/playbooks/PlaybookDetailView.tsx` | 261 | Change `text-primary/70` to `text-[#444791]` |
| 6. Playbooks stage badge | `src/components/playbooks/PlaybookDetailView.tsx` | 409 | Change `bg-primary` to `bg-[#444791]` |
| 7a. KB Groups icons | `src/components/groups/GroupList.tsx` | 62-67 | Remove MoreHorizontal + Filter buttons |
| 7b. KB Groups Add btn | `src/components/groups/GroupDetailView.tsx` | 209 | Change `bg-primary` to `bg-[#444791]` |
| 7c. KB Groups Save btn | `src/components/groups/GroupDetailView.tsx` | 247 | Change `bg-primary` to `bg-[#444791]` |
| 7d. KB Templates filter | `src/components/battleCardTemplate/BattleCardTemplateList.tsx` | 64-66 | Remove Filter button |
| 8. Meetings collapse | Multiple files (Dashboard, MeetingTabWrapper, TabManager, TabContent) | Various | Thread toggle props through component tree |
| 9. Sidebar dark mode | `src/index.css` | 58 | Update light mode `--teams-selected` to `#444791` |
