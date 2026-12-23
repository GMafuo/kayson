"use client";

import { useRef } from "react";
import { useScene, type Image } from "../chapitre02/boucle";
import { lerp, lerpVec, slerp, smooth, turn, type Vec } from "../chapitre02/calcul";
import { add, ouvrirMonde } from "./monde";

export const TEMPS_HORLOGE = { arrive: 1.6, arret: 2.4, tourne: 2.65, coeur: 3.9, fin: 4.8 };
const VIVES: Vec[] = [[0.93, 0.25, 0.2], [0.98, 0.78, 0.16], [0.12, 0.46, 0.8], [0.95, 0.5, 0.68], [0.2, 0.62, 0.42], [0.95, 0.5, 0.2]];
const SORTES = ["tube", "rond", "carre", "planche", "lettre", "bombe", "rond", "tableau", "tube", "plot", "carre", "lettre", "rond", "chaise", "planche", "carre", "roue", "lettre", "tube", "rond"];
const LETTRES = "AMSTERDAM";
const hasard = (i: number, n: number) => {
  const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Plus grande dimension de chaque objet, pour qu'ils aient tous le même poids dans le cœur. */
const LONGUEUR: Record<string, number> = { tube: 1.0, planche: 1.15, tableau: 0.8, chaise: 0.95, roue: 0.69, plot: 0.56, carre: 0.42, rond: 0.36, bombe: 0.27, lettre: 0.95 };

/** Places régulières le long d'un cœur dressé autour du cadran. */
const DANS_LE_COEUR = 88;
const COEUR = (() => {
  const points = Array.from({ length: 721 }, (_, i) => {
    const a = (i / 720) * 2 * Math.PI;
    return [16 * Math.sin(a) ** 3, 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)];
  });
  const longueurs = [0];
  for (let i = 1; i < points.length; i++) longueurs.push(longueurs[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  return Array.from({ length: DANS_LE_COEUR }, (_, n) => {
    const but = (n / DANS_LE_COEUR) * longueurs[720];
    const [x, z] = points[Math.max(0, longueurs.findIndex((l) => l >= but))];
    const bande = 0.096 + 0.009 * (hasard(n, 20) - 0.5);
    return [x * bande, -0.25, 2.62 + (z + 2.5) * bande] as Vec;
  });
})();

const OBJETS = Array.from({ length: 116 }, (_, i) => {
  const sorte = SORTES[i % SORTES.length];
  const lettre = sorte === "lettre";
  const n = (i * 37) % DANS_LE_COEUR;
  return {
    nom: lettre ? `lettre${LETTRES[Math.floor(i / 5) % 9]}` : sorte,
    rayon: 1.55 + 4.4 * hasard(i, 1) ** 0.8, haut: 0.35 + 4.6 * hasard(i, 2), angle: 360 * hasard(i, 3), vite: (0.55 + 0.7 * hasard(i, 4)) * (hasard(i, 5) < 0.22 ? -1 : 1),
    axe: [hasard(i, 6) - 0.5, hasard(i, 7) - 0.5, hasard(i, 8) - 0.5] as Vec, tourne: 0.8 + 1.8 * hasard(i, 9), taille: lettre ? 0.62 : sorte === "bombe" ? 1.5 : sorte === "chaise" ? 0.85 : 1,
    teinte: sorte === "planche" ? ([0.66, 0.5, 0.33] as Vec) : sorte === "tube" && i % 3 ? ([0.72, 0.62, 0.46] as Vec) : VIVES[Math.floor(6 * hasard(i, 10))], motif: sorte === "tableau" ? 6 + (i % 6) : i % 6,
    // Sa place une fois le temps arrêté : dans le cœur, mais à une distance de l'œil qui n'appartient qu'à lui.
    but: i < DANS_LE_COEUR ? COEUR[n] : null,
    loin: Math.abs(COEUR[n][0]) < 0.72 && COEUR[n][2] < 3.2 ? 0.66 + 0.24 * hasard(i, 11) : 0.64 + 0.72 * hasard(i, 11),
    pose: (hasard(i, 12) - 0.5) * 110, petit: 0.4 / LONGUEUR[sorte],
  };
});

async function preparer(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const monde = await ouvrirMonde(canvas, signal);
  if (!monde) return null;
  let elan = 0;
  let avant = 0;
  let trotte = 0;
  return ({ t, time, wide }: Image) => {
    const { arrive, arret, tourne, coeur } = TEMPS_HORLOGE;
    const fige = smooth(arrive, arret, t);
    // Le tourbillon s'emballe, puis s'arrête net.
    const delta = Math.max(0, time - avant);
    avant = time;
    elan += delta * (1 - fige) * lerp(0.6, 1.5, smooth(0.3, arrive, t));
    trotte += delta * (1 - smooth(arret - 0.05, arret, t));
    const tour = elan + 2.6 * Math.min(t, arret);
    const ouvre = lerp(2, 1, smooth(0, 0.9, t));

    // La caméra part de côté : tout semble en désordre. De face, les objets figés dessinent un cœur.
    const zoom = smooth(0, 1.1, t);
    const face = smooth(tourne, coeur, t);
    const vivant = 1 - fige;
    const azimut = (lerp(lerp(lerp(74, 104, zoom), 36, smooth(arrive - 0.5, arret + 0.1, t)), 90, face) + 1.6 * vivant * Math.sin(time * 0.35)) * (Math.PI / 180);
    const fin = wide ? 7.4 : 8.9;
    const recul = lerp(lerp(wide ? 10 : 12, wide ? 6.4 : 8, zoom), fin, smooth(arrive, arret, t));
    const plonge = lerp(0.2, 0, zoom);
    const cible: Vec = [0, 0, 1.95];
    const oeil: Vec = [-Math.cos(azimut) * recul * Math.cos(plonge), -Math.sin(azimut) * recul * Math.cos(plonge), cible[2] + Math.sin(plonge) * recul];
    const devant: Vec = [0, -fin, 1.95];

    monde.objet("cour", [0, 0, 0]);
    const cadran: Vec = [0, -0.232, 2.52];
    monde.objet("horloge", [0, 0, 0], undefined, 1, { ombre: true });
    const aiguille = (nom: string, degres: number, y: number) => monde.objet(nom, add(cadran, [0, y, 0]), turn([0, 1, 0], degres));
    aiguille("aiguilleH", 47, 0);
    aiguille("aiguilleM", 52, -0.004);
    aiguille("aiguilleS", Math.floor(trotte) * 6 - 60, -0.008);
    const rouge = smooth(coeur - 0.45, coeur + 0.1, t);
    for (const o of OBJETS) {
      const angle = ((o.angle + tour * 34 * o.vite) * Math.PI) / 180;
      const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
      const rayon = o.rayon * ouvre;
      // Devant l'horloge, tout passe par-dessus : elle reste visible au milieu du bruit.
      const saute = 4.2 * smooth(0.05, 0.6, -dy) * smooth(0.5, 1.2, t);
      let ou: Vec = [dx * rayon * 1.12, dy * rayon, o.haut + 0.35 * Math.sin(tour * 0.9 * o.vite + o.angle) + saute];
      let sens = turn(o.axe, o.angle * 3 + tour * 62 * o.tourne);
      let taille = o.taille;
      if (o.but) {
        ou = lerpVec(ou, lerpVec(devant, o.but, o.loin), fige);
        sens = slerp(sens, turn([o.axe[0], o.axe[1] * 3, o.axe[2]], o.pose), fige);
        taille = lerp(taille, o.petit * o.loin, fige);
      } else taille *= 1 - fige;
      taille *= smooth(2.2, 4.8, Math.hypot(ou[0] - oeil[0], ou[1] - oeil[1], ou[2] - oeil[2]));
      if (taille > 0.01) monde.objet(o.nom, ou, sens, taille, { teinte: o.teinte, motif: o.motif, ombre: true, coeur: o.but ? rouge : 0 });
    }

    const secoue = 0.012 * vivant * smooth(0.4, arrive, t);
    monde.peindre({
      oeil: add(oeil, [secoue * Math.sin(time * 31), 0, secoue * Math.sin(time * 27)]), cible, focale: 2.3, decale: [0, lerp(wide ? -0.3 : -0.16, 0, zoom)],
      lampe: [-0.5, -0.62, 0.72], brume: [recul + 1.5, recul + 9], gris: smooth(arret - 0.2, arret + 0.1, t), temps: time,
    });
  };
}

export function HorlogeScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useScene(canvas, preparer);
  return <canvas ref={canvas} role="img" aria-label="Une horloge au milieu d'un tourbillon d'objets ; le temps s'arrête, et les objets figés en l'air dessinent un cœur autour d'elle" />;
}
