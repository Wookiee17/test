# Research: Inline Text Translation (TranslateIcon)

**Feature**: TranslateIcon component
**Date**: 2026-04-18

## Decision 1: Language Detection Library

**Decision**: Use `franc-min` (v6.2.0) for client-side offline language detection

**Rationale**:
- Covers 82 languages (8M+ speakers) — sufficient for CRM usage
- Smallest bundle size (~540 KB gzipped) among franc variants
- ESM-only — works natively with Vite 5 (no config needed)
- Returns ISO 639-3 codes (e.g., `eng`, `fra`, `deu`)
- Built-in `minLength` option (default: 10 characters)
- Returns `'und'` for undetermined text — clean fail-safe

**Alternatives considered**:
- `franc` (187 languages, ~1.5 MB) — too large for browser, unnecessary coverage
- `franc-all` (414 languages, ~2-3 MB) — far too large
- `cld3` (Google Compact Language Detector) — requires WASM, complex setup
- `langdetect` — less maintained, heavier

## Decision 2: Language Name Mapping

**Decision**: Use `iso-639-3` companion library to map codes to readable names

**Rationale**:
- Same author as franc (wooorm) — guaranteed compatible
- Provides `iso6393` array with `{ name, iso6393, iso6391 }` entries
- Build a static lookup map once at module level for O(1) lookups
- Example: `franc('Bonjour')` → `'fra'` → map → `'French'`

**Alternatives considered**:
- Hardcoded map of common languages — brittle, limited coverage
- Browser `Intl.DisplayNames` API — requires ISO 639-1 codes, not all franc codes have 639-1 equivalents

## Decision 3: Translation API Integration

**Decision**: Create `src/api/translationApi.ts` following existing project API patterns

**Rationale**:
- Project uses native `fetch` with `authToken` header (not axios)
- API base URLs come from `src/config/env.ts` via `VITE_*` env vars
- Endpoint IDs defined in `src/lib/utils.ts` `API_ENDPOINTS` constant
- Error handling follows `throwApiError` pattern with user-friendly messages
- Translation endpoint assumed to exist on backend (spec assumption)

**API Contract**:
```typescript
// Request
POST {CORE_API_BASE_URL}/{TRANSLATE_ENDPOINT}
Headers: { authToken, Content-Type: application/json }
Body: { text: string, sourceLanguage: string, targetLanguage: "en" }

// Response
{ translatedText: string }
```

**Alternatives considered**:
- Direct Google Translate API call from frontend — exposes API key, CORS issues
- LibreTranslate — requires separate hosting
- Browser Translation API — not standardized, poor coverage

## Decision 4: Component Location

**Decision**: Place `TranslateIcon.tsx` in `src/components/common/`

**Rationale**:
- Follows existing pattern — `RichTextEditor.tsx`, `Toast.tsx`, `AccessDenied.tsx` are in `common/`
- Component is reusable across multiple features (timeline, activity log, etc.)
- Not a shadcn/ui primitive (so not in `ui/`)
- Not domain-specific (so not in a feature folder)

**Alternatives considered**:
- `src/components/ui/` — reserved for shadcn/ui primitives
- `src/components/contact/` — too domain-specific, component is cross-feature

## Decision 5: Icon Choice

**Decision**: Use `Languages` icon from `lucide-react`

**Rationale**:
- Lucide React is the project's primary icon library
- `Languages` icon is a recognizable translate/language icon
- Consistent with existing icon usage patterns (`w-3.5 h-3.5` or `w-4 h-4`)
- No need to import additional icon libraries

**Alternatives considered**:
- Google Translate icon (custom SVG) — requires maintaining custom SVG
- Fluent UI icon — only used in timeline, inconsistent for common component

## Decision 6: Tooltip Implementation

**Decision**: Use shadcn/ui Tooltip (Radix) for "Translate from French" tooltip

**Rationale**:
- Already in the project at `src/components/ui/tooltip.tsx`
- Used extensively across codebase (DealHealthRing, ContactTabularView, etc.)
- Built-in accessibility, positioning, and animations
- Pattern: `<TooltipProvider>` → `<Tooltip>` → `<TooltipTrigger asChild>` → `<TooltipContent>`

## Decision 7: State Management

**Decision**: Use React `useState` for per-instance translation state (no TanStack Query)

**Rationale**:
- Translation state is ephemeral (per-session, in-memory)
- Each TranslateIcon instance manages its own state independently (FR-009)
- No server-state caching benefits from TanStack Query
- States: `idle` → `loading` → `translated` | `error` → `idle` (on toggle back)
- Cache translated text in component state for instant toggle (FR-011)

**Alternatives considered**:
- TanStack Query — overkill for ephemeral per-component state
- React Context — unnecessary, no shared translation state needed
- Zustand/Redux — project doesn't use these

## Decision 8: Toast for Error Notifications

**Decision**: Use existing `useToast` hook from `@/hooks/use-toast`

**Rationale**:
- Project's standard notification pattern
- Supports `variant: "destructive"` for errors
- Toast API: `toast({ title, description, variant })`
- Limit: 1 toast at a time (TOAST_LIMIT = 1)

## Decision 9: Language Detection Threshold

**Decision**: Skip detection for text < 20 characters (stricter than spec's 10-char minimum)

**Rationale**:
- franc's default `minLength` is 10 characters but detection below 20 chars is unreliable
- Use franc's confidence scoring: treat `confidence < 0.8` as undetermined
- Clean text before detection: strip URLs, @mentions, hashtags
- If `franc` returns `'und'` or `'eng'`, show no icon

**Detection Logic**:
1. Strip non-linguistic content (URLs, mentions, hashtags)
2. If cleaned text < 20 chars → no icon
3. Run `francAll(text)` → check top result confidence
4. If confidence < 0.8 or code is `'und'` or `'eng'` → no icon
5. Otherwise → show icon with detected language name in tooltip
