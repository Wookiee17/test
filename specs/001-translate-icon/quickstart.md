# Quickstart: Inline Text Translation (TranslateIcon)

**Feature**: TranslateIcon component
**Date**: 2026-04-18

## Setup

### Install Dependencies

```bash
npm install franc-min iso-639-3
```

### Environment Configuration

Add translation API endpoint to environment config if a dedicated translation service URL is needed. Otherwise, use `CORE_API_BASE_URL` with an endpoint ID.

## Usage

### Basic Usage

```tsx
import { TranslateIcon } from '@/components/common/TranslateIcon';

// Renders a translate icon next to non-English text
// Renders nothing for English text
<TranslateIcon text="Bonjour, comment allez-vous aujourd'hui?" />
```

### Integration with Text Content

```tsx
// Wrap text content with TranslateIcon adjacent
function ActivityText({ text }: { text: string }) {
  const [displayText, setDisplayText] = useState(text);

  return (
    <div className="flex items-start gap-1">
      <p className="text-xs text-muted-foreground">{displayText}</p>
      <TranslateIcon
        text={text}
        onTranslated={(translated) => setDisplayText(translated)}
        onRestored={() => setDisplayText(text)}
      />
    </div>
  );
}
```

### Timeline Integration

```tsx
// In TimelineInteractionItem.tsx
const bodyText = item.body || item.subject || '';

<div className="flex items-start gap-1">
  <p className="text-xs text-teams-foreground/80 whitespace-pre-wrap">
    {displayText}
  </p>
  <TranslateIcon text={bodyText} onTranslated={setDisplayText} onRestored={() => setDisplayText(bodyText)} />
</div>
```

## Test Scenarios

### Scenario 1: Non-English Text Shows Icon

1. Render `<TranslateIcon text="Bonjour, comment allez-vous aujourd'hui?" />`
2. Verify: Languages icon appears with tooltip "Translate from French"
3. Click icon → verify loading spinner → verify translated English text appears
4. Click icon again → verify original French text restored

### Scenario 2: English Text Shows No Icon

1. Render `<TranslateIcon text="Hello, how are you doing today?" />`
2. Verify: No icon rendered (component returns null)

### Scenario 3: Short Text Shows No Icon

1. Render `<TranslateIcon text="Bonjour" />`
2. Verify: No icon rendered (text too short for reliable detection)

### Scenario 4: Translation Error

1. Render `<TranslateIcon text="Bonjour, comment allez-vous?" />`
2. Simulate API failure
3. Click icon → verify loading spinner → verify toast "Translation failed — please try again."
4. Verify original text unchanged
5. Click icon again → verify retry attempt

### Scenario 5: Cached Translation (No Second API Call)

1. Render `<TranslateIcon text="Bonjour, comment allez-vous?" />`
2. Click icon → wait for translation
3. Click icon → original text restored (instant)
4. Click icon → translated text shown again (instant, no network request)

### Scenario 6: Multiple Independent Instances

1. Render two TranslateIcon instances with different French texts
2. Translate first → verify second is unaffected
3. Translate second → verify first retains its own translation state

## Component Props

```typescript
interface TranslateIconProps {
  /** The text content to detect language and potentially translate */
  text: string;
  /** Called when translation completes with the translated text */
  onTranslated?: (translatedText: string) => void;
  /** Called when user toggles back to original text */
  onRestored?: () => void;
  /** Optional additional CSS classes */
  className?: string;
}
```

## API Functions

```typescript
// src/lib/languageDetection.ts
detectLanguage(text: string): { code: string; name: string; confidence: number; isEnglish: boolean }

// src/api/translationApi.ts
translateText(request: { text: string; sourceLanguage: string; targetLanguage: string }): Promise<{ translatedText: string }>
```
