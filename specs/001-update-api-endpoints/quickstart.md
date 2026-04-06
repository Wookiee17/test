# Quickstart: Update Company Knowledge Base API Endpoints

**Date**: 2026-04-02
**Branch**: `001-update-api-endpoints`

## What to Change

Single file: `src/components/knowledge/KnowledgeDetailView.tsx`

## 4 URL Changes (in order of appearance)

### 1. GET Answer (~line 63)

```diff
- const response = await fetch(`${GoLang_API_BASE_URL2}/answer/${localStorage.getItem('orgId')}/${question.questionId}`, {
+ const response = await fetch(`${GoLang_API_BASE_URL2}/B3C4D5E6/${question.questionId}`, {
```

### 2. POST Save Answer (~line 164)

```diff
- const response = await fetch(`${GoLang_API_BASE_URL2}/save-answer/${localStorage.getItem('orgId')}/${question.questionId}`, {
+ const response = await fetch(`${GoLang_API_BASE_URL2}/C9D0E1F2/${question.questionId}`, {
```

### 3. POST Upload File (~line 267)

```diff
- const response = await fetch(`${GoLang_API_BASE_URL2}/upload-file`, {
+ const response = await fetch(`${GoLang_API_BASE_URL2}/A1B2C3D4`, {
```

### 4. POST Provide URL (~line 313)

```diff
- const response = await fetch(`${GoLang_API_BASE_URL2}/provide-url`, {
+ const response = await fetch(`${GoLang_API_BASE_URL2}/E5F6A7B8`, {
```

## Validation

```bash
# Confirm no old paths remain
grep -r "upload-file\|provide-url\|save-answer\|/answer/" src/

# Confirm orgId removed from knowledge base fetch calls
grep -n "orgId" src/components/knowledge/KnowledgeDetailView.tsx
```

Both should return zero matches after changes.

## Test Scenarios

1. Upload a PDF file → should succeed with new `/A1B2C3D4` endpoint
2. Submit a URL → should succeed with new `/E5F6A7B8` endpoint
3. Save an answer → should succeed with new `/C9D0E1F2/{questionId}` endpoint
4. Load the knowledge base view → answers should load via new `/B3C4D5E6/{questionId}` endpoint
