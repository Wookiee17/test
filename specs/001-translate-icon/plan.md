# Implementation Plan: Inline Text Translation (TranslateIcon)

**Branch**: `001-log-activity-dialog` (shared branch) | **Date**: 2026-04-18 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-translate-icon/spec.md`

## Summary

Build a reusable `TranslateIcon` React component that detects non-English text client-side using `franc-min`, displays a translate icon (Lucide `Languages`), and toggles between original and English translation on click. Translation is done via backend API call. Each instance manages its own state independently with per-session caching.

## Technical Context

**Language/Version**: TypeScript 5 (strict: false), React 18
**Primary Dependencies**: franc-min (language detection), iso-639-3 (language names), lucide-react (icons), shadcn/ui (tooltip)
**Storage**: In-memory per-component state (no persistence)
**Testing**: Manual verification (no automated tests)
**Target Platform**: Web (Vite 5 SPA, all modern browsers)
**Project Type**: Reusable React component within existing web application
**Performance Goals**: Language detection < 500ms, translation < 5s
**Constraints**: Offline language detection, 20-char minimum for reliable detection, 10s timeout
**Scale/Scope**: Used across contact timeline, activity logs, text-heavy areas

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution is a placeholder template — no project-specific gates defined. Proceeding with standard project conventions from CLAUDE.md.

**Post-Design Re-check**: All design decisions align with CLAUDE.md standards:
- ✅ Uses native `fetch` (not axios)
- ✅ Uses `authToken` header pattern
- ✅ Uses shadcn/ui components (Tooltip)
- ✅ Uses Lucide React icons
- ✅ Uses `cn()` for conditional classNames
- ✅ Component co-located in `src/components/common/`
- ✅ API file follows `src/api/` patterns
- ✅ Environment config via `src/config/env.ts`

## Project Structure

### Documentation (this feature)

```text
specs/001-translate-icon/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Technology decisions
├── data-model.md        # Entity definitions
├── quickstart.md        # Integration guide
├── contracts/           # API contract
└── checklists/
    └── requirements.md  # Quality checklist
```

### Source Code (new files)

```text
src/
├── api/
│   └── translationApi.ts          # NEW: Translation API client
├── components/
│   └── common/
│       └── TranslateIcon.tsx       # NEW: Reusable translation toggle component
└── lib/
    └── languageDetection.ts        # NEW: franc-min wrapper with detection logic
```

### Source Code (modified files)

```text
src/
├── config/
│   └── env.ts                      # MODIFY: Add VITE_TRANSLATION_API_BASE_URL (if needed)
├── lib/
│   └── utils.ts                    # MODIFY: Add TRANSLATE_TEXT endpoint ID to API_ENDPOINTS
└── components/
    ├── contact/
    │   ├── timeline/
    │   │   └── TimelineInteractionItem.tsx  # MODIFY: Integrate TranslateIcon for activity text
    │   └── cards/
    │       ├── ContactEmailsCard.tsx        # MODIFY: Integrate TranslateIcon for email body/preview
    │       └── LinkedInPostsCard.tsx        # MODIFY: Integrate TranslateIcon for post text
    ├── company/
    │   └── CompanyDetailsPanel.tsx          # MODIFY: Integrate TranslateIcon for chat messages
    └── meetings/
        ├── MeetingSummaryCard.tsx           # MODIFY: Integrate TranslateIcon for meeting summary text
        └── SoundBitesCard.tsx              # MODIFY: Integrate TranslateIcon for sound bite context
```

**Integration Pages**:
- **Contact page**: Timeline activity text, email bodies/previews, LinkedIn posts
- **Company page**: Chat message content
- **Meeting page**: Meeting summary (overview, takeaways, topics), sound bite context

**Structure Decision**: Single project structure (existing React SPA). New files follow existing conventions — API in `api/`, reusable component in `components/common/`, utility in `lib/`.

## Component Architecture

### TranslateIcon Component

```text
Props:
  - text: string              # The text content to potentially translate
  - className?: string        # Optional styling

Internal State:
  - translationState: 'idle' | 'loading' | 'translated' | 'error'
  - translatedText: string | null    # Cached translation
  - detectedLang: { code: string, name: string } | null

Behavior:
  1. On mount/text change: Run language detection
  2. If non-English detected: Render icon with tooltip "Translate from {Language}"
  3. If English/undetermined/short: Render nothing (null)
  4. On click (idle): Call translation API → show loading → cache result → show translated text
  5. On click (translated): Toggle back to original text (instant, no API call)
  6. On error: Show toast, return to idle state
```

### Language Detection Utility

```text
File: src/lib/languageDetection.ts

Exports:
  - detectLanguage(text: string): { code: string, name: string, isEnglish: boolean }
  - isNonEnglish(text: string): boolean

Logic:
  1. Clean text (strip URLs, mentions, hashtags)
  2. If cleaned length < 20 → return { isEnglish: true }
  3. Run francAll(cleaned) → get top result with confidence
  4. If confidence < 0.8 or code is 'und' or 'eng' → return { isEnglish: true }
  5. Map code to name via iso-639-3 lookup → return result
```

### Translation API Client

```text
File: src/api/translationApi.ts

Follows existing API pattern (see src/api/promptsApi.ts):
  - getAuthToken() from localStorage
  - POST to {CORE_API_BASE_URL}/{TRANSLATE_ENDPOINT}
  - Request: { text, sourceLanguage, targetLanguage: "en" }
  - Response: { translatedText }
  - Error handling: throwApiError pattern
  - 10-second timeout via AbortController
```

## Integration Points

### Contact Page

1. **TimelineInteractionItem.tsx** — `item.activityText` (activity text in timeline)
2. **ContactEmailsCard.tsx** — `email.body` / `email.bodyPreview` (email content)
3. **LinkedInPostsCard.tsx** — `post.text` (LinkedIn post text)

### Company Page

4. **CompanyDetailsPanel.tsx** — `message.content` (chat messages)

### Meeting Page

5. **MeetingSummaryCard.tsx** — `data.overview`, `data.key_takeaways`, `data.topics_discussed` (meeting summary sections)
6. **SoundBitesCard.tsx** — `soundBite.context` (sound bite context text)

### Integration Pattern

```text
Before:
  <p className="text-xs ...">{textContent}</p>

After:
  <div className="flex items-start gap-1">
    <p className="text-xs ...">{displayText}</p>
    <TranslateIcon text={textContent} onTranslated={setDisplayText} onRestored={() => setDisplayText(textContent)} />
  </div>
```

## New Dependencies

| Package | Version | Purpose | Bundle Impact |
|---------|---------|---------|---------------|
| `franc-min` | ^6.2.0 | Offline language detection (82 languages) | ~540 KB gzipped |
| `iso-639-3` | ^3.0.0 | Map ISO 639-3 codes to language names | ~50 KB gzipped |

**Note**: Both are ESM-only, compatible with Vite 5 out of the box.

## Complexity Tracking

No constitution violations to justify. Feature is straightforward:
- 3 new files (component, API client, utility)
- 1-2 modified files (timeline integration, possibly env config)
- 2 new npm dependencies
- No new Context providers, no state management libraries
