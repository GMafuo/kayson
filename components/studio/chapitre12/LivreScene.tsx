"use client";

import { useRef } from "react";
import { useScene, type Image } from "../chapitre02/boucle";
import { lerp, smooth } from "../chapitre02/calcul";
import { brancher, programme, tampon } from "../chapitre08/outils";
import { page, POINTS, sol } from "./papier";

/** Les doubles pages du livre, de la fin vers le début, avec le fond et la couleur des numéros. */
const DOUBLES: { g: number; fond: string; encre: string }[] = [
  { g: 70, fond: "#e2511b", encre: "#fff6ec" },
  { g: 68, fond: "#5a120c", encre: "#ffb27a" },
  { g: 64, fond: "#ba9c47", encre: "#fffaf0" },
  { g: 60, fond: "#d08bae", encre: "#fff3f6" },
  { g: 52, fond: "#7c1c1c", encre: "#f6d9d2" },
  { g: 46, fond: "#3b57a0", encre: "#eceef4" },
  { g: 42, fond: "#1b1c1f", encre: "#e4e1da" },
  { g: 34, fond: "#38347f", encre: "#e9e8f4" },
  { g: 28, fond: "#4b4e25", encre: "#e8864a" },
  { g: 24, fond: "#b3355a", encre: "#f1ddd8" },
  { g: 18, fond: "#d95f2b", encre: "#fff6ec" },
  { g: 10, fond: "#3b120d", encre: "#f4ece6" },
  { g: 2, fond: "#efe6d8", encre: "#15120e" },
];
const N = DOUBLES.length;
const DEBUT = 0.08;
const PAS = 0.132;
const TOURNE = 0.25;
const FERME = DEBUT + (N - 1) * PAS + 0.06;
export const TEMPS_LIVRE = { ferme: FERME, phrase: FERME + 0.3, fin: FERME + 0.62 };
const HAUT = 1.427;
const EPAIS = 0.085;
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const FONDS = [...DOUBLES.map((d) => rgb(d.fond)), rgb("#fffaf0")];

/** La courbe d'une feuille : `k` va de 0 (posée à gauche) à 1 (posée à droite). Son bord libre suit avec un peu de retard. */
function courbe(k: number, bas: number, plat: number, mou = 0.42) {
  const points = new Float32Array(POINTS * 2);
  let [x, z] = [0, 0];
  for (let i = 0; i < POINTS; i++) {
    const s = i / (POINTS - 1);
    points.set([x, z + bas * lerp(smooth(0, 0.12, s), 1, plat)], i * 2);
    const creux = 0.62 * Math.exp(-s * 9) * (1 - plat) - 0.05 * s * (1 - plat);
    const local = Math.min(1, Math.max(0, k * (1 + mou) - mou * s));
    const angle = lerp(Math.PI - creux, creux, local * local * (3 - 2 * local));
    x += Math.cos(angle) / (POINTS - 1);
    z += Math.sin(angle) / (POINTS - 1);
  }
  return points;
}

