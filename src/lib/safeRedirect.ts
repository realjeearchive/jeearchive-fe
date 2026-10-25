export function safeRedirect(target: string | null | undefined, fallback = "/dashboard"): string {
  if (!target) return fallback;
  let decoded = target;
  try { decoded = decodeURIComponent(target); } catch { return fallback; }
  if (!decoded.startsWith("/") || decoded.startsWith("//") || decoded.startsWith("/\\") || decoded.includes("://")) return fallback;
  return decoded;
}
