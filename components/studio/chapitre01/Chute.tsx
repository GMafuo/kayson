"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { Decor } from "./Decor";
import { Mains } from "./Mains";
import { Silhouette } from "./Silhouette";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Ce que Kayson laisse derrière lui, dans l'ordre du livre.
// size : proximité. Plus c'est près, plus c'est grand et plus ça file vite.
const falling = [
  { text: "J'ai tout quitté pour la musique", size: 1, side: "left", at: 0.9 },
  { text: "mes études", size: 1.75, side: "right", at: 1.75 },
  { text: "mon alternance", size: 1.4, side: "left", at: 2.5 },
  { text: "Pas de plan B", size: 2.1, side: "left", at: 3.35 },
  { text: "Pas de filet", size: 2.3, side: "right", at: 4.25 },
  { text: "Juste une idée en tête, presque naïve", size: 1, side: "left", at: 5.2 },
  { text: "Ça va marcher", size: 2.2, side: "right", at: 6 },
] as const;

export function Chute() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const stage = root.current?.querySelector<HTMLElement>(".ch-stage");
      if (!stage) return;

      const stretch = gsap.quickTo(stage, "--stretch", { duration: 0.35, ease: "power2.out" });
      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          scrub: still ? true : 0.5,
          // Les mots s'étirent avec la vitesse de la chute.
          onUpdate: (self) => {
            if (still) return;
            stretch(1 + Math.min(0.7, Math.abs(self.getVelocity()) / 4200));
          },
        },
      });

      gsap.utils.toArray<HTMLElement>(".ch-title span").forEach((line, index) => {
        timeline.to(line, { yPercent: -420 - index * 60, duration: 1.5 - index * 0.12, ease: "power1.in" }, 0.1 + index * 0.14);
      });
      timeline.to(".ch-hint", { opacity: 0, duration: 0.25 }, 0);

      // Le décor suit le même temps que la chute.
      const world = { at: 0 };
      timeline.to(world, { at: 9.05, duration: 9.05, onUpdate: () => stage.setAttribute("data-monde", world.at.toFixed(4)) }, 0);

      const body = ".ch-body";
      if (!still) {
        // La rotation et les gestes viennent de l'animation 3D ; le défilement donne l'instant.
        const element = root.current?.querySelector<HTMLElement>(body);
        const fall = { at: 0 };
        timeline.to(fall, { at: 1, duration: 8.2, onUpdate: () => element?.setAttribute("data-chute", fall.at.toFixed(5)) }, 0);
        timeline.to(body, { keyframes: { xPercent: [0, 5, -5, 4, -3, 0] }, duration: 7.6 }, 0);
      }
      timeline.to(body, { top: "44%", duration: 1.6, ease: "power1.out" }, 0);
      timeline.to(body, { scale: 0.05, duration: 1.3, ease: "power2.in" }, 6.9);
      timeline.to(body, { opacity: 0, duration: 0.15 }, 8.1);

      gsap.utils.toArray<HTMLElement>(".ch-word").forEach((word, index) => {
        const { size, at } = falling[index];
        timeline.fromTo(word, { yPercent: 105 }, { yPercent: -105, duration: 2.7 / Math.sqrt(size) }, at);
      });

      // Les mains s'approchent et s'accrochent en 3D ; le défilement donne l'avancée du geste.
      const hands = root.current?.querySelector<HTMLElement>(".ch-hands");
      const reach = { at: 0 };
      timeline.to(reach, { at: 1, duration: 1.35, onUpdate: () => hands?.setAttribute("data-promesse", reach.at.toFixed(4)) }, 7);
      timeline.set(".ch-hands", { visibility: "visible" }, 7);
      // Le choc, puis la promesse.
      if (!still) timeline.to(".ch-hands", { keyframes: { y: [0, 12, -7, 3, 0] }, duration: 0.4 }, 8.3);
      timeline.fromTo(".ch-promise", { autoAlpha: 0, scale: 1.15 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "power3.out" }, 8.25);
      timeline.fromTo(".ch-end", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 8.5);
      timeline.to({}, { duration: 0.25 }, 8.8);

      if (still) return;
      // Il entre dès que la 3D est prête, déjà en train de tomber ; sinon l'image fixe prend le relais.
      const section = root.current;
      let entered = false;
      const enter = () => {
        if (entered) return;
        entered = true;
        gsap.to(".ch-drop", { y: 0, duration: 2.1, ease: "power2.out" });
      };
      gsap.set(".ch-drop", { y: -window.innerHeight });
      section?.addEventListener("chute-prete", enter);
      gsap.delayedCall(2.5, enter);
      return () => section?.removeEventListener("chute-prete", enter);
    },
    { scope: root },
  );

  return (
    <section className="ch" ref={root}>
      <div className="ch-stage">
        <Decor />
        <div className="ch-title" aria-hidden="true">
          <span>NE</span>
          <span>T&apos;INQUIÈTE</span>
          <span>PAS</span>
        </div>
        {falling.map(({ text, size, side }) => (
          <div className="ch-word" key={text} data-side={side} data-near={size > 1.5}>
            <p style={{ "--size": size } as React.CSSProperties}>{text}</p>
          </div>
        ))}
        <div className="ch-body">
          <div className="ch-drop">
            <Silhouette />
          </div>
        </div>
        <div className="ch-hands">
          <Mains />
        </div>
        <p className="ch-promise">Promis</p>
        <p className="ch-end">Dans le morceau, j&apos;ai enlevé la blague : il ne reste que la promesse.</p>
        <p className="ch-hint">Descends</p>
      </div>
    </section>
  );
}
