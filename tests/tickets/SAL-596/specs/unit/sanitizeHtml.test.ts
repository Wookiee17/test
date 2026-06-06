// SAL-596 unit tests: email HTML sanitization.
import { describe, it, expect } from "vitest";
import { sanitizeEmailHtml, looksLikeHtml } from "@/utils/sanitizeHtml";

describe("sanitizeEmailHtml", () => {
  it("strips <script> tags", () => {
    const out = sanitizeEmailHtml('<p>hi</p><script>alert(1)</script>');
    expect(out).toContain("hi");
    expect(out.toLowerCase()).not.toContain("<script");
    expect(out).not.toContain("alert(1)");
  });

  it("removes on* event handler attributes", () => {
    const out = sanitizeEmailHtml('<img src="x" onerror="alert(1)">');
    expect(out.toLowerCase()).not.toContain("onerror");
    expect(out).not.toContain("alert(1)");
  });

  it("drops javascript: URLs on links", () => {
    const out = sanitizeEmailHtml('<a href="javascript:alert(1)">click</a>');
    expect(out.toLowerCase()).not.toContain("javascript:");
    expect(out).toContain("click");
  });

  it("strips <iframe> elements", () => {
    const out = sanitizeEmailHtml('<iframe src="https://evil.example"></iframe><p>safe</p>');
    expect(out.toLowerCase()).not.toContain("<iframe");
    expect(out).toContain("safe");
  });

  it("preserves safe formatting tags", () => {
    const out = sanitizeEmailHtml("<strong>bold</strong><ul><li>one</li></ul>");
    expect(out).toContain("<strong>");
    expect(out).toContain("<ul>");
    expect(out).toContain("<li>");
    expect(out).toContain("bold");
  });

  it("keeps http links and forces safe target/rel", () => {
    const out = sanitizeEmailHtml('<a href="https://example.com">site</a>');
    expect(out).toContain('href="https://example.com"');
    expect(out).toContain('target="_blank"');
    expect(out).toContain("noopener");
    expect(out).toContain("noreferrer");
  });

  it("returns empty string for empty input", () => {
    expect(sanitizeEmailHtml("")).toBe("");
  });
});

describe("looksLikeHtml", () => {
  it("detects HTML tags", () => {
    expect(looksLikeHtml("<p>hello</p>")).toBe(true);
    expect(looksLikeHtml("<div>x</div>")).toBe(true);
  });

  it("detects HTML entities", () => {
    expect(looksLikeHtml("a &amp; b")).toBe(true);
  });

  it("returns false for plain text", () => {
    expect(looksLikeHtml("just a plain sentence, no markup")).toBe(false);
    expect(looksLikeHtml("")).toBe(false);
  });
});
