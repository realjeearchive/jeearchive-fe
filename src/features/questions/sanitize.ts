import DOMPurify from "dompurify";

const ALLOWED_TAGS = ["p","br","span","div","b","strong","i","em","u","sub","sup","img","table","thead","tbody","tr","td","th","ul","ol","li","center"];
const ALLOWED_ATTR = ["src","alt","width","height","colspan","rowspan","align"];

export function sanitizeHtml(html: string | null | undefined): string {
  if (!html) return "";
  if (typeof window === "undefined") return html; // all callers are client components; server never renders these
  return DOMPurify.sanitize(html, { ALLOWED_TAGS, ALLOWED_ATTR, ALLOW_DATA_ATTR: false });
}

export function htmlToText(html: string | null | undefined): string {
  if (!html) return "";
  if (typeof window === "undefined") return html.replace(/<[^>]*>/g, " ");
  const doc = new DOMParser().parseFromString(html.replace(/<br\s*\/?>/gi, " ").replace(/<\/(p|div|li)>/gi, " "), "text/html");
  return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
}
