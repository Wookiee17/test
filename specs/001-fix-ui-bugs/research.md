# Research: Fix UI Encoding Corruption and Empty State Icon

**Branch**: `001-fix-ui-bugs` | **Date**: 2026-03-02

## Decision 1: Root Cause of Encoding Corruption

**Decision**: The source files contain double-encoded Unicode characters caused by a Windows-1252→UTF-8 pipeline error.

**Analysis**:
- The bullet character `•` (U+2022) has correct UTF-8 bytes `e2 80 a2`
- When those bytes were individually interpreted as Windows-1252 code points, they became: `â` (U+00E2), `€` (U+20AC), `¢` (U+00A2)
- Re-encoding those three code points as UTF-8 produces: `c3 a2 e2 82 ac c2 a2`
- This matches exactly what is stored in `VersionsPanel.tsx:63`

- The 📧 emoji (U+1F4E7) has correct UTF-8 bytes `f0 9f 93 a7`
- When bytes were interpreted as Windows-1252, they became: `ð` (U+00F0), `Ÿ` (U+0178), `"` (U+201C), `§` (U+00A7)
- Re-encoded as UTF-8 produces: `c3 b0 c5 b8 e2 80 9c c2 a7`
- This matches exactly what is stored in `DMManager.tsx:281`

**Rationale**: Byte-level verification confirms these are not font/rendering issues — the source files contain corrupted byte sequences.

**Alternatives considered**:
- CSS font fallback: Would not fix the corrupted bytes in source
- Runtime sanitization: Unnecessary complexity; fixing at source is correct

---

## Decision 2: Fix Strategy for VersionsPanel.tsx Separator

**Decision**: Replace the corrupted `<span>` containing `c3 a2 e2 82 ac c2 a2` with a JSX Unicode escape `{'\u2022'}` inside a safe `<span>` element.

**Rationale**:
- JSX Unicode escape `'\u2022'` is encoding-agnostic (pure ASCII in source, resolved at parse time)
- Preserves the original visual intent (bullet separator)
- Zero layout/style change

**Alternatives considered**:
- Literal `•` character: Would fix the display but adds another raw Unicode literal to source; escape is safer
- Middle dot `·` (`\u00B7`): Works but changes visual appearance slightly; prefer matching original intent
- CSS `::before` pseudo-element: Unnecessary complexity for a simple separator

---

## Decision 3: Fix Strategy for DMManager.tsx Empty State Icon

**Decision**: Replace the corrupted raw emoji `<span>` with a `<MessageSquare>` icon component from lucide-react (already available in the project).

**Rationale**:
- lucide-react is the project's standard icon library (used throughout the codebase)
- `MessageSquare` semantically represents DMs/messaging
- Consistent with other empty states in the app (e.g., `DMView.tsx` uses `Building2`)
- SVG icons are encoding-agnostic — no risk of corruption
- No new dependency needed

**Alternatives considered**:
- `Mail` icon: Appropriate for email, less specific to DMs
- `Building2` icon (same as DMView header): Creates visual ambiguity
- Fixing emoji encoding: Raw emoji in JSX is fragile and editor-dependent; icon component is the correct approach

---

## Decision 4: Scope — Which Files Need Fixes

**Decision**: Only 2 files require changes.

| File | Status | Action |
|------|--------|--------|
| `src/components/prompts/VersionsPanel.tsx` | **Corrupted** (`c3 a2 e2 82 ac c2 a2`) | Fix: replace with `{'\u2022'}` |
| `src/components/dms/DMManager.tsx` | **Corrupted** (`c3 b0 c5 b8 e2 80 9c c2 a7`) | Fix: replace with `<MessageSquare>` icon |
| `src/components/contact/cards/ContactEventsCard.tsx` | **Clean** (`e2 80 a2` = correct UTF-8 `•`) | No change needed |
| `src/components/contact/cards/InteractionHistoryCard.tsx` | **Clean** (`e2 80 a2` = correct UTF-8 `•`) | No change needed |
