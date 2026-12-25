import DOMPurify from "dompurify";

// Question, option and solution HTML is written by admins and uses real
// formatting: tables with inline borders and <col> widths, headings, <hr>,
// <pre>/<code>, inline style and class, lazy-loaded images, and a few
// pre-rendered MathJax SVG/MathML formulas. So this keeps DOMPurify's own
// default allowlist (HTML + SVG + MathML, XSS-safe: no scripts, no event
// handlers, no javascript: URLs) and only removes what question content never
// needs: <style> blocks (they would restyle the whole page) and form controls.
// MathJax's wrapper tags are kept so its hidden (display:none) text
// alternatives stay hidden instead of showing next to the formula.
const CONFIG = {
  USE_PROFILES: { html: true, svg: true, mathMl: true },
  ADD_TAGS: ["mjx-container", "mathml", "mathmlword", "asciimath"],
  ADD_ATTR: ["jax", "focusable"],
  FORBID_TAGS: ["style", "form", "input", "button", "textarea", "select", "option"],
  ALLOW_DATA_ATTR: false,
};

export function sanitizeHtml(html: string | null | undefined): string {
  if (!html) return "";
  if (typeof window === "undefined") return html; // all callers are client components; server never renders these
  return DOMPurify.sanitize(html, CONFIG);
}

export function htmlToText(html: string | null | undefined): string {
  if (!html) return "";
  if (typeof window === "undefined") return html.replace(/<[^>]*>/g, " ");
  const doc = new DOMParser().parseFromString(html.replace(/<br\s*\/?>/gi, " ").replace(/<\/(p|div|li)>/gi, " "), "text/html");
  return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
}
