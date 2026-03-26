# Implementation Plan: Fix Viewport Meta Tag — Remove Zoom Restrictions

**Branch**: `001-fix-viewport-meta` | **Date**: 2026-03-26 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-fix-viewport-meta/spec.md`

## Summary

The `<meta name="viewport">` tag in `index.html` contains `maximum-scale=1.0` and `user-scalable=no`, which prevent mobile users from pinch-zooming. This violates WCAG 2.1 criterion 1.4.4 (Resize text). The fix removes only those two directives, preserving the remaining attributes: `width=device-width`, `initial-scale=1.0`, and `shrink-to-fit=no`.

## Technical Context

**Language/Version**: HTML5
**Primary Dependencies**: None
**Storage**: N/A
**Testing**: Mobile emulator / physical device — pinch-zoom should work after the change
**Target Platform**: Mobile browsers (iOS Safari, Android Chrome)
**Project Type**: React SPA
**Constraints**: One-line change to `index.html` only
**Scale/Scope**: Single attribute value in 1 file

## Constitution Check

- No dependencies
- No JS/TS changes
- Accessibility improvement only

## Project Structure

### Source Code

```text
index.html    # Target file — line 5: viewport meta tag
```

## Phase Design

### Phase 1 — Remove zoom restrictions (P1)

**Before**:
```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, shrink-to-fit=no" />
```

**After**:
```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, shrink-to-fit=no" />
```

## Implementation Verification

**After fix**: Mobile browsers allow pinch-zoom. Accessibility audits no longer flag the viewport meta. Desktop layout unchanged.

**Note**: The existing JS in `index.html` that blocks keyboard zoom shortcuts and periodically resets `document.body.style.zoom` is NOT part of this fix scope — that script exists for unrelated reasons and is left untouched.
