"use client";

import { useRef } from "react";
import { useScene, type Image } from "./boucle";
import { between, chain, clamp, fromAxes, inside, lerp, pose, smooth, spin, turn, type Pose, type Vec } from "./calcul";
import { moteur, type Draw } from "./moteur";

const SOURCE = "/mosaique/pansement/scene.bin";
/** Instants de l'histoire, dans l'unité du défilement (voir Aie.tsx). */
export const TEMPS = { coupes: [1, 1.75, 2.5], aie: 3.3, score: 4.35, papier: 5.6, scotch: 6.75, defait: 7.55, pansement: 7.85, colle: 8.75, danse: 9.35, fin: 10 };
const TRANCHES = [0.061, 0.047, 0.033];

// Repères : cuisine (x le long de la patate, y vers le fond, z vers le haut) et main (doigts -Z, paume +Y).
const SUR_PATATE = fromAxes([0, 1, 0], [0, 0, -1], [-1, 0, 0]);
const COUTEAU = fromAxes([0, 1, 0], [-1, 0, 0], [0, 0, 1]);
const MONTRE = fromAxes([-1, 0, 0], [0, 0, -1], [0, -1, 0]);

function mettreEnScene(t: number, time: number, wide: boolean, place: Record<string, Vec>): { list: Draw[]; largeur: number } {
  const list: Draw[] = [];
  const beat = (speed: number, phase = 0) => Math.sin(time * speed + phase);
  const cuisine = (p: Pose) => inside(pose([wide ? 0.05 : -0.03, wide ? -0.04 : -0.045, 0], chain(turn([1, 0, 0], -54), turn([0, 0, 1], 30))), p);
  const { coupes, aie, score, papier, scotch, defait, pansement, colle, danse } = TEMPS;

  // La patate et ses rondelles.
  const parti = smooth(aie + 0.05, aie + 0.5, t);
  const vainqueur = smooth(score - 0.15, score + 0.35, t) * (1 - smooth(papier - 0.55, papier - 0.15, t));
  if (t < papier) {
    for (let k = 0; k < 4; k++) {
      const own = place[`patate${k}`];
      let p = pose([own[0], own[1], own[2] + 0.032]);
      if (k) {
        const fall = clamp((t - coupes[3 - k]) / 0.42);
        const f = fall * fall;
        p = pose([own[0] + (0.014 + 0.022 * k) * smooth(0, 1, fall), own[1] + (0.012 * k - 0.004) * f, lerp(own[2] + 0.032, 0.008, f)], turn([0, 1, 0], 86 * f));
      }
      let there = cuisine(p);
      there.p = [there.p[0] - parti * 0.02, there.p[1] - parti * 0.62, there.p[2]];
      if (!k && t > score - 0.2) {
        const jump = Math.abs(beat(5.2)) * 0.016;
        there = pose([wide ? 0.06 : 0, lerp(-0.42, 0.0, vainqueur) + jump * vainqueur + smooth(papier - 0.55, papier - 0.1, t) * 0.75, 0.05], chain(turn([0, 0, 1], 24 + beat(5.2, 1) * 7), turn([1, 0, 0], time * 38), turn([0, 1, 0], 12)), 1.12);
      }
      list.push({ nom: `patate${k}`, pose: there });
    }
  }

  // Le couteau et la main droite : trois coupes nettes, puis le geste de trop.
  if (t < aie + 0.7) {
    let x = TRANCHES[0];
    let up = 0.078 + 0.006 * beat(2.1);
    coupes.forEach((when, k) => {
      const next = TRANCHES[k + 1] ?? 0.008;
      x = lerp(x, next, smooth(when + 0.12, when + 0.5, t));
      up -= up * smooth(when - 0.3, when, t) * (1 - smooth(when + 0.05, when + 0.36, t));
    });
    up = lerp(up, 0.05, smooth(aie - 0.22, aie, t));
    const away = smooth(aie + 0.03, aie + 0.65, t);
    const saw = 0.02 * (1 - clamp(up / 0.06));
    const knife = cuisine(pose([x, -0.112 + saw + away * -0.1, 0.022 + up + away * 0.3], chain(turn([0, 0, 1], -7), COUTEAU, turn([0, 1, 0], 7 - 13 * clamp(up / 0.08)), turn([0, 1, 0], away * 70))));
    knife.p[0] += away * 0.32;
    list.push({ nom: "couteau", pose: knife }, { nom: "main", pose: knife, formes: [8, 8, 0] });
  }

  // La main gauche : elle tient, elle sursaute, elle se montre.
  const show = smooth(aie + 0.02, aie + 0.62, t);
  const start = smooth(aie - 0.03, aie + 0.16, t);
  const calm = smooth(aie + 0.55, aie + 1, t);
  const hides = smooth(score - 0.35, score + 0.1, t) * (1 - smooth(papier - 0.4, papier + 0.05, t));
  const hold = cuisine(pose([-0.044, 0.006 + 0.001 * beat(1.7), 0.094], chain(turn([0, 0, 1], 14), SUR_PATATE, turn([1, 0, 0], 4))));
  const pain = (1 - smooth(aie + 0.5, aie + 1.05, t)) * smooth(aie, aie + 0.08, t);
  const fete = smooth(danse - 0.15, danse + 0.2, t);
  const close = smooth(colle - 0.35, danse, t);
  const front = pose(
    [(wide ? 0.075 : 0) + pain * 0.007 * beat(34) + 0.004 * beat(0.9) + fete * 0.009 * beat(3.6), -0.036 + 0.003 * beat(1.3) + fete * 0.006 * Math.abs(beat(7.2)) - hides * 0.5 - close * (wide ? 0.022 : 0.03), 0.02 + close * 0.3],
    chain(turn([0, 0, 1], 4 * beat(0.8) + pain * 6 * beat(27) + fete * 9 * beat(3.6)), turn([0, 1, 0], 9 * beat(0.6, 1) - 8), turn([1, 0, 0], -6), MONTRE),
    1.02,
  );
  const left = between(hold, front, show);
  let formes: [number, number, number];
  if (t < aie + 0.4) {
    const f = start * 3;
    formes = f >= 3 ? [3, 3, 0] : [Math.floor(f), Math.floor(f) + 1, f % 1];
  } else {
    const f = 3 + calm * 2;
    formes = f >= 5 ? [5, 5, 0] : [Math.floor(f), Math.floor(f) + 1, f % 1];
    if (fete > 0) {
      const wave = beat(3.6, 0.4);
      formes = [5, wave > 0 ? 6 : 7, Math.abs(wave) * fete * 0.95];
    }
  }
  list.push({ nom: "main", pose: left, formes, miroir: true });

  // Papier toilette, scotch, puis tout se défait.
  const tour = smooth(papier + 0.1, scotch - 0.1, t) * (1 - smooth(defait, defait + 0.45, t));
  if (tour > 0) list.push({ nom: "papier", pose: left, miroir: true, part: tour });
  [scotch, scotch + 0.22].forEach((when, k) => {
    const on = smooth(when - 0.12, when + 0.08, t);
    if (!on || t > defait + 0.12) return;
    const off = smooth(defait - 0.12, defait + 0.12, t);
    list.push({ nom: `scotch${k}`, pose: { ...left, p: [left.p[0] + off * (k ? 0.12 : -0.12), left.p[1] + (1 - on) * 0.04, left.p[2] + (1 - on) * 0.12] }, miroir: true });
  });

  // Le pansement arrive géant, comme sur la double page, puis se colle.
  if (t > pansement - 0.05) {
    const wrap = smooth(colle - 0.05, danse - 0.1, t) * 11;
    const near = smooth(pansement + 0.2, colle, t);
    const enter = smooth(pansement - 0.05, pansement + 0.3, t);
    const own: Vec = [-place.pansement[0], place.pansement[1], place.pansement[2]];
    const free = pose([lerp(0.5, wide ? 0.05 : 0, enter), lerp(0.34, 0.02, enter), 0.3], chain(turn([0, 0, 1], 25 + 5 * beat(1.2)), turn([0, 1, 0], 14 * beat(0.9)), MONTRE), wide ? 3.1 : 2.3);
    const stuck = inside(left, pose(own));
    const now = between(free, stuck, near);
    now.p[2] += Math.sin(Math.PI * near) * 0.05 + (1 - smooth(colle - 0.1, colle + 0.04, t)) * 0.012;
    const [x, y, z] = spin(now.q, own);
    const from = Math.min(10, Math.floor(wrap));
    list.push({ nom: "pansement", pose: { ...now, p: [now.p[0] - x * now.s, now.p[1] - y * now.s, now.p[2] - z * now.s] }, formes: [from, from + 1, wrap - from], miroir: true });
  }
  return { list, largeur: lerp(0.275, 0.235, show) };
}

async function preparer(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const reponse = await fetch(SOURCE, { signal });
  if (!reponse.ok) return null;
  const engine = moteur(canvas, await reponse.arrayBuffer());
  if (!engine) return null;
  const place = Object.fromEntries(engine.scene.objets.map((o) => [o.nom, o.place]));
  return ({ t, time, ratio, wide }: Image) => {
    const shape = canvas.width / canvas.height;
    const { list, largeur } = mettreEnScene(t, time, wide, place);
    // En hauteur, tout descend un peu pour laisser le texte respirer.
    if (!wide) for (const item of list) item.pose = { ...item.pose, p: [item.pose.p[0], item.pose.p[1] - 0.09 * Math.max(largeur / shape, largeur * 1.62), item.pose.p[2]] };
    engine.draw(list, wide ? largeur * 1.12 * shape : Math.max(largeur, largeur * 1.62 * shape), clamp(Math.min(canvas.clientWidth, canvas.clientHeight) / 88, 4.4, 8) * ratio);
  };
}

export function AieScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useScene(canvas, preparer);
  return <canvas ref={canvas} aria-hidden="true" />;
}
