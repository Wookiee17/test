/**
 * Utility functions for markdown detection and handling
 */

/**
 * Checks if a string contains markdown formatting
 * @param text The text to check for markdown
 * @returns boolean indicating if markdown was detected
 */
export const containsMarkdown = (text: string): boolean => {
  // Check for common markdown patterns
  const markdownPatterns = [
    /\*\*(.*?)\*\*/,  // Bold: **text**
    /\*(.*?)\*/,      // Italic: *text*
    /\[.*?\]\(.*?\)/, // Links: [text](url)
    /^#+\s/m,         // Headers: # Heading
    /^[-*+]\s/m,      // List items: - item or * item or + item
    /^\d+\.\s/m,      // Numbered lists: 1. item
    /^>\s/m,          // Blockquotes: > quote
    /`.*?`/,          // Inline code: `code`
    /```[\s\S]*?```/, // Code blocks: ```code```
    /^---$/m,         // Horizontal rule: ---
    /\|\s*.*\s*\|/    // Tables: | column |
  ];
  
  return markdownPatterns.some(pattern => pattern.test(text));
};
