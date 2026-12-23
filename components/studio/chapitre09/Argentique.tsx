"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { recit } from "../chapitre03/recit";
import { PhotoScene, TEMPS_PHOTO } from "./PhotoScene";

gsap.registerPlugin(useGSAP);

/** On appuie, on attend, et l'image se révèle doucement. */
export function Argentique() {
  const root = useRef<HTMLElement>(null);
  const { flash, attendu, comme, fin } = TEMPS_PHOTO;
  useGSAP(
    () => {
      if (!root.current) return;
      const { line, say } = recit(root.current, fin);
      // Le titre disparaît derrière le flash.
      line.to(".ar-titre", { autoAlpha: 0, duration: 0.04 }, flash - 0.02);
      say(".ar-0", attendu, comme - 0.2);
      say(".ar-1", comme, fin);
    },
    { scope: root },
  );
  return (
    <section className="ar" ref={root}>
      <div className="pp-stage ar-stage" data-temps="0" data-fin={fin}>
        <p className="ar-titre" aria-hidden="true">
          <span>Argen</span>
          <span>tique</span>
        </p>
        <PhotoScene />
        <p className="pp-say ar-0"><b>J&apos;ai attendu pour te voir,</b></p>
        <p className="pp-say ar-1"><b>comme une photo argentique</b></p>
        <p className="pp-hint">Déclenche</p>
      </div>
    </section>
  );
}
