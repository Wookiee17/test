/* ─── Types ─── */
export interface TranslateRequest {
  text: string;
  sourceLanguage: string;
  targetLanguage: string;
}

export interface TranslateResponse {
  translatedText: string;
}

/* ─── API ─── */

/**
 * Translate text using Google Translate (free browser API).
 * Uses a 10-second timeout via AbortController.
 */
export async function translateText(
  request: TranslateRequest
): Promise<TranslateResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    // Use sl=auto to let Google detect the source language.
    // franc-min returns ISO 639-3 codes (e.g. "cmn") which Google doesn't accept.
    const params = new URLSearchParams({
      client: 'gtx',
      sl: 'auto',
      tl: request.targetLanguage,
      dt: 't',
      q: request.text,
    });

    const res = await fetch(
      `https://translate.googleapis.com/translate_a/single?${params}`,
      { signal: controller.signal }
    );

    if (!res.ok) {
      throw new Error(`Translation failed with status ${res.status}`);
    }

    const data = await res.json();
    // Response format: [[["translated text","original text",...],...],...]
    const translatedText = data[0]
      .map((segment: [string]) => segment[0])
      .join('');

    return { translatedText };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Translation timed out — please try again.');
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}
