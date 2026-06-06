// SAL-596: HTML sanitization for rendering untrusted external email bodies.
// Email content comes from external senders and is the highest XSS-risk content
// in the app, so it MUST be sanitized before any dangerouslySetInnerHTML render.
import DOMPurify from "dompurify";

// Allowlist tuned for email bodies: common formatting + links/images + tables.
// Anything not listed (script, iframe, object, embed, style, event handlers,
// javascript: URLs) is stripped by DOMPurify.
const EMAIL_ALLOWED_TAGS = [
  "a", "b", "i", "em", "strong", "u", "s", "small", "sub", "sup",
  "p", "br", "hr", "div", "span", "pre", "code", "blockquote",
  "ul", "ol", "li", "dl", "dt", "dd",
  "h1", "h2", "h3", "h4", "h5", "h6",
  "table", "thead", "tbody", "tfoot", "tr", "td", "th", "caption", "colgroup", "col",
  "img", "figure", "figcaption",
];

const EMAIL_ALLOWED_ATTR = [
  "href", "title", "alt", "src", "width", "height",
  "align", "valign", "colspan", "rowspan", "dir", "lang",
];

let hookRegistered = false;

// Force external links to open safely (new tab, no opener access).
function registerLinkHook(): void {
  if (hookRegistered) return;
  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName === "A" && node.hasAttribute("href")) {
      node.setAttribute("target", "_blank");
      node.setAttribute("rel", "noopener noreferrer");
    }
  });
  hookRegistered = true;
}

/**
 * Sanitize an untrusted email HTML body into safe markup for inline rendering.
 * Strips scripts, iframes, event handlers, and javascript: URLs; forces links
 * to open in a new tab with rel="noopener noreferrer".
 */
export function sanitizeEmailHtml(dirty: string): string {
  if (!dirty) return "";
  registerLinkHook();
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: EMAIL_ALLOWED_TAGS,
    ALLOWED_ATTR: EMAIL_ALLOWED_ATTR,
    // Block javascript:/data: style URIs except safe image data URIs.
    ALLOW_DATA_ATTR: false,
    FORBID_TAGS: ["script", "iframe", "object", "embed", "style", "form", "input"],
    FORBID_ATTR: ["style", "onerror", "onload", "onclick"],
  });
}

/**
 * Heuristic: does this string contain HTML markup? Drives the choice between
 * sanitized-HTML rendering and plain-text (whitespace-pre-wrap) rendering.
 */
export function looksLikeHtml(s: string): boolean {
  if (!s) return false;
  return /<([a-z][a-z0-9]*)\b[^>]*>/i.test(s) || /&[a-z]+;/i.test(s);
}
