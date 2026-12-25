"use client";

import React, { useMemo, useState } from "react";
import styles from "./SolutionContent.module.css";
import parse, { DOMNode, Element, HTMLReactParserOptions } from "html-react-parser";
import Latex from "@/components/testPlayer/Latex/Latex";
import { sanitizeHtml } from "@/features/questions/sanitize";

interface SolutionContentProps {
  solutionText: string;
  videoUrl?: string | null;
  images?: string[];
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

export const SolutionContent = React.memo(({
  solutionText,
  videoUrl,
  images,
}: SolutionContentProps) => {
  const [showVideo, setShowVideo] = useState(false);

  const parsedContent = useMemo(
    () => (solutionText ? parse(sanitizeHtml(solutionText), parserOptions) : null),
    [solutionText]
  );

  return (
    <section
      className={styles.container}
      id="detailed-solution-section"
      aria-label="Detailed solution"
    >
      <div className={styles.header}>
        <h2 className={styles.title}>Detailed Solution</h2>

        {videoUrl && (
          <button
            className={styles.videoBadge}
            onClick={() => setShowVideo(!showVideo)}
            aria-expanded={showVideo}
            aria-label={showVideo ? "Hide solution video" : "Watch solution video"}
          >
            {showVideo ? "Hide Video" : "Watch Video"}
          </button>
        )}
      </div>

      <div className={styles.body}>
        {parsedContent}
        {images && images.length > 0 && (
          <div className={styles.imageGrid}>
            {images.map((src, idx) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={idx} src={src} alt={`Solution diagram ${idx + 1}`} className={styles.parsedImage} loading="lazy" decoding="async" />
            ))}
          </div>
        )}
      </div>

      {showVideo && videoUrl && (
        <div className={styles.videoWrapper}>
          <iframe
            src={videoUrl}
            title="Solution video explanation"
            allowFullScreen
          />
        </div>
      )}
    </section>
  );
});
SolutionContent.displayName = "SolutionContent";
