# Quickstart: Miscellaneous UI Fixes (Batch 2)

**Feature**: 001-misc-ui-fixes
**Date**: 2026-03-09

## Prerequisites

- Node.js and npm installed
- Project dependencies installed (`npm install`)

## Development

```bash
npm run dev          # Start dev server on port 3000
```

## Verification Checklist

### Fix 1: Prompts Icon Removed
1. Navigate to the Prompts page
2. Verify no FileText icon appears next to the "Prompts" title

### Fix 2: Email Template Citation Link Color
1. Navigate to Email Templates
2. Edit a template that has citations
3. Verify citation links display in #444791 color

### Fix 3: Knowledge Base Icons Removed
1. Navigate to Knowledge Base page
2. Verify no "..." or filter icons appear in the header

### Fix 4: DM Template Icon Color
1. Navigate to DM Templates page
2. Select any DM Template from the list
3. Verify the header icon (building) uses #444791 color

### Fix 5: Playbooks Empty State Icon Color
1. Navigate to Playbooks page (without selecting a playbook)
2. Verify the empty state BookOpen icon uses #444791 color

### Fix 6: Playbooks Stage Badge Color
1. Select a playbook with stages
2. Verify stage indicator dots (Prospecting, Qualification) use #444791 color

### Fix 7: Knowledge Base Groups
1. Navigate to Knowledge Base Groups page
2. Verify no "..." or filter icons in header
3. Click a group, click "Add Question" button — verify button uses #444791 color
4. Edit a question — verify "Save" button uses #444791 color

### Fix 8: Meetings Collapse Button
1. Navigate to Meetings page
2. Click the collapse button in the header
3. Verify meeting list panel collapses
4. Click the expand button to verify it expands back

### Fix 9: Sidebar Dark Mode Highlight
1. Verify that sidebar items are highlighted with #444791 when selected (both light and dark modes)
