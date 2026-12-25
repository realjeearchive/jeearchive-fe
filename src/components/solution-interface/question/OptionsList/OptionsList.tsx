"use client";

import React, { useMemo } from "react";
import styles from "./OptionsList.module.css";
import { FiCheck } from "react-icons/fi";
import parse, { DOMNode, Element, HTMLReactParserOptions } from "html-react-parser";
import Latex from "@/components/testPlayer/Latex/Latex";
import { sanitizeHtml } from "@/features/questions/sanitize";

interface Option {
  id: string;
  text: string;
  percentage?: number;
  imageUrl?: string | null;
}

interface OptionsListProps {
  options: Option[];
  correctAnswer: string[];
  userAnswer?: string[] | null;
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
            alt={alt || "Option related image"}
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

export const OptionsList = React.memo(({
  options,
  correctAnswer,
  userAnswer,
}: OptionsListProps) => {
  const parsedTexts = useMemo(
    () => options.map((opt) => (opt.text ? parse(sanitizeHtml(opt.text), parserOptions) : null)),
    [options]
  );

  return (
    <fieldset className={styles.grid} aria-label="Answer options">
      {options.map((opt, index) => {
        const isCorrect = correctAnswer.includes(opt.id);
        const isUserSelected = userAnswer ? userAnswer.includes(opt.id) : false;

        let cardClass = styles.optionCard;
        if (isCorrect) cardClass += ` ${styles.correct}`;
        else if (isUserSelected && !isCorrect) cardClass += ` ${styles.wrong}`;

        return (
          <div
            key={opt.id}
            className={cardClass}
            aria-label={`Option ${opt.id}${isCorrect ? " - Correct answer" : ""}${isUserSelected && !isCorrect ? " - Your answer" : ""}`}
          >
            {isCorrect && (
              <div className={styles.correctBadge}>
                Correct
                <span className={styles.tickCircle} aria-hidden="true">
                  <FiCheck size={10} strokeWidth={4} />
                </span>
              </div>
            )}

            <div className={styles.labelCircle} aria-hidden="true">
              {opt.id}
            </div>

            <div className={styles.contentWrapper}>
              <div className={styles.text}>
                {parsedTexts[index]}
              </div>

              {opt.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={opt.imageUrl} alt={`Option ${opt.id}`} className={styles.parsedImage} loading="lazy" decoding="async" />
              )}

              {opt.percentage && (
                <span className={styles.statsText}>
                  {opt.percentage}% marked this
                </span>
              )}
            </div>

            {isUserSelected && (
              <span
                className={`${styles.userMarkedLabel} ${isCorrect ? styles.textGreen : styles.textRed}`}
                role="status"
              >
                You marked this
              </span>
            )}
          </div>
        );
      })}
    </fieldset>
  );
});
OptionsList.displayName = "OptionsList";
