"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { recit } from "../chapitre03/recit";
import { MainsScene, TEMPS_MAINS } from "./MainsScene";

gsap.registerPlugin(useGSAP);

/** Les mains étouffent le mot, puis le lâchent une par une. Pas d'autre texte. */
export function Mains() {
  const root = useRef<HTMLElement>(null);
  const { serre, lache, fin } = TEMPS_MAINS;
  useGSAP(
    () => {
      if (!root.current) return;
      const { line } = recit(root.current, fin);
      line.to(".ma-mot", { scaleX: 0.72, scaleY: 0.66, duration: serre - 0.5, ease: "power1.in" }, 0.5);
      line.to(".ma-mot", { scaleX: 1.04, scaleY: 1.3, duration: fin - lache - 0.25, ease: "power1.inOut" }, lache + 0.25);
      line.to(".ma-lueur", { opacity: 0.7, duration: serre - 0.5 }, 0.5);
      line.to(".ma-lueur", { opacity: 1, duration: fin - lache - 0.25 }, lache + 0.25);
    },
    { scope: root },
  );
  return (
    <section className="ma" ref={root}>
      <div className="pp-stage ma-stage" data-temps="0" data-fin={fin}>
        <div className="ma-lueur" />
        <p className="pp-mot ma-mot" aria-hidden="true">
          ROUGE
        </p>
        <MainsScene />
      </div>
    </section>
  );
}
