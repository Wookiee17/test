# Data Model: Update Company Knowledge Base API Endpoints

**Date**: 2026-04-02
**Branch**: `001-update-api-endpoints`

## No Data Model Changes

This feature is a pure API endpoint URL migration. No data model, entity schema, or state transitions change.

## API Contract Summary (for reference)

| Operation | Method | New Endpoint | Content-Type | Body Fields |
|-----------|--------|-------------|--------------|-------------|
| Upload File | POST | `/A1B2C3D4` | `multipart/form-data` | `file` |
| Provide URL | POST | `/E5F6A7B8` | `application/x-www-form-urlencoded` | `url` |
| Save Answer | POST | `/C9D0E1F2/{question_id}` | `application/x-www-form-urlencoded` | `answer_text` |
| Get Answer | GET | `/B3C4D5E6/{question_id}` | N/A | N/A |

## Path Parameter Changes

| Endpoint | Old Path Params | New Path Params |
|----------|----------------|----------------|
| GET answer | `{org_id}`, `{question_id}` | `{question_id}` only |
| POST save-answer | `{org_id}`, `{question_id}` | `{question_id}` only |
| POST upload-file | none | none |
| POST provide-url | none | none |

The `org_id` (sourced from `localStorage.getItem('orgId')`) is no longer a path parameter in the API.
