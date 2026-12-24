"use client";

import { useRef } from "react";
import { useScene, type Image } from "../chapitre02/boucle";
import { lerp, smooth } from "../chapitre02/calcul";
import { brancher, programme, tampon } from "../chapitre08/outils";
import { mur, plein, reliefs } from "./verre";

/** Des briques de verre transparentes reçoivent leurs gélatines, puis la lumière s'allume et la vraie photo apparaît. */
export const TEMPS_MUR = { annonce: 0.3, voiture: 0.95, gele: 1.55, allume: 2.3, photo: 3.05, fin: 3.35 };

const R = [178, 10, 6], F = [104, 3, 5], O = [205, 74, 14], S = [226, 138, 62], T = [4, 128, 104], V = [70, 126, 16], M = [98, 34, 32];
/** Les couleurs de la vraie cover, de haut en bas. */
const COVER = [[T, F, O, F, M, O], [R, S, O, T, V, F], [S, O, T, V, O, F], [T, M, V, O, T, F], [S, V, O, R, V, F], [R, S, T, F, O, M]];
/** Leurs reliefs : 0 fêlures, 1 bulles, 2 carré lisse, 3 vagues. */
const RELIEFS = [[0, 1, 3, 2, 2, 1], [0, 1, 1, 3, 3, 0], [0, 0, 2, 1, 1, 3], [1, 1, 0, 2, 3, 2], [2, 0, 3, 1, 0, 3], [0, 3, 1, 2, 1, 0]];

function briques() {
  const libres = [R, R, F, O, S, T, V, M, S, O];
  const hasard = (n: number) => Math.abs(Math.sin(n * 91.7 + 3.1) * 43758.5453) % 1;
  const data = new Uint8Array(64 * 64 * 4);
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      const [a, b, i] = [x - 32, y - 32, y * 64 + x];
      const couleur = COVER[b]?.[a] ?? libres[Math.floor(hasard(i) * 10)];
      const relief = RELIEFS[b]?.[a] ?? Math.floor(hasard(i + 5000) * 4);
      data.set([...couleur.map((c) => Math.pow(c / 255, 1.5) * 255), relief * 64], i * 4);
    }
  }
  return data;
}

async function lettres(canvas: HTMLElement) {
  const police = getComputedStyle(canvas).fontFamily;
  await document.fonts.load(`200px ${police}`, "COVER").catch(() => {});
  const feuille = document.createElement("canvas");
  [feuille.width, feuille.height] = [1280, 256];
  const encre = feuille.getContext("2d");
  if (!encre) return null;
  encre.font = `236px ${police}`;
  encre.textAlign = "center";
  encre.fillStyle = "#fff";
  encre.scale(1.25, 1);
  [..."COVER"].forEach((lettre, i) => encre.fillText(lettre, (i * 256 + 128) / 1.25, 230));
  return feuille;
}

async function preparer(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;
  const [dessin, fabrique] = [programme(gl, plein, mur), programme(gl, plein, reliefs)];
  if (!dessin || !fabrique) return null;
  const [reponse, titre] = await Promise.all([fetch("/mosaique/cover-photo.webp", { signal }), lettres(canvas)]);
  if (!reponse.ok || !titre) return null;
  const photo = await createImageBitmap(await reponse.blob());

  const coins = tampon(gl, gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]));
  const image = (slot: number, filtre: number, bord: number, remplir: () => void) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + slot);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    remplir();
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtre);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtre === gl.NEAREST ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, bord);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, bord);
    return texture;
  };
  const motif = image(0, gl.LINEAR, gl.CLAMP_TO_EDGE, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1024, 1024, 0, gl.RGBA, gl.UNSIGNED_BYTE, null));
  image(1, gl.NEAREST, gl.REPEAT, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 64, 64, 0, gl.RGBA, gl.UNSIGNED_BYTE, briques()));
  image(2, gl.LINEAR, gl.CLAMP_TO_EDGE, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photo));
  image(3, gl.LINEAR, gl.CLAMP_TO_EDGE, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, titre));

  // Les reliefs du verre sont calculés une fois, puis relus à chaque image.
  const atelier = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, atelier);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, motif, 0);
  gl.viewport(0, 0, 1024, 1024);
  gl.useProgram(fabrique.program);
  brancher(gl, fabrique.a("place"), coins, 2, gl.FLOAT);
  gl.activeTexture(gl.TEXTURE4);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, motif);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

  gl.useProgram(dessin.program);
  brancher(gl, dessin.a("place"), coins, 2, gl.FLOAT);
  ["motif", "briques", "photo", "lettres"].forEach((nom, i) => gl.uniform1i(dessin.u(nom), i));

  const { annonce, gele, allume, photo: vue, fin } = TEMPS_MUR;
  return ({ t, time, wide }: Image) => {
    const forme = canvas.width / canvas.height;
    const avance = smooth(annonce, vue, t);
    // Au début on lit COVER ; à la fin la photo touche le bas de l'écran (téléphone) ou le bord droit (ordinateur).
    const depart = wide ? [0.5, 1.5, Math.max(1.7, 3.1 / forme)] : [2.56, 1.9, 2.62 / forme];
    const large = Math.min(4.5, 8.6 * forme + 0.5);
    const arrivee = wide ? [6 - 3 * forme, 3, 3] : [2.95, 6 - large / 2 / forme, large / 2 / forme];
    const vueDe = (i: number) => lerp(depart[i], arrivee[i], avance);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(dessin.u("taille"), canvas.width, canvas.height);
    gl.uniform2f(dessin.u("centre"), vueDe(0), vueDe(1));
    gl.uniform1f(dessin.u("demi"), vueDe(2));
    const penche = 1 - smooth(gele, vue - 0.1, t);
    gl.uniform2f(dessin.u("tourne"), penche * ((wide ? 0.34 : 0.16) + 0.05 * Math.sin(time * 0.4)), penche * (0.07 + 0.02 * Math.sin(time * 0.55)));
    gl.uniform1f(dessin.u("temps"), time);
    gl.uniform1f(dessin.u("gele"), smooth(gele - 0.05, allume, t));
    gl.uniform1f(dessin.u("allume"), smooth(allume, fin - 0.12, t));
    gl.uniform1f(dessin.u("titre"), 1 - smooth(annonce - 0.1, annonce + 0.2, t));
    gl.uniform2f(dessin.u("debut"), wide ? -2 : 0, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

export function MurScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useScene(canvas, preparer);
  return <canvas ref={canvas} role="img" aria-label="Un mur de briques de verre transparentes. Elles prennent des couleurs, la lumière s'allume et la photo de la cover apparaît : Kayson de profil devant le mur" />;
}
