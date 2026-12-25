"use client";

import React, { useMemo } from "react";
import styles from "./OptionsList.module.css";
import { FiCheck } from "react-icons/fi";
import parse, { DOMNode, Element, HTMLReactParserOptions } from "html-react-parser";
import Latex from "@/components/testPlayer/Latex/Latex";
import { sanitizeHtml } from "@/features/questions/sanitize";

export interface Option {
  id: string;
  text: string;
  percentage?: number;
  imageUrl?: string | null;
}

interface OptionsListProps {
  options: Option[];
  selectedOptionId?: string | string[] | null;
  onOptionSelect?: (id: string) => void;
  isSubmitted?: boolean;
  correctAnswer?: string | string[];
  isMultiSelect?: boolean;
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
  selectedOptionId,
  onOptionSelect,
  isSubmitted = false,
  correctAnswer,
  isMultiSelect = false,
}: OptionsListProps) => {
  const groupName = React.useId();

  const handleSelect = (id: string) => {
    if (!isSubmitted && onOptionSelect) {
      onOptionSelect(id);
    }
  };

  const parsedTexts = useMemo(
    () => options.map((opt) => (opt.text ? parse(sanitizeHtml(opt.text), parserOptions) : null)),
    [options]
  );

  return (
    <fieldset className={styles.grid}>
      <legend className="sr-only">
        {isMultiSelect ? "Select all correct options" : "Select the correct option"}
      </legend>
      {options.map((opt, index) => {
        const isSelected = Array.isArray(selectedOptionId)
          ? selectedOptionId.includes(opt.id)
          : opt.id === selectedOptionId;

        const isCorrect = Array.isArray(correctAnswer)
          ? correctAnswer.includes(opt.id)
          : opt.id === correctAnswer;

        let cardClass = styles.optionCard;

        if (isSubmitted) {
          if (isCorrect) {
            cardClass += ` ${styles.correct}`;
          } else if (isSelected && !isCorrect) {
            cardClass += ` ${styles.wrong}`;
          } else if (isSelected && isCorrect) {
            cardClass += ` ${styles.correct}`;
          } else {
            cardClass += ` ${styles.disabled}`;
          }
        } else {
          if (isSelected) {
            cardClass += ` ${styles.selected}`;
          }
        }

        return (
          <label
            key={opt.id}
            className={cardClass}
            aria-label={`Option ${opt.id}${isSubmitted && isCorrect ? " - Correct answer" : ""}${isSubmitted && isSelected && !isCorrect ? " - Your answer" : ""}`}
          >
            <input
              type={isMultiSelect ? "checkbox" : "radio"}
              name={groupName}
              value={opt.id}
              checked={isSelected}
              disabled={isSubmitted}
              onChange={() => handleSelect(opt.id)}
              className="sr-only"
            />

            {isSubmitted && isCorrect && (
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
            </div>

            {isSubmitted && isSelected && (
              <span
                className={`${styles.userMarkedLabel} ${isCorrect ? styles.textGreen : styles.textRed}`}
                role="status"
              >
                {isCorrect ? "You got it right!" : "You marked this"}
              </span>
            )}
          </label>
        );
      })}
    </fieldset>
  );
});
OptionsList.displayName = "OptionsList";