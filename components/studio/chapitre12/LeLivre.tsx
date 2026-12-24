"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { recit } from "../chapitre03/recit";
import { LivreScene, TEMPS_LIVRE } from "./LivreScene";

gsap.registerPlugin(useGSAP);

/** Le livre se rembobine, de la page 71 à la couverture. */
export function LeLivre() {
  const root = useRef<HTMLElement>(null);
  const { ferme, phrase, fin } = TEMPS_LIVRE;
  useGSAP(
    () => {
      if (!root.current) return;
      const { line, say } = recit(root.current, fin);
      line.to(".lv-num", { autoAlpha: 0, duration: 0.16 }, ferme);
      say(".lv-0", phrase, fin);
    },
    { scope: root },
  );
  return (
    <section className="lv" ref={root}>
      <div className="pp-stage lv-stage" data-temps="0" data-fin={fin}>
        <LivreScene />
        <p className="lv-num" aria-hidden="true">
          <span>70</span>
          <span>71</span>
        </p>
        <p className="pp-say lv-0">Voilà comment je l&apos;ai fait.</p>
      </div>
    </section>
  );
}
