"use client";

import React, { useMemo } from "react";
import styles from "./SolutionContent.module.css";
import parse, { DOMNode, Element, HTMLReactParserOptions } from "html-react-parser";
import Latex from "@/components/testPlayer/Latex/Latex";
import { sanitizeHtml } from "@/features/questions/sanitize";

interface SolutionContentProps {
  solutionText: string;
  isVisible: boolean;
}

const parserOptions: HTMLReactParserOptions = {
  replace: (domNode: DOMNode) => {
    if (domNode.type === "text") {
      if (domNode.data && domNode.data.trim() !== "") {
        return <Latex>{domNode.data}</Latex>;
      }
    }

    if (domNode.type === "tag") {
      const element = domNode as Element;
      if (element.name === "img") {
        const { src, alt, width, height } = element.attribs;
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt || "Solution diagram or figure"}
            width={width}
            height={height}
            className={styles.parsedImage}
            loading="lazy"
            decoding="async"
          />
        );
      }
    }
  },
};

export const SolutionContent = React.memo(({ solutionText, isVisible }: SolutionContentProps) => {
  const parsedContent = useMemo(
    () => (solutionText ? parse(sanitizeHtml(solutionText), parserOptions) : null),
    [solutionText]
  );

  if (!isVisible) return null;

  return (
    <section className={styles.container} id="detailed-solution-section" aria-label="Detailed solution">
      <div className={styles.header}>
        <h2 className={styles.title}>Detailed Solution</h2>
      </div>

      <div className={styles.body}>{parsedContent}</div>
    </section>
  );
});
SolutionContent.displayName = "SolutionContent";
