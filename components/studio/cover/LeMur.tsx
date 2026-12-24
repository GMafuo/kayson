"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import { useRef } from "react";
import { recit } from "../chapitre03/recit";
import { MurScene, TEMPS_MUR } from "./MurScene";

gsap.registerPlugin(useGSAP);

type Photo = { nom: string; phrase: string; alt: string; width: number; height: number };

const photos: Photo[] = [
  { nom: "annonce", phrase: "60 briques de verre. 35 €.", alt: "L'annonce en ligne : des pavés de verre empilés, à 35 €", width: 920, height: 1080 },
  { nom: "voiture", phrase: "Toutes chargées dans ma voiture.", alt: "Les briques de verre empilées sur la banquette arrière de la voiture", width: 1000, height: 1000 },
];

/** De l'annonce à la photo de la cover. */
export function LeMur() {
  const root = useRef<HTMLElement>(null);
  const { annonce, voiture, gele, allume, photo, fin } = TEMPS_MUR;
  useGSAP(
    () => {
      if (!root.current) return;
      const { line, say } = recit(root.current, fin);
      [[annonce, voiture], [voiture, gele]].forEach(([debut, sort], i) => {
        const carte = `.cv-${photos[i].nom}`;
        // La brique grandit jusqu'à nous, puis passe derrière la caméra.
        line.fromTo(carte, { autoAlpha: 0, scale: 0.18, rotate: i ? 5 : -5 }, { autoAlpha: 1, scale: 1, rotate: i ? 1.2 : -1.2, duration: 0.3, ease: "power2.out" }, debut);
        line.to(carte, { autoAlpha: 0, scale: 1.7, duration: 0.24, ease: "power1.in" }, sort - 0.14);
      });
      say(".cv-0", gele + 0.1, allume);
      line.fromTo(".cv-ombre", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, photo - 0.1);
      say(".cv-1", photo - 0.05, fin);
    },
    { scope: root },
  );
  return (
    <section className="cv" ref={root}>
      <div className="pp-stage cv-stage" data-temps="0" data-fin={fin}>
        <MurScene />
        {photos.map(({ nom, phrase, alt, width, height }) => (
          <figure key={nom} className={`cv-carte cv-${nom}`}>
            <div className="cv-verre"><Image loading="eager" src={`/mosaique/cover/${nom}.webp`} alt={alt} width={width} height={height} sizes="(min-aspect-ratio: 1/1) 60svh, 84vw" /></div>
            <figcaption>{phrase}</figcaption>
          </figure>
        ))}
        <div className="cv-ombre" />
        <p className="pp-say cv-0">Des filtres de couleur, collés un par un.</p>
        <p className="pp-say cv-1">Une mosaïque faite de lumière.</p>
      </div>
    </section>
  );
}
