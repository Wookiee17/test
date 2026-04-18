import { francAll } from 'franc-min';
import { iso6393 } from 'iso-639-3';

// Build static lookup map once at module level for O(1) lookups
const codeToName: Record<string, string> = {};
for (const lang of iso6393) {
  codeToName[lang.iso6393] = lang.name;
}

export interface LanguageInfo {
  code: string;
  name: string;
  confidence: number;
  isEnglish: boolean;
}

const UNDETERMINED: LanguageInfo = {
  code: 'und',
  name: 'Undetermined',
  confidence: 0,
  isEnglish: true,
};

const MIN_TEXT_LENGTH = 20;
const MIN_CONFIDENCE = 0.8;

/**
 * Clean text by removing non-linguistic content before language detection.
 */
function cleanText(text: string): string {
  return text
    .replace(/https?:\/\/\S+/g, '')   // URLs
    .replace(/@\w+/g, '')              // @mentions
    .replace(/#\w+/g, '')              // hashtags
    .trim();
}

/**
 * Detect the language of the given text using franc-min.
 * Returns language info with isEnglish=true for English, undetermined,
 * empty, short, or low-confidence text.
 */
export function detectLanguage(text: string): LanguageInfo {
  if (!text || text.trim().length === 0) {
    return UNDETERMINED;
  }

  const cleaned = cleanText(text);

  if (cleaned.length < MIN_TEXT_LENGTH) {
    return UNDETERMINED;
  }

  const scores = francAll(cleaned);
  if (!scores || scores.length === 0) {
    return UNDETERMINED;
  }

  const [code, confidence] = scores[0];

  if (code === 'und' || code === 'eng' || confidence < MIN_CONFIDENCE) {
    return {
      code: code === 'und' ? 'und' : code,
      name: codeToName[code] || code,
      confidence,
      isEnglish: true,
    };
  }

  return {
    code,
    name: codeToName[code] || code,
    confidence,
    isEnglish: false,
  };
}

/**
 * Quick check: returns true if text is detected as non-English.
 */
export function isNonEnglish(text: string): boolean {
  return !detectLanguage(text).isEnglish;
}
