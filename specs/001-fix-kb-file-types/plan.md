# Implementation Plan: Fix Knowledge Base Accepted File Types

**Branch**: `001-fix-kb-file-types` | **Date**: 2026-03-26 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-fix-kb-file-types/spec.md`

## Summary

The Knowledge Base file upload input (`accept=".pdf,.doc,.docx,.txt"`) blocks Markdown, Excel, and PowerPoint files from being selected in the native file picker. The fix expands the `accept` attribute to include `.xls,.xlsx,.ppt,.pptx,.md` alongside the existing types.

The drag-and-drop path in `handleDrop` already passes the dropped files directly to `handleFileUpload` without additional client-side type filtering, so no changes are needed there beyond the accept attribute change.

## Technical Context

**Language/Version**: TypeScript 5, React 18
**Primary Dependencies**: HTML file input `accept` attribute
**Storage**: N/A (frontend filter only — backend validation is separate)
**Testing**: Open file picker in Knowledge Base — `.md`, `.xlsx`, `.pptx` files should be visible
**Target Platform**: Web browser (Chrome, Edge, Safari)
**Project Type**: React SPA
**Constraints**: One-line change to the `accept` attribute
**Scale/Scope**: `KnowledgeDetailView.tsx` — 1 attribute change

## Constitution Check

- No new dependencies
- No logic changes — purely an attribute value update

## Project Structure

### Source Code

```text
src/components/knowledge/
└── KnowledgeDetailView.tsx    # Target file — line 394: accept attribute
```

## Phase Design

### Phase 1 — Update accept attribute (P1)

Change:
```
accept=".pdf,.doc,.docx,.txt"
```
To:
```
accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.md,.txt"
```

## Implementation Verification

**After fix**: The file picker shows `.md`, `.xlsx`, `.pptx`, `.ppt`, `.xls` files as selectable alongside the existing types.

**No change to**: drag-and-drop handler, upload button, file upload API call.
