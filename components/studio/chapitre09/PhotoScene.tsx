"use client";

import { useRef } from "react";
import { useScene, type Image } from "../chapitre02/boucle";
import { chain, inside, lerp, lerpVec, pose, slerp, smooth, spin, turn, type Pose } from "../chapitre02/calcul";
import { ouvrirLabo, TIRAGE, type Objet } from "./labo";

export const TEMPS_PHOTO = { flash: 0.85, attendu: 1.15, comme: 2.2, fin: 2.9 };
const LOIN = 10;
const FOCALE = 2.6;
const objet = ({ p, q, s }: Pose): Objet => ({ lieu: p, taille: s, sens: [...spin(q, [1, 0, 0]), ...spin(q, [0, 1, 0]), ...spin(q, [0, 0, 1])] });

async function preparer(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const peindre = await ouvrirLabo(canvas, signal);
  if (!peindre) return null;
  return ({ t, time, wide }: Image) => {
    const { flash, attendu, comme, fin } = TEMPS_PHOTO;
    const haut = LOIN / FOCALE;
    const large = (haut * canvas.width) / canvas.height;

    // L'appareil se tourne vers nous, flashe, puis descend pour laisser monter la photo.
    const face = smooth(0, flash, t);
    const baisse = smooth(flash + 0.05, attendu + 0.45, t);
    const part = smooth(attendu + 0.55, comme, t);
    const taille = Math.min(large * 0.68, large * (wide ? 0.21 : 1), haut * (wide ? 0.42 : 0.31)) * lerp(1, 1.22, face) * lerp(1, 0.86, baisse);
    const cote = wide ? large * 0.44 : 0;
    const boitier = pose(
      [cote * baisse, LOIN, lerp(0, wide ? -haut * 0.62 : -haut * 0.42, baisse) - part * haut * 1.6],
      chain(turn([1, 0, 0], lerp(lerp(9, 0, face), 10, baisse) + Math.sin(time * 0.8) * 1.2), turn([0, 0, 1], lerp(-26, 0, face) + Math.sin(time * 0.6) * 2 * (1 - face * 0.6))),
      taille,
    );

    // Le tirage sort par la fente, puis vient se poser bien à plat devant nous.
    const sort = smooth(flash + 0.15, attendu + 0.6, t);
    const dansFente = inside(boitier, pose([0, 0.05, lerp(0.15, 1.66, sort)]));
    const grand = wide ? Math.min((haut * 0.88) / TIRAGE.bord[1], (large * 0.5) / TIRAGE.bord[0]) : Math.min((large * 0.92) / TIRAGE.bord[0], (haut * 0.7) / TIRAGE.bord[1]);
    const pres = pose([cote, LOIN - 0.4, wide ? 0 : haut * 0.13], chain(turn([0, 1, 0], -2.5 * (1 - smooth(comme, fin, t)) + Math.sin(time * 0.7) * 0.5), turn([0, 0, 1], Math.sin(time * 0.5) * 3)), grand);
    const vient = smooth(attendu + 0.45, comme, t);
    const tirage: Pose = { p: lerpVec(dansFente.p, pres.p, vient), q: slerp(dansFente.q, pres.q, vient), s: lerp(dansFente.s, pres.s, vient) };

    peindre({
      focale: FOCALE,
      appareil: part < 1 ? objet(boitier) : null,
      tirage: sort > 0 ? objet(tirage) : null,
      revele: smooth(attendu + 0.35, fin - 0.1, t),
      flash: smooth(flash - 0.12, flash, t) * (1 - smooth(flash + 0.04, flash + 0.3, t)),
    });
  };
}

export function PhotoScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useScene(canvas, preparer);
  return <canvas ref={canvas} role="img" aria-label="Un appareil photo instantané flashe ; la photo sort toute noire, puis révèle la cover d'Argentique, un mur de polaroids" />;
}
