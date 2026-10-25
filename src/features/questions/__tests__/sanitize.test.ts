import { describe, expect, it } from "vitest";
import { sanitizeHtml, htmlToText } from "../sanitize";

describe("sanitizeHtml", () => {
  it("strips script tags and dangerous event handler attributes but keeps safe markup", () => {
    const dirty = '<img src=x onerror=alert(1)><script>alert(2)</script><p>ok</p>';
    const clean = sanitizeHtml(dirty);
    expect(clean).not.toContain("onerror");
    expect(clean).not.toContain("<script");
    expect(clean).toContain("<p>ok</p>");
  });

  it("returns an empty string for null/undefined input", () => {
    expect(sanitizeHtml(null)).toBe("");
    expect(sanitizeHtml(undefined)).toBe("");
  });

  it("drops disallowed attributes like style and class", () => {
    const clean = sanitizeHtml('<p style="color:red" class="x" onclick="alert(1)">text</p>');
    expect(clean).not.toContain("style=");
    expect(clean).not.toContain("onclick");
  });
});

describe("htmlToText", () => {
  it("strips tags and collapses whitespace without executing content", () => {
    expect(htmlToText("<p>Hello</p><p>World</p>")).toBe("Hello World");
    expect(htmlToText('<img src=x onerror=alert(1)>')).toBe("");
  });

  it("returns an empty string for null/undefined input", () => {
    expect(htmlToText(null)).toBe("");
  });
});
