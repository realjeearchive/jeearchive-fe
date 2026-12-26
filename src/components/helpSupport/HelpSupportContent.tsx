"use client";

import React, { useState } from "react";
import styles from "./HelpSupportContent.module.css";
import {
  FiMail,
  FiMessageCircle,
  FiChevronDown,
  FiSend,
  FiExternalLink,
} from "react-icons/fi";
import { useHelpSupport } from "@/features/helpSupport/useHelpSupport";
import { SUPPORT_EMAIL, DISCORD_URL } from "@/config/contact";
import { Select, SelectTrigger, SelectValue, SelectIcon, SelectContent, SelectItem } from "@/components/ui/Select";

const FAQ_LIST = [
  {
    q: "How do I reset my mock test progress?",
    a: "Each attempt is saved separately; start a fresh attempt from the paper list.",
  },
  {
    q: "Are the PYQs officially from NTA?",
    a: "Yes, all Previous Year Questions are sourced from official JEE Main papers.",
  },
  {
    q: "Can I use the platform on my mobile phone?",
    a: "Absolutely! The dashboard is fully responsive for mobile browsers.",
  },
  {
    q: "How is the percentile calculated?",
    a: "It is calculated based on your score relative to other students in our database.",
  },
];

export default function HelpSupportContent() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [bugDescription, setBugDescription] = useState("");
  const [reportType, setReportType] = useState<"TechnicalGlitch" | "Review">("TechnicalGlitch");

  const { isSubmitting, handleSubmitBugReport } = useHelpSupport();

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const handleEmailClick = () => {
    window.location.href = `mailto:${SUPPORT_EMAIL}`;
  };

  const handleDiscordClick = () => {
    window.open(DISCORD_URL, "_blank", "noopener,noreferrer");
  };

  const handleReportBug = async () => {
    const success = await handleSubmitBugReport(bugDescription, reportType);
    if (success) {
      setBugDescription("");
    }
  };

  return (
    <section className={styles.container} aria-label="Help and support">
      <h1 className={styles.pageTitle}>Help & Support</h1>

      {/* ── Contact ── */}
      <section className={styles.section} aria-label="Contact options">
        <div className={styles.contactGrid}>
          <button
            className={styles.contactCard}
            onClick={handleEmailClick}
            aria-label={`Send email to ${SUPPORT_EMAIL}`}
          >
            <div className={styles.contactIconWrap}>
              <FiMail size={18} aria-hidden="true" />
            </div>
            <div className={styles.contactBody}>
              <span className={styles.contactLabel}>Official Support Email</span>
              <span className={styles.contactValue}>{SUPPORT_EMAIL}</span>
            </div>
            <FiExternalLink size={14} className={styles.contactArrow} aria-hidden="true" />
          </button>

          <button
            className={styles.contactCard}
            onClick={handleDiscordClick}
            aria-label="Join Discord community"
          >
            <div className={styles.contactIconWrap}>
              <FiMessageCircle size={18} aria-hidden="true" />
            </div>
            <div className={styles.contactBody}>
              <span className={styles.contactLabel}>Community Support</span>
              <span className={styles.contactValue}>Discord Community</span>
            </div>
            <FiExternalLink size={14} className={styles.contactArrow} aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className={styles.section} aria-label="Frequently asked questions">
        <h2 className={styles.sectionTitle}>Frequently Asked Questions</h2>
        <div className={styles.card} role="list">
          {FAQ_LIST.map((faq, index) => (
            <div
              key={index}
              className={`${styles.faqRow} ${index < FAQ_LIST.length - 1 ? styles.faqRowBorder : ""}`}
              role="listitem"
            >
              <button
                className={styles.faqTrigger}
                onClick={() => toggleFaq(index)}
                aria-expanded={activeFaq === index}
                aria-controls={`faq-answer-${index}`}
              >
                <div className={styles.faqLeft}>
                  <span className={styles.qBadge} aria-hidden="true">Q</span>
                  <span className={styles.faqQuestion}>{faq.q}</span>
                </div>
                <FiChevronDown
                  className={`${styles.chevron} ${activeFaq === index ? styles.chevronOpen : ""}`}
                  aria-hidden="true"
                />
              </button>

              <div
                id={`faq-answer-${index}`}
                className={`${styles.faqCollapse} ${activeFaq === index ? styles.faqCollapseOpen : ""}`}
                role="region"
                aria-label={`Answer to: ${faq.q}`}
              >
                <div className={styles.faqCollapseInner}>
                  <div className={styles.faqAnswer}>
                    <span className={styles.aBadge} aria-hidden="true">A</span>
                    <p className={styles.faqAnswerText}>{faq.a}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Feedback ── */}
      <section className={styles.section} aria-label="Submit feedback or report bug">
        <h2 className={styles.sectionTitle}>Submit Feedback or Report Bug</h2>
        <div className={styles.card}>

          {/* Type selector */}
          <div className={styles.fieldRow}>
            <span className={styles.fieldLabel}>Type</span>
            <Select
              value={reportType}
              onValueChange={(v) => setReportType(v as "TechnicalGlitch" | "Review")}
            >
              <SelectTrigger className={styles.dropdownToggle} aria-label="Report type">
                <SelectValue>
                  {reportType === "TechnicalGlitch" ? "Technical Glitch" : "Review / Feedback"}
                </SelectValue>
                <SelectIcon>
                  <FiChevronDown className={styles.chevron} aria-hidden="true" />
                </SelectIcon>
              </SelectTrigger>
              <SelectContent className={`${styles.dropdownMenu} app-portal`} align="end" sideOffset={8}>
                <SelectItem value="TechnicalGlitch" className={styles.dropdownItem}>
                  Technical Glitch
                </SelectItem>
                <SelectItem value="Review" className={styles.dropdownItem}>
                  Review / Feedback
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className={styles.rowDivider} aria-hidden="true" />

          {/* Description */}
          <div className={styles.fieldRow}>
            <span className={styles.fieldLabel}>Description</span>
          </div>
          <textarea
            className={styles.textarea}
            placeholder={
              reportType === "TechnicalGlitch"
                ? "Describe the technical issue you encountered..."
                : "Share your thoughts, suggestions, or review..."
            }
            value={bugDescription}
            onChange={(e) => setBugDescription(e.target.value)}
            disabled={isSubmitting}
            maxLength={5000} // the backend's limit
            aria-label="Description"
          />
        </div>

        <div className={styles.actions}>
          <button
            className={styles.submitBtn}
            onClick={handleReportBug}
            disabled={isSubmitting || !bugDescription.trim()}
            aria-label={isSubmitting ? "Submitting report" : "Submit report"}
          >
            <FiSend size={13} aria-hidden="true" />
            {isSubmitting ? "Submitting..." : "Submit Report"}
          </button>
        </div>
      </section>
    </section>
  );
}