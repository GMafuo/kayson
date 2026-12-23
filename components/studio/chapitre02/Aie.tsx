"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { AieScene, TEMPS } from "./AieScene";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** L'histoire vraie de la page 19 : une patate douce, un annulaire, et pas un pansement à la maison. */
export function Aie() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const stage = root.current?.querySelector<HTMLElement>(".ai-stage");
      if (!stage) return;
      const clock = { at: 0 };
      const line = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: still ? true : 0.4 } });
      line.to(clock, { at: TEMPS.fin, duration: TEMPS.fin, onUpdate: () => stage.setAttribute("data-temps", clock.at.toFixed(4)) }, 0);
      line.to(".ai-title", { y: () => -window.innerHeight * 0.75, duration: 0.8, ease: "power1.in" }, 0.1);
      line.to(".ai-hint", { autoAlpha: 0, duration: 0.2 }, 0);
      const say = (name: string, from: number, to: number) => {
        line.fromTo(name, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.2, ease: "power2.out" }, from);
        if (to < TEMPS.fin) line.to(name, { autoAlpha: 0, y: -26, duration: 0.18, ease: "power1.in" }, to);
      };
      say(".ai-soir", 0.75, 1.75);
      say(".ai-diner", 1.95, 2.95);
      // Le choc : tout l'écran passe à l'orange d'un coup.
      line.set(".ai-flash", { autoAlpha: 1 }, TEMPS.aie);
      line.fromTo(".ai-cri span", { scaleY: 0 }, { scaleY: 1, duration: 0.14, stagger: 0.035, ease: "back.out(2.4)" }, TEMPS.aie);
      line.to(".ai-flash", { clipPath: "inset(0 0 100% 0)", duration: 0.32, ease: "power2.inOut" }, TEMPS.score - 0.3);
      line.fromTo(".ai-score > *", { autoAlpha: 0, scale: 1.25 }, { autoAlpha: 1, scale: 1, duration: 0.16, stagger: 0.3, ease: "power3.out" }, TEMPS.score + 0.12);
      line.to(".ai-score > *", { autoAlpha: 0, duration: 0.16 }, TEMPS.papier - 0.42);
      say(".ai-pas", TEMPS.papier - 0.15, TEMPS.papier + 0.75);
      say(".ai-technique", TEMPS.papier + 0.95, TEMPS.defait - 0.05);
      say(".ai-voisins", TEMPS.defait + 0.1, TEMPS.colle - 0.3);
      say(".ai-coeur", TEMPS.colle - 0.05, TEMPS.fin);
    },
    { scope: root },
  );
  return (
    <section className="ai" ref={root}>
      <div className="ai-stage" data-temps="0">
        <p className="ai-title" aria-hidden="true">PANSEMENT</p>
        <div className="ai-flash">
          <p className="ai-cri" aria-label="Aïe">
            <span>A</span>
            <span>Ï</span>
            <span>E</span>
          </p>
        </div>
        <p className="ai-score">
          <span>
            Patate douce <b>1</b>
          </span>
          <span>
            Kayson <b>0</b>
          </span>
        </p>
        <AieScene />
        <p className="ai-say ai-soir">Un soir, seul dans mon appartement de l&apos;époque.</p>
        <p className="ai-say ai-diner">Je coupe des patates douces pour mon dîner.</p>
        <p className="ai-say ai-pas">Pas le moindre pansement chez moi.</p>
        <p className="ai-say ai-technique">
          Papier toilette et scotch. <small>Une technique révolutionnaire, que je ne recommande à personne&nbsp;!</small>
        </p>
        <p className="ai-say ai-voisins">Les voisins m&apos;ont sauvé.</p>
        <p className="ai-say ai-coeur">
          L&apos;annulaire gauche. <small>Le doigt de l&apos;alliance, celui qu&apos;on dit relié au cœur.</small>
        </p>
        <p className="ai-hint">Descends</p>
      </div>
    </section>
  );
}
