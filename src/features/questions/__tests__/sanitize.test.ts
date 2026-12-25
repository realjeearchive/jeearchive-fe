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

  it("drops event handlers but keeps style and class", () => {
    const clean = sanitizeHtml('<p style="color:red" class="x" onclick="alert(1)">text</p>');
    expect(clean).toContain('style="color:red"');
    expect(clean).toContain('class="x"');
    expect(clean).not.toContain("onclick");
  });

  it("keeps the table formatting real questions use", () => {
    const html =
      '<table class="tg" border="1" cellpadding="4" style="table-layout:fixed;width:300px">' +
      '<colgroup><col style="width:120px"></colgroup>' +
      '<tbody><tr><td style="border:1px solid #000;padding:4px">a</td></tr></tbody></table>';
    const clean = sanitizeHtml(html);
    expect(clean).toContain('border="1"');
    expect(clean).toContain('cellpadding="4"');
    expect(clean).toContain('<col style="width:120px">');
    expect(clean).toContain("border:1px solid #000");
    expect(clean).toContain("table-layout:fixed");
  });

  it("keeps headings, rules, code, lazy images and MathJax SVG", () => {
    const clean = sanitizeHtml(
      '<h3>Q</h3><hr><pre><code>x=1</code></pre><img src="https://images.jeearchive.com/a.png" alt="" loading="lazy">' +
        '<mjx-container jax="SVG"><svg focusable="false" viewBox="0 0 10 10"><g><path d="M0 0L1 1"></path></g></svg>' +
        '<mathml style="display:none"><math><mi>x</mi></math></mathml></mjx-container>'
    );
    for (const part of ["<h3>", "<hr>", "<pre>", "<code>", 'loading="lazy"', "<svg", "<path", 'd="M0 0L1 1"', '<mathml style="display:none">', "<math"]) {
      expect(clean).toContain(part);
    }
  });

  it("removes style blocks, forms, frames and javascript: links", () => {
    const clean = sanitizeHtml(
      '<style>body{display:none}</style><form action="https://x"><input name="p"></form>' +
        '<iframe src="https://x"></iframe><a href="javascript:alert(1)">x</a>' +
        '<svg><a xlink:href="javascript:alert(1)"><text>y</text></a></svg><mathml onmouseover="x()">m</mathml>'
    );
    for (const bad of ["<style", "<form", "<input", "<iframe", "javascript:", "onmouseover"]) {
      expect(clean).not.toContain(bad);
    }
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
