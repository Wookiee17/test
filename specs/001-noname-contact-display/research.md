# Research: No-Name Contact Display Handling

**Date**: 2026-05-04 | **Branch**: `001-noname-contact-display`

## Research Summary

No unknowns detected. All decisions resolved from codebase analysis.

## Decisions

### 1. Fallback Text & Styling
- **Decision**: `<span className="text-gray-400 font-normal">No Name</span>`
- **Rationale**: Matches proven pattern in `ContactCard.tsx:142`
- **Alternatives considered**: Shared utility component — rejected (only 2 usages, not worth abstraction)

### 2. Empty Name Detection
- **Decision**: `name?.trim()` truthy check
- **Rationale**: Handles null, undefined, empty, whitespace in one expression. Same as ContactCard.
- **Alternatives considered**: Explicit type checks — rejected (verbose, same outcome)

### 3. Avatar Fallback
- **Decision**: Keep existing fallbacks (DEFAULT_AVATAR SVG in PYK, Users icon in CrmPanel)
- **Rationale**: Both components already handle missing profile pictures with acceptable fallbacks
- **Alternatives considered**: Add initials-based avatars — rejected (scope creep)
