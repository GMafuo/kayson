"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { recit } from "../chapitre03/recit";
import { TEMPS_TOIT, ToitScene } from "./ToitScene";

gsap.registerPlugin(useGSAP);

/** La montée jusqu'au toit. La phrase du morceau est coupée en trois : ce sont les fenêtres qui disent « je t'aime ». */
export function Rooftop() {
  const root = useRef<HTMLElement>(null);
  const { silence, dit, fin } = TEMPS_TOIT;
  useGSAP(
    () => {
      if (!root.current) return;
      const { say } = recit(root.current, fin);
      say(".ro-0", silence - 0.1, fin);
      say(".ro-1", dit, fin);
    },
    { scope: root },
  );
  return (
    <section className="ro" ref={root}>
      <div className="pp-stage ro-stage" data-temps="0" data-fin={fin}>
        <ToitScene />
        <p className="ro-titre" aria-hidden="true">
          Rooftop
        </p>
        <p className="pp-say ro-0">On s&apos;est dit</p>
        <p className="pp-say ro-1">sur le rooftop</p>
        <p className="pp-hint">Monte</p>
      </div>
    </section>
  );
}
