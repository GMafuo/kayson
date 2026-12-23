"use client";

import { useRef } from "react";
import { useScene, type Image } from "../chapitre02/boucle";
import { chain, lerp, lerpVec, smooth, spin, turn, type Quat, type Vec } from "../chapitre02/calcul";
import { brancher, programme, tampon } from "../chapitre08/outils";
import { feuille, fleur, tige } from "./plante";

/** Un hortensia gris et fané : il se redresse, s'ouvre fleurette par fleurette, puis s'envole. Tout est calculé ici, sans fichier à charger. */
export const TEMPS_FLEUR = { leve: 0.08, eclot: 0.35, ouvert: 1.3, approche: 1.1, vole: 1.5, dore: 1.75, fin: 2.05 };
const FOCALE = 3;
const FLEURETTES = 225;
type Couleur = [number, number, number];
const FONDS: Couleur[] = [[150, 149, 146], [24, 38, 18], [186, 156, 71]];

/** Une grille de points, colonnes puis lignes, et ses triangles. */
function grille(colonnes: number, lignes: number, point: (a: number, b: number) => number[], depart = 0) {
  const points: number[] = [];
  const faces: number[] = [];
  for (let j = 0; j <= lignes; j++) {
    for (let i = 0; i <= colonnes; i++) {
      points.push(...point(i / colonnes, j / lignes));
      if (i === colonnes || j === lignes) continue;
      const p = depart + j * (colonnes + 1) + i;
      faces.push(p, p + 1, p + colonnes + 1, p + 1, p + colonnes + 2, p + colonnes + 1);
    }
  }
  return { points, faces };
}

/** Quatre pétales et un petit cœur. */
function fleurette() {
  const parts = [0, 1, 2, 3].map((n) => grille(6, 9, (a, b) => [a * 2 - 1, 1 - Math.pow(1 - b, 1.9), n], n * 70));
  parts.push(grille(8, 3, (a, b) => [a * Math.PI * 2, b * 1.7, 4], 280));
  return { points: parts.flatMap((p) => p.points), faces: parts.flatMap((p) => p.faces) };
}

/** Les places sur la boule : une spirale régulière, un peu bousculée. */
function boule() {
  const hasard = (n: number) => (Math.abs(Math.sin(n * 127.1 + 11.7) * 43758.5453) % 1);
  const premiere: Vec = [-0.35, 0.4, 0.85];
  return Array.from({ length: FLEURETTES }, (_, i) => {
    const y = 1 - ((i + 0.5) / FLEURETTES) * 1.95;
    const a = i * 2.39996 + hasard(i) * 0.35;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const vers: Vec = [r * Math.cos(a), y, r * Math.sin(a)];
    const loin = Math.hypot(vers[0] - premiere[0], vers[1] - premiere[1], vers[2] - premiere[2]);
    return [...vers, Math.min(0.56, loin * 0.24 + hasard(i + 500) * 0.08), hasard(i + 900) * 6.283, 0.86 + hasard(i + 300) * 0.3, hasard(i + 700)];
  }).flat();
}

const FANEE: Vec[] = [[-0.55, -6, -0.4], [-0.75, -2.6, -0.2], [-0.5, 1.75, 0], [0.42, 0.42, 0.25]];
const DROITE: Vec[] = [[-0.1, -6, -0.4], [0.12, -3.6, -0.2], [-0.12, -2, 0], [0, -0.82, 0]];
/** Hauteur sur la tige, direction, taille. Fanées, celles du bas restent petites pour laisser lire le titre. */
const FEUILLES = [[0.84, 62, 1.5], [0.84, -70, 1.35], [0.62, 84, 1.8], [0.6, -92, 1.75], [0.38, 60, 1.8], [0.36, -66, 1.8]];
const bezier = (p: Vec[], k: number): Vec => {
  const i = 1 - k;
  return [0, 1, 2].map((n) => i * i * i * p[0][n] + 3 * i * i * k * p[1][n] + 3 * i * k * k * p[2][n] + k * k * k * p[3][n]) as Vec;
};
const colonnes = (q: Quat) => [...spin(q, [1, 0, 0]), ...spin(q, [0, 1, 0]), ...spin(q, [0, 0, 1])];

