"use client";

import { useRef } from "react";
import { useScene, type Image } from "../chapitre02/boucle";
import { lerp, lerpVec, smooth, type Vec } from "../chapitre02/calcul";
import { BOUCLE, cross, ouvrirCiel, piste, unit, type Repere } from "./ciel";

export const TEMPS_VOL = { avec: 0.85, chavire: 1.55, plus: 2.95, fin: 3.2 };
/** Où en est l'avion sur la piste : [instant, distance]. */
const VOL = [[0, -52], [0.45, -30], [1.1, -4], [1.9, 26], [2.6, BOUCLE - 4], [3.2, BOUCLE + 27]];

function distance(t: number) {
  const i = Math.max(0, Math.min(VOL.length - 2, VOL.findIndex(([at]) => at > t) - 1));
  if (t >= VOL[VOL.length - 1][0]) return VOL[VOL.length - 1][1];
  const pente = (k: number) => {
    const [a, b] = [VOL[Math.max(0, k - 1)], VOL[Math.min(VOL.length - 1, k + 1)]];
    return (b[1] - a[1]) / (b[0] - a[0]);
  };
  const [[t0, s0], [t1, s1]] = [VOL[i], VOL[i + 1]];
  const d = t1 - t0;
  const k = (t - t0) / d;
  return (2 * k ** 3 - 3 * k * k + 1) * s0 + (k ** 3 - 2 * k * k + k) * d * pente(i) + (3 * k * k - 2 * k ** 3) * s1 + (k ** 3 - k * k) * d * pente(i + 1);
}
const plus = (a: Vec, b: Vec, k: number): Vec => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

async function preparer(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const police = getComputedStyle(canvas.parentElement!).fontFamily;
  await document.fonts.load(`40px ${police}`, "ATTERRISSAGE").catch(() => {});
  // Le titre est peint sur la piste, coupé en deux comme dans le livre.
  const peindre = await ouvrirCiel(canvas, signal, (c, w, h) => {
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    ["ATTERRIS", "SAGE"].forEach((ligne, i) => {
      c.font = `200px ${police}`;
      const m = c.measureText(ligne);
      const haut = m.actualBoundingBoxAscent;
      c.save();
      c.translate(w / 2, h * (i ? 0.985 : 0.485));
      c.scale((w * 0.985) / m.width, (h * 0.465) / haut);
      c.fillText(ligne, 0, 0);
      c.restore();
    });
  });
  if (!peindre) return null;
  return ({ t, time, wide }: Image) => {
    const ratio = canvas.width / canvas.height;
    const focale = 1.9;
    const s = distance(t);
    const libre = Math.max(0, s - BOUCLE - 6);
    const ici = piste(s);
    // Les roues ne touchent jamais tout à fait.
    const vol = lerp(3.4, 0.62, smooth(0.35, 1.15, t)) + 0.35 * smooth(1.2, 1.8, t) + libre * 0.10 + 0.05 * Math.sin(time * 1.7);
    const penche = 0.05 * Math.sin(time * 1.1) + 0.42 * smooth(2.55, 3.1, t) - 0.16 * Math.sin(Math.PI * smooth(1.2, 2.5, t));
    const nez = 0.10 * (1 - smooth(0.9, 1.4, t)) + 0.10 * smooth(2.5, 3, t);
    const droite = unit(cross(ici.avant, ici.haut));
    const avant = unit(plus(ici.avant, ici.haut, nez));
    const haut = unit(plus(cross(droite, avant), droite, Math.tan(penche)));
    const avion: Repere = { p: plus(ici.p, ici.haut, vol), avant, haut };

    // Le titre se lit d'en haut, puis la caméra se met dans le sillage de l'avion.
    const suit = smooth(0.2, 0.95, t);
    const recul = Math.max(4.6 / (2 / focale) / ratio / 0.98, (12 * focale) / 2 / 0.86);
    const [dx, dz] = [Math.cos(1.12), Math.sin(1.12)];
    const titre: Vec = [0, -36.9, 0];
    const derriere = piste(s - (wide ? 6.4 : 8.6));
    const devant = piste(s + 3.5);
    const suite: Vec = plus(derriere.p, derriere.haut, vol * 0.75 + 1.75);
    const oeil = lerpVec([0, titre[1] - recul * dx, recul * dz], suite, suit);
    const cible = lerpVec(titre, plus(lerpVec(devant.p, avion.p, 0.55), ici.haut, wide ? -0.35 : 0.2), suit);
    // Dans la boucle, l'horizon bascule pour de bon.
    const bascule = 0.62 * Math.sin(2 * Math.PI * smooth(1.2, 2.75, t));
    const dessus = unit(lerpVec([0, 0.2, 1], unit(plus(unit(plus(derriere.haut, ici.haut, 1)), droite, bascule)), suit));
    peindre({ oeil, cible, haut: dessus, focale, temps: time, avion, ombre: [s, 0, vol] });
  };
}

export function VolScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useScene(canvas, preparer);
  return <canvas ref={canvas} role="img" aria-label="Un avion descend vers une piste posée sur les nuages ; la piste se dresse, fait un tour complet, puis s'arrête dans le vide, et l'avion continue de voler" />;
}
