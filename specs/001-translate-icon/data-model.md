# Data Model: Inline Text Translation (TranslateIcon)

**Feature**: TranslateIcon component
**Date**: 2026-04-18

## Entities

### TextBlock (Conceptual — not persisted)

Represents a text content instance that may contain non-English text.

| Field | Type | Description |
|-------|------|-------------|
| originalText | string | The raw text content as received |
| detectedLanguage | LanguageInfo \| null | Result of language detection |
| translatedText | string \| null | Cached English translation (null if not yet translated) |
| translationState | TranslationState | Current state of the translation lifecycle |

### LanguageInfo

Result of client-side language detection.

| Field | Type | Description |
|-------|------|-------------|
| code | string | ISO 639-3 code (e.g., `fra`, `deu`, `spa`) |
| name | string | Human-readable name (e.g., `French`, `German`, `Spanish`) |
| confidence | number | Detection confidence score (0.0 - 1.0) |
| isEnglish | boolean | True if English, undetermined, or below detection threshold |

### TranslateRequest

Request payload sent to the translation API.

| Field | Type | Description |
|-------|------|-------------|
| text | string | Source text to translate |
| sourceLanguage | string | ISO 639-3 code of detected source language |
| targetLanguage | string | Always `"en"` (English) |

### TranslateResponse

Response payload from the translation API.

| Field | Type | Description |
|-------|------|-------------|
| translatedText | string | English translation of the source text |

## State Machine: TranslationState

```text
                    ┌──────────────────────┐
                    │                      │
  ┌─────┐    click │   ┌─────────┐        │  click
  │ idle │──────────┼──▶│ loading │        │◀──────┐
  └─────┘          │   └────┬────┘        │       │
     ▲             │        │              │       │
     │             │   success             │       │
     │             │        │              │       │
     │             │   ┌────▼──────┐       │       │
     │  click      │   │translated │───────┘       │
     │ (toggle)    │   └───────────┘               │
     │             │                               │
     │             │   ┌─────────┐    click (retry)│
     └─────────────┼───│  error  │─────────────────┘
                   │   └─────────┘
                   └──────────────────────┘
```

**State Transitions:**

| From | Event | To | Side Effect |
|------|-------|----|-------------|
| `idle` | User clicks icon | `loading` | Fire translation API request |
| `loading` | API success | `translated` | Cache `translatedText`, display translation |
| `loading` | API error/timeout | `error` | Show toast notification, keep original text |
| `translated` | User clicks icon | `idle` | Show original text (instant, no API call) |
| `error` | User clicks icon | `loading` | Retry translation API request |

**Invariants:**
- Original text is **never** modified or lost
- `translatedText` is cached after first successful translation
- Second click on `translated` state toggles to `idle` **without** API call (uses cache)
- Icon is **disabled** during `loading` state (prevents duplicate API calls)
- Each TranslateIcon instance manages its own state independently

## Validation Rules

| Rule | Condition | Behavior |
|------|-----------|----------|
| Minimum text length | `cleanedText.length < 20` | No icon rendered |
| English content | `detectedLanguage.code === 'eng'` | No icon rendered |
| Undetermined language | `detectedLanguage.code === 'und'` | No icon rendered |
| Low confidence | `detectedLanguage.confidence < 0.8` | No icon rendered (fail-safe: assume English) |
| Empty/whitespace | `text.trim().length === 0` | No icon rendered |

## Relationships

```text
TranslateIcon (component)
  ├── uses → languageDetection.ts (detectLanguage)
  │            └── uses → franc-min (francAll)
  │            └── uses → iso-639-3 (code → name mapping)
  ├── uses → translationApi.ts (translateText)
  │            └── calls → Backend translation endpoint
  └── uses → useToast (error notifications)
```