async function preparer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  const copies = gl?.getExtension("ANGLE_instanced_arrays");
  if (!gl || !copies) return null;
  const [pf, pt, pl] = [programme(gl, ...fleur), programme(gl, ...tige), programme(gl, ...feuille)];
  if (!pf || !pt || !pl) return null;

  const formes = {
    fleur: fleurette(),
    tige: grille(12, 40, (a, b) => [a * Math.PI * 2, b, 0]),
    noyau: grille(24, 14, (a, b) => [Math.cos(a * 6.2832) * Math.sin(b * 3.1416), Math.cos(b * 3.1416), Math.sin(a * 6.2832) * Math.sin(b * 3.1416)]),
    feuille: grille(12, 40, (a, b) => [a * 2 - 1, b]),
  };
  const charge = ({ points, faces }: { points: number[]; faces: number[] }) => ({
    points: tampon(gl, gl.ARRAY_BUFFER, new Float32Array(points)),
    faces: tampon(gl, gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces)),
    nombre: faces.length,
  });
  const [f, t0, n0, l0] = [formes.fleur, formes.tige, formes.noyau, formes.feuille].map(charge);
  const places = tampon(gl, gl.ARRAY_BUFFER, new Float32Array(boule()));
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);

  const scene = canvas.parentElement;
  const { leve, eclot, ouvert, approche, vole, dore, fin } = TEMPS_FLEUR;
  const libre = () => {
    for (let i = 0; i < 8; i++) {
      copies.vertexAttribDivisorANGLE(i, 0);
      gl.disableVertexAttribArray(i);
    }
  };

  return ({ t, time, wide }: Image) => {
    const ratio = canvas.width / canvas.height;
    const debout = smooth(leve, eclot + 0.45, t);
    const eclosion = smooth(eclot - 0.15, ouvert, t) * 1.02;
    const part = smooth(vole, fin - 0.05, t);
    const brise = Math.sin(time * 0.8) * 0.02 + Math.sin(time * 0.37) * 0.03;

    // La tige se redresse et emporte la fleur ; `haut` est la direction de sa tête.
    const p = FANEE.map((a, i) => lerpVec(a, DROITE[i], debout));
    p[2][0] += brise * 0.5;
    p[3][0] += brise;
    const avant = bezier(p, 0.96);
    const [dx, dy] = [p[3][0] - avant[0], p[3][1] - avant[1]];
    const penche = (Math.atan2(dx, dy) * 180) / Math.PI;
    const q = chain(turn([0, 0, 1], -penche), turn([1, 0, 0], lerp(4, 14, debout)), turn([0, 1, 0], lerp(-30, 25, smooth(leve, fin, t)) + time * 0.6));
    const haut = spin(q, [0, 1, 0]);
    const centre: Vec = [p[3][0] + haut[0] * 0.72, p[3][1] + haut[1] * 0.72, p[3][2] + haut[2] * 0.72];

    const loin = wide ? 5.8 : Math.min(9.6, Math.max(7.8, FOCALE / (0.72 * ratio)));
    const distance = Math.exp(lerp(Math.log(loin), Math.log(2.1), smooth(approche, vole + 0.3, t)));
    const suit = smooth(leve, eclot + 0.5, t);
    const oeil: Vec = [lerp(wide ? 0.38 : 0.42, centre[0], suit), lerp(-0.15, centre[1], suit), distance];

    // Le décor : gris, puis le vert sombre du jardin, puis le doré du livre.
    const [vert, or] = [smooth(eclot + 0.05, ouvert - 0.2, t), smooth(vole - 0.05, dore, t)];
    const fond = FONDS[0].map((c, i) => Math.round(lerp(lerp(c, FONDS[1][i], vert), FONDS[2][i], or)));
    scene?.style.setProperty("background-color", `rgb(${fond})`);
    scene?.style.setProperty("--halo", (1 - or).toFixed(3));

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (t >= fin - 0.05) return;
    const commence = (prog: NonNullable<typeof pf>) => {
      gl.useProgram(prog.program);
      libre();
      gl.uniform3fv(prog.u("oeil"), oeil);
      gl.uniform2f(prog.u("zoom"), FOCALE / ratio, FOCALE);
      gl.uniform1f(prog.u("vif"), eclosion);
      gl.uniform3fv(prog.u("centre"), centre);
    };
    const dessine = (forme: typeof f, prog: NonNullable<typeof pf>, parts: number) => {
      brancher(gl, prog.a("place"), forme.points, parts, gl.FLOAT);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, forme.faces);
    };

    commence(pf);
    dessine(f, pf, 3);
    brancher(gl, pf.a("vers"), places, 3, gl.FLOAT, false, 28, 0);
    brancher(gl, pf.a("sort"), places, 4, gl.FLOAT, false, 28, 12);
    copies.vertexAttribDivisorANGLE(pf.a("vers"), 1);
    copies.vertexAttribDivisorANGLE(pf.a("sort"), 1);
    gl.uniformMatrix3fv(pf.u("tete"), false, colonnes(q));
    gl.uniform1f(pf.u("eclot"), eclosion);
    gl.uniform1f(pf.u("vole"), part);
    gl.uniform1f(pf.u("temps"), time);
    copies.drawElementsInstancedANGLE(gl.TRIANGLES, f.nombre, gl.UNSIGNED_SHORT, 0, FLEURETTES);
    if (part > 0.02) return;

    commence(pt);
    ["p0", "p1", "p2", "p3"].forEach((nom, i) => gl.uniform3fv(pt.u(nom), p[i]));
    for (const [forme, rond] of [[t0, 0], [n0, 1]] as const) {
      dessine(forme, pt, 3);
      gl.uniform1f(pt.u("boule"), rond);
      gl.drawElements(gl.TRIANGLES, forme.nombre, gl.UNSIGNED_SHORT, 0);
    }

    commence(pl);
    dessine(l0, pl, 2);
    FEUILLES.forEach(([k, angle, taille], i) => {
      const [ici, apres] = [bezier(p, k), bezier(p, k + 0.02)];
      const axe = (Math.atan2(apres[0] - ici[0], apres[1] - ici[1]) * 180) / Math.PI;
      const bat = Math.sin(time * 0.9 + i * 1.7) * 2.5;
      const pose = chain(turn([0, 0, 1], -axe * 0.5), turn([0, 0, 1], -angle * lerp(1.75, 0.95, debout) + bat), turn([0, 1, 0], angle > 0 ? -24 : 24), turn([1, 0, 0], 8));
      gl.uniform3fv(pl.u("pied"), ici);
      gl.uniformMatrix3fv(pl.u("sens"), false, colonnes(pose));
      gl.uniform1f(pl.u("taille"), taille * lerp(k > 0.8 ? 0.82 : k > 0.5 ? 0.4 : 0.04, 1, debout));
      gl.uniform2f(pl.u("arque"), lerp(0.1, 0.55, debout), lerp(-1.9, -1.15, debout));
      gl.drawElements(gl.TRIANGLES, l0.nombre, gl.UNSIGNED_SHORT, 0);
    });
  };
}

export function FleurScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useScene(canvas, preparer);
  return <canvas ref={canvas} role="img" aria-label="Un hortensia gris et fané. Il se redresse, s'ouvre et prend des couleurs, puis ses fleurs s'envolent dans une lumière dorée" />;
}
