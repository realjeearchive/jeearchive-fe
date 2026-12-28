import katex from "katex";

const escape = (t: string) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Turns "text $tex$ text" into HTML on the server, so the visitor's browser
 * never downloads the KaTeX script (only its stylesheet and fonts).
 */
export function renderTeX(source: string): string {
  return source
    .split(/(\$[^$]+\$)/g)
    .map((part) =>
      part.length > 2 && part.startsWith("$") && part.endsWith("$")
        ? katex.renderToString(part.slice(1, -1), { throwOnError: false, output: "html" })
        : escape(part)
    )
    .join("");
}
