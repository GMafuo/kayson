"use client";

import { useEffect, useRef } from "react";

/** Texte dont les mots apparaissent au fil du défilement. */
export function Statement({ children }: { children: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const words = [...element.querySelectorAll<HTMLElement>("span")];

    function update() {
      const height = window.innerHeight;
      for (const word of words) {
        const box = word.getBoundingClientRect();
        const position = box.top + (box.left / window.innerWidth) * box.height;
        const shown = Math.min(1, Math.max(0, (height * 0.92 - position) / (height * 0.3)));
        word.style.opacity = String(0.14 + shown * 0.86);
      }
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <p className="k-statement" ref={ref}>
      {children.split(" ").map((word, index) => (
        <span key={index}>{word} </span>
      ))}
    </p>
  );
}
