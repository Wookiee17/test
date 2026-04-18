import { useState, useEffect, useCallback } from 'react';
import { Globe, Loader2 } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { detectLanguage, type LanguageInfo } from '@/lib/languageDetection';
import { translateText } from '@/api/translationApi';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type TranslationState = 'idle' | 'loading' | 'translated' | 'error';

export interface TranslateIconProps {
  /** The text content to detect language and potentially translate */
  text: string;
  /** Called when translation completes with the translated text */
  onTranslated?: (translatedText: string) => void;
  /** Called when user toggles back to original text */
  onRestored?: () => void;
  /** Optional additional CSS classes */
  className?: string;
}

export function TranslateIcon({
  text,
  onTranslated,
  onRestored,
  className,
}: TranslateIconProps) {
  const [detectedLang, setDetectedLang] = useState<LanguageInfo | null>(null);
  const [translationState, setTranslationState] = useState<TranslationState>('idle');
  const [translatedText, setTranslatedText] = useState<string | null>(null);

  // Detect language on mount and when text changes
  useEffect(() => {
    const result = detectLanguage(text);
    setDetectedLang(result);
    // Reset translation state when text changes
    setTranslationState('idle');
    setTranslatedText(null);
  }, [text]);

  const handleClick = useCallback(async () => {
    if (!detectedLang || detectedLang.isEnglish) return;

    // Toggle back to original if already translated
    if (translationState === 'translated') {
      setTranslationState('idle');
      onRestored?.();
      return;
    }

    // If we have cached translation, use it
    if (translatedText && (translationState === 'idle' || translationState === 'error')) {
      setTranslationState('translated');
      onTranslated?.(translatedText);
      return;
    }

    // Fetch translation from API
    setTranslationState('loading');
    try {
      const result = await translateText({
        text,
        sourceLanguage: detectedLang.code,
        targetLanguage: 'en',
      });
      setTranslatedText(result.translatedText);
      setTranslationState('translated');
      onTranslated?.(result.translatedText);
    } catch (err) {
      setTranslationState('error');
      const message =
        err instanceof Error ? err.message : 'Translation failed — please try again.';
      toast({
        title: 'Translation failed',
        description: message,
        variant: 'destructive',
      });
    }
  }, [detectedLang, translationState, translatedText, text, onTranslated, onRestored]);

  // Don't render if English, undetermined, empty, or too short (US2)
  if (!detectedLang || detectedLang.isEnglish) {
    return null;
  }

  const tooltipText =
    translationState === 'loading'
      ? 'Translating...'
      : translationState === 'translated'
        ? `Show original (${detectedLang.name})`
        : `Translate from ${detectedLang.name}`;

  const isLoading = translationState === 'loading';

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={handleClick}
            disabled={isLoading}
            aria-label={tooltipText}
            className={cn(
              'inline-flex items-center justify-center rounded-full border w-5 h-5 transition-colors flex-shrink-0',
              'border-[#444791] text-[#444791] hover:bg-[#444791]/10',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              translationState === 'translated' && 'bg-[#444791] text-white hover:bg-[#444791]/90',
              translationState === 'error' && 'border-destructive text-destructive hover:bg-destructive/10',
              className,
            )}
          >
            {isLoading ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Globe className="w-3 h-3" />
            )}
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{tooltipText}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
