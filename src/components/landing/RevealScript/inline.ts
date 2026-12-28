// Runs while the HTML is still being parsed, before the first paint:
// 1. A signed-in visitor (the ja_session hint cookie) goes straight to the
//    dashboard, so the page itself can stay a static file.
// 2. When motion is allowed, `lp-anim` on <html> arms the scroll reveal. The
//    hidden state only exists under that class, so without JavaScript (or
//    with reduced motion) everything is simply visible.
export const revealInline = `(function(){try{if(document.cookie.indexOf("ja_session=1")>-1){location.replace("/dashboard");return}}catch(e){}if(!("IntersectionObserver"in window)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;document.documentElement.classList.add("lp-anim")})();`;
