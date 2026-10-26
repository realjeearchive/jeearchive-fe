"use client";

import { useState } from "react";
import { useTestEngineStore } from "@/features/tests/testEngineStore";
import styles from "./SectionTabsBar.module.css";
import { BsInfoCircleFill } from "react-icons/bs";
import { SectionStatusPopup } from "../SectionStatusPopup/SectionStatusPopup";

import { useShallow } from "zustand/react/shallow";

export function SectionTabsBar() {
  const { sections, activeSectionId, setActiveSectionId } = useTestEngineStore(
    useShallow((s) => ({
      sections: s.sections,
      activeSectionId: s.activeSectionId,
      setActiveSectionId: s.setActiveSectionId,
    }))
  );

  const [popupInfo, setPopupInfo] = useState<{
    rect: DOMRect;
    sectionId: string;
  } | null>(null);

  const openStatus = (e: React.SyntheticEvent, sectionId: string) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPopupInfo({ rect, sectionId });
  };

  const closeStatus = () => {
    setPopupInfo(null);
  };

  if (!sections || sections.length === 0) return null;

  return (
    <nav className={styles.root} role="tablist" aria-label="Test sections">
      {sections.map((sec) => {
        const isActive = sec.id === activeSectionId;
        const isStatusOpen = popupInfo?.sectionId === sec.id;
        const statusId = `section-status-${sec.id}`;
        return (
          <div key={sec.id} className={styles.tabWrapper}>
            <button
              role="tab"
              aria-selected={isActive}
              className={`${styles.tab} ${isActive ? styles.active : ""}`}
              onClick={() => setActiveSectionId(sec.id)}
            >
              <span className={styles.tabLabel}>{sec.label}</span>
            </button>

            <button
              type="button"
              className={styles.infoIcon}
              onClick={(e) => (isStatusOpen ? closeStatus() : openStatus(e, sec.id))}
              onFocus={(e) => openStatus(e, sec.id)}
              onBlur={closeStatus}
              onMouseEnter={(e) => openStatus(e, sec.id)}
              onMouseLeave={closeStatus}
              aria-label={`Status for ${sec.label}`}
              aria-expanded={isStatusOpen}
              aria-describedby={isStatusOpen ? statusId : undefined}
            >
              <BsInfoCircleFill size={16} aria-hidden="true" />
            </button>
          </div>
        );
      })}

      {popupInfo && (
        <SectionStatusPopup
          id={`section-status-${popupInfo.sectionId}`}
          anchorRect={popupInfo.rect}
          targetSectionId={popupInfo.sectionId}
          onClose={closeStatus}
        />
      )}
    </nav>
  );
}