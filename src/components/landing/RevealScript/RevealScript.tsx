"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const ANIM = "lp-anim";

/**
 * One IntersectionObserver for the whole page (sheet §4): every element with
 * `data-reveal` gets `data-in` the first time 18% of it is on screen, which
 * lets its `data-rise` children fade up. A data attribute, not a class, so a
 * React re-render never wipes it.
 */
export function RevealScript() {
  const router = useRouter();

  useEffect(() => {
    // Client-side navigation to "/" skips the inline script; repeat its
    // signed-in check here.
    if (document.cookie.includes("ja_session=1")) {
      router.replace("/dashboard");
      return;
    }

    const root = document.documentElement;
    if (!root.classList.contains(ANIM)) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-in", "");
          io.unobserve(e.target);
        }
      },
      { threshold: 0.18 }
    );
    document.querySelectorAll("[data-reveal]:not([data-in])").forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
      // Leaving the page: drop the class so a later client-side visit shows
      // the content straight away instead of waiting for an observer. (Checked
      // a tick later: a Strict Mode remount keeps the page, and the class.)
      setTimeout(() => {
        if (!document.querySelector("[data-landing]")) root.classList.remove(ANIM);
      }, 0);
    };
  }, [router]);

  return null;
}
