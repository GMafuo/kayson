"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { Mot } from "./Mot";
import { recit } from "./recit";
import { RingScene, TEMPS } from "./RingScene";

gsap.registerPlugin(useGSAP);

/** L'amour ressemble parfois à un combat : un ring, deux silhouettes, et la garde qui tombe. */
export function Ring() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (!root.current) return;
      const { line, say } = recit(root.current, TEMPS.fin);
      line.to(".ri-titre", { y: () => -window.innerHeight * 1.1, duration: 0.8, ease: "power1.in" }, 0.15);
      say(".ri-combat", 0.75, 1.6);
      say(".ri-observe", 1.8, 2.5);
      say(".ri-apprend", 2.7, TEMPS.jab + 0.1);
      say(".ri-faille", TEMPS.reponse - 0.35, TEMPS.baisse - 0.15);
      say(".ri-garde", TEMPS.baisse + 0.05, TEMPS.enlace - 0.2);
      say(".ri-points", TEMPS.enlace + 0.05, TEMPS.enlace + 1.15);
      say(".ri-reste", TEMPS.enlace + 1.35, TEMPS.fin);
    },
    { scope: root },
  );
  return (
    <section className="ri" ref={root}>
      <div className="pp-stage ri-stage" data-temps="0">
        <div className="ri-titre">
          <Mot />
          <Mot />
        </div>
        <RingScene />
        <p className="pp-say ri-combat">L&apos;amour ressemble parfois à un combat.</p>
        <p className="pp-say ri-observe">On s&apos;observe, on se tourne autour,</p>
        <p className="pp-say ri-apprend">on apprend l&apos;autre.</p>
        <p className="pp-say ri-faille">
          Sur un ring, montrer sa faille, c&apos;est perdre. <span>En amour, c&apos;est l&apos;inverse.</span>
        </p>
        <p className="pp-say ri-garde">J&apos;ai baissé la garde.</p>
        <p className="pp-say ri-points">Ici, personne ne compte les points.</p>
        <p className="pp-say ri-reste">Il reste juste un cœur qui bat.</p>
        <p className="pp-hint">Descends</p>
      </div>
    </section>
  );
}
