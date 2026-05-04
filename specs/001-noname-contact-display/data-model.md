# Data Model: No-Name Contact Display Handling

**Date**: 2026-05-04 | **Branch**: `001-noname-contact-display`

## Summary

No data model changes required. This is a frontend display-only feature.

## Existing Entities (unchanged)

### Personnel (PeopleYouKnowCard)
- `name`: string (may be empty/null)
- `email`: string | undefined
- `title`: string | undefined
- `profile_pic`: string | undefined
- `id`: string

### CrmRecord (CrmPanel)
- `name`: string (may be empty)
- `email`: string | null
- `pic`: string | null
- `id`: string

### NormalizedContact (ContactCard — already handled)
- `name`: string (may be empty)
- `email`: string | undefined
- Already has "No name" fallback at render level
