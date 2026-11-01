"use client";

import { useEffect } from "react";
import styles from "./CursorTrail.module.css";

import { useTestPlayerAccessibility } from "@/features/tests/useTestPlayerAccessibility";

export default function CursorTrail() {
  const { cursorSize } = useTestPlayerAccessibility();

  useEffect(() => {
    // At one node per animation frame (~60/s) with a 0.7s fade, ~42 are alive
    // at once - the original trail length. Cap just above that so the trail
    // looks the same while still bounding DOM growth on high-refresh screens.
    const MAX_NODES = 48;
    const nodes: HTMLDivElement[] = [];

    let frame = 0;
    let pendingX = 0;
    let pendingY = 0;

    const spawnNode = () => {
      frame = 0;

      const cursor = document.createElement("div");
      cursor.className = styles.cursorTrail;
      cursor.dataset.size = cursorSize;
      cursor.style.left = `${pendingX}px`;
      cursor.style.top = `${pendingY}px`;

      document.body.appendChild(cursor);
      nodes.push(cursor);
      if (nodes.length > MAX_NODES) nodes.shift()?.remove();

      setTimeout(() => {
        cursor.remove();
        const idx = nodes.indexOf(cursor);
        if (idx !== -1) nodes.splice(idx, 1);
      }, 700);
    };

    const handleMove = (e: MouseEvent) => {
      pendingX = e.clientX;
      pendingY = e.clientY;
      if (frame) return;
      frame = requestAnimationFrame(spawnNode);
    };

    window.addEventListener("mousemove", handleMove);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      if (frame) cancelAnimationFrame(frame);
      nodes.splice(0).forEach((n) => n.remove());
    };
  }, [cursorSize]);

  return null;
}
