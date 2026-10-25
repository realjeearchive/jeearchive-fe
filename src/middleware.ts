import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = ["/dashboard", "/analytics", "/bookmarks", "/profile", "/settings", "/leaderboards", "/help-&-support", "/solutions", "/onboarding", "/chapter-wise-questions", "/previous-year-questions"];

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (!isProtected || req.cookies.has("ja_session")) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = `?redirectTo=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/((?!_next/|api/|images/|fonts/|favicon.ico|icon.png|apple-icon.png|robots.txt|sitemap.xml|og-image.jpeg|google).*)"] };
