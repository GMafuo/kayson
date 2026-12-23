"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { recit } from "../chapitre03/recit";
import { TEMPS_VOL, VolScene } from "./VolScene";

gsap.registerPlugin(useGSAP);

/** L'avion va se poser, la piste chavire, et il n'y a plus d'atterrissage. */
export function Atterrissage() {
  const root = useRef<HTMLElement>(null);
  const { avec, chavire, plus, fin } = TEMPS_VOL;
  useGSAP(
    () => {
      if (!root.current) return;
      const { say } = recit(root.current, fin);
      say(".at-0", avec, chavire - 0.15);
      say(".at-1", chavire, plus - 0.45);
      say(".at-2", plus, fin);
    },
    { scope: root },
  );
  return (
    <section className="at" ref={root}>
      <div className="pp-stage at-stage" data-temps="0" data-fin={fin}>
        <VolScene />
        <p className="at-titre" aria-hidden="true">
          Atterris<br />sage
        </p>
        <p className="pp-say at-0"><b>Avec toi</b></p>
        <p className="pp-say at-1"><b>tout chavire,</b></p>
        <p className="pp-say at-2"><b>y a plus d&apos;atterrissage</b></p>
        <p className="pp-hint"><b>Descends</b></p>
      </div>
    </section>
  );
}
