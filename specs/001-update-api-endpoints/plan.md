# Implementation Plan: Update Company Knowledge Base API Endpoints

**Branch**: `001-update-api-endpoints` | **Date**: 2026-04-02 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-update-api-endpoints/spec.md`

## Summary

Migrate 4 company knowledge base API endpoint paths from legacy `/company/*` style URLs to new GUID-based paths in `KnowledgeDetailView.tsx`. The `company_id` parameter is also removed from the save-answer and get-answer URLs. All changes are isolated to a single component file.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, native `fetch`, `@/lib/utils` (`GoLang_API_BASE_URL2`)
**Storage**: N/A (no local state changes — pure API URL migration)
**Testing**: Manual smoke test (no automated test suite for this component)
**Target Platform**: Web browser (Vite 5 + React SPA)
**Project Type**: Web application (frontend only)
**Performance Goals**: No change — same fetch operations, different URL paths
**Constraints**: No UI changes permitted; migration must be transparent to end users
**Scale/Scope**: 1 file, 4 endpoint references

## Constitution Check

Constitution template is unfilled — no project-specific gates apply. Proceeding under CLAUDE.md rules:

- ✅ Native `fetch` (no axios)
- ✅ `authToken` header pattern preserved
- ✅ No new Context providers
- ✅ Environment config via `GoLang_API_BASE_URL2` from `@/lib/utils` (no hardcoded base URLs)
- ✅ No UI changes

## Project Structure

### Documentation (this feature)

```text
specs/001-update-api-endpoints/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (affected file)

```text
src/
└── components/
    └── knowledge/
        └── KnowledgeDetailView.tsx   ← ONLY file to modify
```

**Structure Decision**: Single-file change. All 4 endpoint references are isolated in `KnowledgeDetailView.tsx`. No new files created, no restructuring required.

## Phase Roadmap

### Phase 1 — Endpoint Migration (single phase, no dependencies)

All 4 changes are independent and can be applied in one pass.

| Change | Old URL | New URL | Line (approx) |
|--------|---------|---------|---------------|
| GET answer | `${GoLang_API_BASE_URL2}/answer/${orgId}/${questionId}` | `${GoLang_API_BASE_URL2}/B3C4D5E6/${questionId}` | ~63 |
| POST save-answer | `${GoLang_API_BASE_URL2}/save-answer/${orgId}/${questionId}` | `${GoLang_API_BASE_URL2}/C9D0E1F2/${questionId}` | ~164 |
| POST upload-file | `${GoLang_API_BASE_URL2}/upload-file` | `${GoLang_API_BASE_URL2}/A1B2C3D4` | ~267 |
| POST provide-url | `${GoLang_API_BASE_URL2}/provide-url` | `${GoLang_API_BASE_URL2}/E5F6A7B8` | ~313 |

Note: `orgId` (`localStorage.getItem('orgId')`) is removed from the GET and POST save-answer URLs — it is no longer a path parameter.

### Validation

After changes:
1. Search codebase for `/company/upload-file`, `/company/provide-url`, `/company/save-answer`, `/company/answer` → zero results
2. Search for `orgId` usage in knowledge base fetch calls → zero results
3. Smoke test: upload a file, provide a URL, save an answer, retrieve an answer — all succeed
