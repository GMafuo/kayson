"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { recit } from "../chapitre03/recit";
import { BandageScene, TEMPS_BANDAGE } from "./BandageScene";

gsap.registerPlugin(useGSAP);

/** Le titre, la tête bandée, et une seule phrase en deux temps. */
export function DisMoiTout() {
  const root = useRef<HTMLElement>(null);
  const { defait, onde } = TEMPS_BANDAGE;
  useGSAP(
    () => {
      if (!root.current) return;
      const { line, say } = recit(root.current, TEMPS_BANDAGE.fin);
      line.to(".dm-titre", { y: () => -window.innerHeight * 0.9, duration: 0.75, ease: "power1.in" }, 0.15);
      say(".dm-0", defait + 0.9, TEMPS_BANDAGE.fin);
      say(".dm-1", onde + 0.15, TEMPS_BANDAGE.fin);
    },
    { scope: root },
  );
  return (
    <section className="dm" ref={root}>
      <div className="pp-stage dm-stage" data-temps="0" data-fin={TEMPS_BANDAGE.fin}>
        <p className="dm-titre" aria-hidden="true">
          Dis-moi tout
        </p>
        <BandageScene />
        <p className="pp-say dm-0">Même si ça sort</p>
        <p className="pp-say dm-1">dans le désordre.</p>
        <p className="pp-hint">Descends</p>
      </div>
    </section>
  );
}
