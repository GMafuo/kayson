"use client";

import { useRef } from "react";
import { useScene, type Image } from "../chapitre02/boucle";
import { lerp, smooth, type Vec } from "../chapitre02/calcul";
import { ouvrirBande } from "./bande";

export const TEMPS_BANDAGE = { defait: 0.6, vide: 2.9, onde: 1.95, fin: 3.3 };

async function preparer(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const bande = await ouvrirBande(canvas, signal);
  if (!bande) return null;
  const { rangees, travers, tour, repos, points } = bande;
  const milieu = (travers - 1) / 2;
  return ({ t, time, wide }: Image) => {
    const { defait, vide, onde, fin } = TEMPS_BANDAGE;
    // Rangée où la bande quitte la tête : le bout flotte déjà à l'ouverture.
    const quitte = lerp(rangees - tour * 0.3, -tour * 4, smooth(defait, vide, t));
    const angle = (lerp(-16, 8, smooth(0, 1.4, t)) + 2.5 * Math.sin(time * 0.5)) * (Math.PI / 180);
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const respire = 1 + 0.006 * Math.sin(time * 1.6);

    const focale = 2.3;
    const distance = lerp(lerp(wide ? 4.2 : 4.4, wide ? 3.4 : 3.9, smooth(0, 0.8, t)), wide ? 6.2 : 7.4, smooth(0.8, fin, t));
    const [large, haute] = bande.cadre(focale, distance);
    const [demi, crete, vagues] = [large * 1.12, haute * (wide ? 0.5 : 0.27), wide ? 30 : 15];
    const ondule = wide ? 0.08 : 0.13;
    // La tête reste à l'origine ; c'est la caméra qui se décale pour laisser la place à la voix.
    const camera = large * (wide ? 0.5 : 0.42) * smooth(defait, 1.7, t);
    // L'onde s'étale avant que la tête soit vide et avance jusqu'au bout : le défilement ne marque aucune pause.
    const etale = Math.max(0, Math.min(1, (t - onde) / (fin - onde))) ** 1.4;

    for (let r = 0; r < rangees; r++) {
      const c = (r * travers + milieu) * 3;
      const libre = Math.max(0, r - quitte) / tour;
      // Un seul tour se desserre à la fois, puis la bande file droit vers la voix.
      const s = respire + 0.45 * smooth(0, 0.9, libre);
      const [cx, cy, cz] = [repos[c] * s, repos[c + 1] * s, repos[c + 2] * respire];
      const [x, y, z] = [cx * cos - cy * sin, cx * sin + cy * cos, cz];

      const p = r / (rangees - 1);
      const k = smooth(0.25, 1.5, libre);
      const sortie = 0.62 * smooth(0.25, 1.5, libre) + (Math.max(0, r - Math.max(0, quitte)) / rangees) * 2 * demi;
      const ox = lerp(sortie, camera + (p * 2 - 1) * demi, etale);
      const place = Math.max(-1, Math.min(1, (ox - camera) / demi));
      const syllabes = Math.abs(Math.sin(place * 7.3 + 0.6 - time * 0.35) * Math.sin(place * 3.1 + 1.1 + time * 0.22));
      const force = crete * (0.1 + 0.9 * syllabes) * (1 - 0.75 * Math.abs(place) ** 3) * (0.94 + 0.06 * Math.sin(time * 5 + place * 20)) * smooth(0.8, 4, libre);
      // À la sortie de la tête, le ruban est vu de face ; il se met de profil en prenant la voix.
      const face = 1 - smooth(1.5, 5, libre);
      const phase = p * vagues * 2 * Math.PI;
      const [oy, oz] = [0.1 * Math.cos(phase), force * Math.sin(phase)];
      const [mx, my, mz] = [x + (ox - x) * k, y + (oy - y) * k, z + (oz - z) * k];

      for (let w = 0; w < travers; w++) {
        const i = (r * travers + w) * 3;
        const v = w / milieu - 1;
        const [ax, ay, az] = [(repos[i] - repos[c]) * respire, (repos[i + 1] - repos[c + 1]) * respire, (repos[i + 2] - repos[c + 2]) * respire];
        // Le ruban se tourne de profil dans l'onde, comme une feuille pliée.
        const [bx, by, bz] = [ax * cos - ay * sin, ax * sin + ay * cos, az];
        points[i] = mx + bx + (v * ondule * 0.35 - bx) * k;
        points[i + 1] = my + by + (v * ondule * lerp(1.6, 0.3, face) - by) * k;
        points[i + 2] = mz + bz + (v * ondule * lerp(0.25, 0.85, face) - bz) * k;
      }
    }

    const hauteur = lerp(lerp(0.1, 0.02, smooth(0, 0.9, t)), 0.3, smooth(1, fin, t));
    const oeil: Vec = [camera, -Math.cos(hauteur) * distance, Math.sin(hauteur) * distance];
    bande.peindre({
      oeil, cible: [camera, 0, 0], focale, decale: lerp(wide ? -0.3 : -0.2, 0, smooth(0.1, 1, t)), temps: time,
      lueur: smooth(0.2, 1.1, t) * (0.6 + 0.08 * Math.sin(time * 1.6) + 0.12 * smooth(defait, vide, t)) * (1 - smooth(2.2, fin - 0.2, t)), quitte: quitte / tour, tour,
    });
  };
}

export function BandageScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useScene(canvas, preparer);
  return <canvas ref={canvas} role="img" aria-label="Une tête entièrement bandée ; la bande se défait tour après tour et part sur le côté en onde de voix ; dessous, il n'y a personne, seulement de la lumière" />;
}
