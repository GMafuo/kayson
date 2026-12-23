"use client";

import { useRef } from "react";
import { useScene, type Image } from "../chapitre02/boucle";
import { clamp, lerp, lerpVec, smooth, type Vec } from "../chapitre02/calcul";
import { ouvrirVille, type Camera } from "./ville";

export const TEMPS_TOIT = { rue: 1.15, toit: 2.6, silence: 2.9, dit: 3.75, fin: 3.97 };
const HAUT = 12;
/** Milieu du T, en part de la demi-largeur du mot : son toit plat sert de banc. */
const BANC = 0.275;
const DEPUIS: Vec = [0, -4.6, HAUT + 3.1];

async function preparer(canvas: HTMLCanvasElement, signal: AbortSignal) {
  // Les fenêtres écrivent avec la police de la page.
  const police = getComputedStyle(canvas.parentElement!).fontFamily;
  await document.fonts.load(`40px ${police}`, "JE T'AIME").catch(() => {});
  const peindre = await ouvrirVille(canvas, signal, DEPUIS, (c, w, h) => {
    const lignes = w > h ? ["JE T'AIME"] : ["JE", "T'AIME"];
    c.font = `100px ${police}`;
    const long = Math.max(...lignes.map((l) => c.measureText(l).width));
    const corps = Math.min((w * 0.86) / long, (h * (w > h ? 0.27 : 0.18)) / 100) * 100;
    c.textAlign = "center";
    c.textBaseline = "middle";
    // Lettres étirées en hauteur, comme les titres du livre.
    const etire = w > h ? 1.12 : 1.25;
    lignes.forEach((ligne, i) => {
      c.save();
      c.translate(w / 2, h * (w > h ? 0.565 : 0.53) + (i - (lignes.length - 1) / 2) * corps * etire * 1.02);
      c.scale(1, etire);
      c.font = `${corps}px ${police}`;
      c.fillText(ligne, 0, 0);
      c.restore();
    });
  });
  if (!peindre) return null;
  return ({ t, time, wide }: Image) => {
    const { rue, toit, silence, dit, fin } = TEMPS_TOIT;
    const ratio = canvas.width / canvas.height;
    // Le mot remplit l'écran, quel que soit son format.
    const demi = clamp(HAUT * ratio * 0.56, 2.9, 10.5);
    const focale = 2.1;
    const face = Math.max((HAUT * focale) / 1.5, (demi * focale) / ratio / 0.92);
    const depart: Camera = { oeil: [0, -face, HAUT / 2], cible: [0, 0, HAUT / 2], focale };
    const belvedere: Camera = { oeil: [demi * BANC, DEPUIS[1], DEPUIS[2]], cible: [demi * BANC, 30, DEPUIS[2] - 34.6 * (wide ? 0.13 : 0.15)], focale };

    // Trois temps : la rue, au pied des lettres ; la montée le long des façades ; le toit.
    const descend = smooth(0.12, rue, t);
    const monte = smooth(rue - 0.1, toit, t);
    const pied: Vec = [demi * 0.2, -4.4, 0.75];
    const bas = lerpVec(depart.oeil, pied, descend);
    const basCible = lerpVec(depart.cible, [demi * 0.06, 0, HAUT * 0.62], descend);
    const leve = smooth(rue - 0.1, toit - 0.35, t);
    const oeil = lerpVec(bas, belvedere.oeil, monte);
    oeil[2] = lerp(bas[2], DEPUIS[2], leve);
    oeil[1] -= 1.6 * Math.sin(Math.PI * monte);
    const cible = lerpVec(basCible, belvedere.cible, smooth(rue + 0.1, toit + 0.1, t));
    const flotte = smooth(0.2, 0.8, t);
    oeil[0] += flotte * 0.05 * Math.sin(time * 0.4);
    oeil[2] += flotte * 0.04 * Math.sin(time * 0.55);

    peindre({
      camera: { oeil, cible, focale: lerp(focale, 1.45, descend * (1 - monte)) }, belvedere, mot: [demi, 1.7, HAUT], couple: { lieu: [demi * BANC - 0.08, 1.7, HAUT], taille: wide ? 1.12 : 0.92 }, temps: time,
      nuit: smooth(0.25, 1, t), eteint: smooth(silence, dit - 0.15, t), dit: smooth(silence + 0.3, Math.min(dit, fin), t),
    });
  };
}

export function ToitScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useScene(canvas, preparer);
  return <canvas ref={canvas} role="img" aria-label="Les lettres de Rooftop sont des tours, la nuit ; on monte jusqu'au toit, la ville s'éteint, et les dernières fenêtres allumées écrivent « Je t'aime » devant deux silhouettes assises au bord, sa tête sur son épaule" />;
}
