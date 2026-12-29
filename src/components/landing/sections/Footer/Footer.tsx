import Link from "next/link";
import { FiFileText } from "react-icons/fi";
import { footer as c } from "../../content";
import { Button } from "../../primitives/Button/Button";
import s from "./Footer.module.css";

// The page is static, so this is the year it was built; each deploy updates it.
const YEAR = new Date().getFullYear();

type FooterLink = { label: string; href: string; external?: boolean };

function FootLink({ link }: { link: FooterLink }) {
  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={s.ext}>
        {link.label}
      </a>
    );
  }
  if (link.href.startsWith("#")) return <a href={link.href}>{link.label}</a>;
  return <Link href={link.href}>{link.label}</Link>;
}

/**
 * The page's footer (sheet §3.11): Lorain's brand block, four link columns
 * and a base row. Her picture scene under it is left out.
 */
export function Footer() {
  return (
    <footer className={s.ft}>
      <div className={s.in}>
        <div className={s.brand}>
          <Link href="/" className={s.logo}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logo-128.webp" alt="" width={40} height={40} />
            <b>{c.brand}</b>
            <span>{c.tag}</span>
          </Link>
          <p>{c.text}</p>
          <Button href={c.button.href} variant="primary" icon={<FiFileText />} className={s.btn}>
            {c.button.label}
          </Button>
        </div>
        {c.columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <p className={s.title}>{col.title}</p>
            <ul>
              {col.links.map((link) => (
                <li key={link.label}>
                  <FootLink link={link} />
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className={s.base}>
        <span>
          © {YEAR} {c.copyright}
        </span>
        <span>{c.note}</span>
        <a href="#" className={s.top}>
          {c.top} ↑
        </a>
      </div>
    </footer>
  );
}