async function preparer(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: true });
  if (!gl) return null;
  const [papier, table] = [programme(gl, ...page), programme(gl, ...sol)];
  if (!papier || !table) return null;

  const noms = [...DOUBLES.map((d) => String(d.g)), "cover", "dos"];
  const textures = await Promise.all(
    noms.map(async (nom) => {
      const reponse = await fetch(`/mosaique/livre/${nom}.webp`, { signal });
      if (!reponse.ok) throw new Error(nom);
      const image = await createImageBitmap(await reponse.blob());
      // Un carré de 1024 permet au téléphone de garder les pages nettes quand elles s'inclinent.
      const carre = document.createElement("canvas");
      [carre.width, carre.height] = [nom === "dos" ? 64 : 1024, 1024];
      carre.getContext("2d")?.drawImage(image, 0, 0, carre.width, 1024);
      image.close();
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, carre);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return texture;
    }),
  );
  const net = gl.getExtension("EXT_texture_filter_anisotropic");
  if (net) {
    for (const texture of textures) {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameterf(gl.TEXTURE_2D, net.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    }
  }

  // Chaque forme est une suite de triangles : point sur la courbe, hauteur, haut (1) ou bas (0) de la pile.
  const forme = (faces: number[][]) => ({ points: tampon(gl, gl.ARRAY_BUFFER, new Float32Array(faces.flat())), nombre: faces.length });
  const carre = (a: number[], b: number[], c: number[], d: number[]) => [a, b, c, b, d, c];
  const pas = Array.from({ length: POINTS - 1 }, (_, i) => i);
  const L = POINTS - 1;
  const feuille = forme(pas.flatMap((i) => carre([i, -0.5, 1], [i + 1, -0.5, 1], [i, 0.5, 1], [i + 1, 0.5, 1])));
  const tranche = forme([...[-0.5, 0.5].flatMap((y) => pas.flatMap((i) => carre([i, y, 0], [i + 1, y, 0], [i, y, 0.985], [i + 1, y, 0.985]))), ...carre([L, -0.5, 0], [L, 0.5, 0], [L, -0.5, 0.985], [L, 0.5, 0.985])]);
  const dos = forme(carre([1, -0.5, 0], [1, 0.5, 0], [1, -0.5, 1], [1, 0.5, 1]));
  const tapis = forme(carre([-1, -1, 0], [1, -1, 0], [-1, 1, 0], [1, 1, 0]));
  gl.enable(gl.DEPTH_TEST);

  const scene = canvas.parentElement;
  const numeros = scene?.querySelectorAll<HTMLElement>(".lv-num span") ?? [];
  let montre = -1;

  return ({ t, time, wide }: Image) => {
    const ratio = canvas.width / canvas.height;
    const etats = DOUBLES.map((_, i) => {
      const debut = i === N - 1 ? FERME : DEBUT + i * PAS;
      return Math.min(1, Math.max(0, (t - debut) / (i === N - 1 ? 0.34 : TOURNE)));
    });
    const fermeture = smooth(0, 1, etats[N - 1]);
    const plat = smooth(0.55, 1, etats[N - 1]);

    // La couleur du chapitre arrive quand sa page passe à la verticale.
    const avance = etats.reduce((somme, k) => somme + smooth(0.25, 0.75, k), 0);
    const ici = Math.min(N, Math.floor(avance));
    const fond = FONDS[ici].map((c, i) => lerp(c, FONDS[Math.min(N, ici + 1)][i], avance - ici));
    const visible = Math.min(N - 1, Math.round(avance));
    if (visible !== montre && numeros.length === 2) {
      montre = visible;
      numeros[0].textContent = String(DOUBLES[visible].g);
      numeros[1].textContent = String(DOUBLES[visible].g + 1);
      scene?.style.setProperty("--encre", DOUBLES[visible].encre);
    }

    // Ouvert, le livre prend la largeur de l'écran ; fermé, on s'approche de la cover.
    const large = lerp(wide ? 3.5 : 2.12, wide ? 3.3 : 1.42, fermeture);
    const loupe = 2.6;
    const cadre = Math.max(large / 2 / ratio, lerp(wide ? 0.98 : 1.55, wide ? 0.98 : 1.4, fermeture));
    const camera = [lerp(wide ? 0.62 : 0.44, 0.26, fermeture) + 0.02 * Math.sin(time * 0.6), cadre * loupe, loupe, lerp(wide ? -0.02 : -0.32, wide ? 0 : -0.26, fermeture) * (wide ? 1 : cadre * 0.55)];
    const pose = [lerp(0, wide ? 0.5 : 0.5, fermeture), 0, lerp(-0.03, 0.07, fermeture) + 0.012 * Math.sin(time * 0.45)];

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const commence = (p: NonNullable<typeof papier>) => {
      gl.useProgram(p.program);
      gl.uniform4fv(p.u("camera"), camera);
      gl.uniform3fv(p.u("pose"), pose);
      gl.uniform1f(p.u("forme"), ratio);
    };
    const trace = (f: typeof feuille, p: NonNullable<typeof papier>) => {
      brancher(gl, p.a("place"), f.points, 3, gl.FLOAT);
      gl.drawArrays(gl.TRIANGLES, 0, f.nombre);
    };
    commence(table);
    const gauche = Math.min(0, courbe(etats[N - 1], 0, 0, 0.07)[POINTS * 2 - 2]);
    gl.uniform4f(table.u("zone"), (gauche + 1) / 2, 0, (1 - gauche) / 2, HAUT / 2);
    gl.uniform3fv(table.u("fond"), fond);
    gl.depthMask(false);
    trace(tapis, table);
    gl.depthMask(true);

    commence(papier);
    gl.uniform1f(papier.u("haut"), HAUT);
    gl.uniform1i(papier.u("devant"), 0);
    gl.uniform1i(papier.u("derriere"), 1);
    const pose2 = (a: number, b: number) => [a, b].forEach((n, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, textures[n]);
    });
    const etage = (i: number, k: number) => EPAIS * lerp((N - i) / (N + 1), (i + 2) / (N + 1), smooth(0, 1, k));
    const leve = etats.findIndex((k) => k < 1);
    const active = leve < 0 ? N - 1 : leve;

    // Les deux piles de pages, puis les feuilles : seules celles qu'on peut voir sont dessinées.
    const gaucheHaute = etats.findIndex((k) => k === 0);
    for (const [k, i] of [[0, gaucheHaute], [1, active - 1]]) {
      if (k === 0 && (i < 0 || i === N - 1)) continue;
      const profil = courbe(k, etage(i, k), k ? plat : 0);
      gl.uniform2fv(papier.u("profil"), profil);
      gl.uniform3f(papier.u("mode"), 1, 1, 1);
      gl.uniform1f(papier.u("epais"), etage(i, k));
      gl.uniform1f(papier.u("ombre"), 0);
      gl.uniform1f(papier.u("bout"), 1);
      trace(tranche, papier);
    }
    for (let i = -1; i < N; i++) {
      const k = i < 0 ? 1 : etats[i];
      if ((k === 1 && i < active - 1 && i !== N - 1) || (k === 0 && i !== gaucheHaute && i !== N - 1)) continue;
      const profil = courbe(k, etage(i, k), i === N - 1 || k === 1 ? plat : 0, i === N - 1 ? 0.07 : 0.42);
      // L'ombre de la feuille qui vole au-dessus.
      const vol = etats.map((e, j) => ({ e, j })).filter(({ e, j }) => e > 0 && e < 1 && j !== i).sort((a, b) => Math.sin(b.e * Math.PI) - Math.sin(a.e * Math.PI))[0];
      const bord = vol ? Math.cos(lerp(Math.PI, 0, smooth(0, 1, vol.e * 1.2 - 0.2))) : 1;
      gl.uniform2fv(papier.u("profil"), profil);
      gl.uniform3f(papier.u("mode"), 0, 1 - plat, i === N - 1 ? 0 : 1);
      gl.uniform1f(papier.u("ombre"), vol && (k === 0 || k === 1) ? 0.42 * Math.sin(vol.e * Math.PI) : 0);
      gl.uniform1f(papier.u("bout"), bord);
      pose2(Math.max(0, i), i + 1);
      trace(feuille, papier);
    }
    if (plat > 0) {
      gl.uniform2fv(papier.u("profil"), new Float32Array(POINTS * 2).map((_, i) => (i % 2 ? EPAIS * lerp(0.4, 1, plat) : -0.002)));
      gl.uniform3f(papier.u("mode"), 2, 0, 0);
      pose2(N + 1, N);
      trace(dos, papier);
    }
  };
}

export function LivreScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useScene(canvas, preparer);
  return <canvas ref={canvas} role="img" aria-label="Le livre Mosaïque ouvert à la fin. Ses pages se tournent à l'envers, chapitre après chapitre, puis il se referme sur sa couverture" />;
}
