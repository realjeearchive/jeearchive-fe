"use client";

import React, { useMemo } from "react";
import styles from "./QuestionText.module.css";
import parse, { DOMNode, Element, HTMLReactParserOptions } from "html-react-parser";
import Latex from "@/components/testPlayer/Latex/Latex";
import { sanitizeHtml } from "@/features/questions/sanitize";

interface QuestionTextProps {
  content: string;
  hasImage?: boolean;
  imageUrl?: string;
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
            alt={alt || "Question diagram or figure"}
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

export const QuestionText = React.memo(({ content, hasImage, imageUrl }: QuestionTextProps) => {
  const parsedContent = useMemo(
    () => (content ? parse(sanitizeHtml(content), parserOptions) : null),
    [content]
  );

  return (
    <div className={styles.container}>
      <div className={styles.htmlContent}>{parsedContent}</div>

      {hasImage && imageUrl && (
        <div className={styles.imageWrapper}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt="Question diagram"
            className={styles.parsedImage}
            loading="lazy"
            decoding="async"
          />
        </div>
      )}
    </div>
  );
});
QuestionText.displayName = "QuestionText";