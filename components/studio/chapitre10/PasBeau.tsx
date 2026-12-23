"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { recit } from "../chapitre03/recit";
import { FleurScene, TEMPS_FLEUR } from "./FleurScene";

gsap.registerPlugin(useGSAP);

/** La même fleur, grise puis vivante. */
export function PasBeau() {
  const root = useRef<HTMLElement>(null);
  const { eclot, dore, fin } = TEMPS_FLEUR;
  useGSAP(
    () => {
      if (!root.current) return;
      const { line, say } = recit(root.current, fin);
      line.to(".pb-titre", { autoAlpha: 0, duration: 0.35 }, eclot);
      say(".pb-0", dore, fin);
    },
    { scope: root },
  );
  return (
    <section className="pb" ref={root}>
      <div className="pp-stage pb-stage" data-temps="0" data-fin={fin}>
        <p className="pb-titre" aria-hidden="true">
          <span>Pas</span>
          <span>beau</span>
        </p>
        <FleurScene />
        <p className="pp-say pb-0">Puis elle est arrivée.</p>
      </div>
    </section>
  );
}
