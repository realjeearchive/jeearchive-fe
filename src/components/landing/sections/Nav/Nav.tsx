"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "../../primitives/Button/Button";
import { nav } from "../../content";
import styles from "./Nav.module.css";

/** Past this many pixels of scroll the bar turns into the floating pill. */
const PILL_AFTER = 40;

/**
 * Fixed top bar. At the top of the page it is a wide, see-through row; once
 * the page scrolls it shrinks into a rounded glass pill 12px below the top
 * (and back again near the top). Below 1024px the links move into a panel
 * that opens under the pill.
 */
export function Nav() {
  const [pill, setPill] = useState(false);
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const mark = () => setPill(window.scrollY > PILL_AFTER);
    mark();
    window.addEventListener("scroll", mark, { passive: true });
    return () => window.removeEventListener("scroll", mark);
  }, []);

  // Escape, a tap outside, or widening to the desktop layout closes the menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    wide.addEventListener("change", onWide);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header ref={headerRef} className={[styles.header, (pill || open) && styles.pill].filter(Boolean).join(" ")}>
      <nav className={styles.nav} aria-label="Main">
        <Link href="/" className={styles.brand} onClick={close}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo-128.webp" alt="" width={30} height={30} />
          <span>{nav.brand}</span>
        </Link>

        <ul className={styles.links}>
          {nav.links.map((l) => (
            <li key={l.href}>
              <a href={l.href}>{l.label}</a>
            </li>
          ))}
        </ul>

        <div className={styles.actions}>
          <Link href={nav.signIn.href} className={styles.signIn}>
            {nav.signIn.label}
          </Link>
          <Button href={nav.cta.href} variant="navWhite" className={styles.cta}>
            {nav.cta.label}
          </Button>
          <button
            type="button"
            className={styles.menuButton}
            aria-expanded={open}
            aria-controls="landing-menu"
            aria-label={open ? "Close menu" : "Menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {open ? (
                <>
                  <path d="M6 6l12 12" />
                  <path d="M18 6L6 18" />
                </>
              ) : (
                <>
                  <path d="M4 8h16" />
                  <path d="M4 16h16" />
                </>
              )}
            </svg>
          </button>
        </div>
      </nav>

      {open && (
        <div id="landing-menu" className={styles.panel}>
          <ul>
            {nav.links.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={close}>
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <Link href={nav.signIn.href} onClick={close}>
                {nav.signIn.label}
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
