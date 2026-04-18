import { useState } from 'react';
import { TranslateIcon } from './TranslateIcon';

interface TranslatableTextProps {
  /** Original text to display and potentially translate */
  text: string;
  /** CSS classes for the text element */
  className?: string;
  /** HTML tag to render — defaults to 'p' */
  as?: 'p' | 'span' | 'div';
}

/**
 * Drop-in replacement for <p>{text}</p> that adds inline translation.
 * Renders the text with a TranslateIcon next to it.
 * If the text is English or too short, only the text renders (no icon).
 */
export function TranslatableText({ text, className, as: Tag = 'p' }: TranslatableTextProps) {
  const [displayText, setDisplayText] = useState(text);
  return (
    <div className="flex items-start gap-1">
      <Tag className={className}>{displayText}</Tag>
      <TranslateIcon text={text} onTranslated={setDisplayText} onRestored={() => setDisplayText(text)} />
    </div>
  );
}
