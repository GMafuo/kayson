"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { recit } from "../chapitre03/recit";
import { HorlogeScene, TEMPS_HORLOGE } from "./HorlogeScene";

gsap.registerPlugin(useGSAP);

/** Le titre, l'horloge, et une seule phrase en deux temps, de part et d'autre du cadran. */
export function Amsterdam() {
  const root = useRef<HTMLElement>(null);
  const { coeur, fin } = TEMPS_HORLOGE;
  useGSAP(
    () => {
      if (!root.current) return;
      const { line, say } = recit(root.current, fin);
      line.to(".am-titre", { y: () => -window.innerHeight * 0.9, duration: 0.75, ease: "power1.in" }, 0.15);
      say(".am-0", coeur - 0.65, fin);
      say(".am-1", coeur - 0.05, fin);
    },
    { scope: root },
  );
  return (
    <section className="am" ref={root}>
      <div className="pp-stage am-stage" data-temps="0" data-fin={fin}>
        <p className="am-titre" aria-hidden="true">
          Amsterdam
        </p>
        <HorlogeScene />
        <p className="pp-say am-0">À côté d&apos;elle,</p>
        <p className="pp-say am-1">le temps s&apos;arrêtait.</p>
        <p className="pp-hint">Descends</p>
      </div>
    </section>
  );
}
