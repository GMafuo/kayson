"use client";

import { useRef } from "react";
import { useScene, type Image } from "../chapitre02/boucle";
import { clamp, lerp, smooth } from "../chapitre02/calcul";
import { brancher, chargerMain, programme, tampon } from "./outils";

/** Les mains de la page 56 : elles s'accrochent au mot, puis se desserrent une par une. */
export const TEMPS_MAINS = { arrive: 0, serre: 1.15, lache: 1.3, fin: 2.4 };
// Relief de la peau (plis, tendons, ongles), le même que pour la promesse de la page 01.
const PEAU = "/mosaique/promesse/peau.webp";
const RECUL = 3;
const FLOU = 160;

const pose = `
attribute vec3 fromPoint; attribute vec3 toPoint;
uniform vec3 low; uniform vec3 size; uniform float blend; uniform float miroir; uniform vec3 angles; uniform vec2 poignet; uniform vec3 lieu; uniform float taille; uniform float ratio;
vec2 tour(vec2 p, float a) { return vec2(cos(a) * p.x - sin(a) * p.y, sin(a) * p.x + cos(a) * p.y); }
void placer(inout vec3 p, inout vec3 n) {
  // Le poignet plie : l'avant-bras ne prolonge pas la main tout droit.
  float w = smoothstep(-.035, .055, p.z); vec3 axe = vec3(.012, .012, .012);
  p -= axe; p.yz = tour(p.yz, poignet.x * w); n.yz = tour(n.yz, poignet.x * w); p.xz = tour(p.xz, poignet.y * w); n.xz = tour(n.xz, poignet.y * w); p += axe;
  // Origine au creux de la main ; les doigts pointent vers le bas, le dos vers nous.
  p -= vec3(.012, .03, -.125);
  p = vec3(p.x * miroir, p.z, -p.y); n = vec3(n.x * miroir, n.z, -n.y);
  p.xz = tour(p.xz, angles.z); n.xz = tour(n.xz, angles.z);
  p.yz = tour(p.yz, angles.y); n.yz = tour(n.yz, angles.y);
  p.xy = tour(p.xy, angles.x); n.xy = tour(n.xy, angles.x);
  p = p * taille + lieu;
}
vec4 ecran(vec3 p) { float d = max(.3, ${RECUL.toFixed(1)} - p.z); return vec4(p.x * ${RECUL.toFixed(1)} / ratio, p.y * ${RECUL.toFixed(1)}, (d - 3.) * .4 * d, d); }`;

const vertex = `
attribute vec3 fromNormal; attribute vec3 toNormal; attribute vec2 place; attribute float fromShade; attribute float toShade; attribute vec3 teinte;
varying vec3 vN; varying vec3 vP; varying vec2 vPlace; varying float vO; varying float vBras; varying vec3 vTeinte;
${pose}
void main() {
  vec3 p = low + mix(fromPoint, toPoint, blend) * size, n = mix(fromNormal, toNormal, blend);
  vBras = smoothstep(-.02, .34, p.z); vPlace = place; vTeinte = teinte; vO = mix(fromShade, toShade, blend);
  placer(p, n); vN = n; vP = p; gl_Position = ecran(p);
}`;

const fragment = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
varying vec3 vN; varying vec3 vP; varying vec2 vPlace; varying float vO; varying float vBras; varying vec3 vTeinte;
uniform sampler2D peau; uniform float relief; uniform float braise; uniform vec2 mot;
float haut(vec2 a) { return texture2D(peau, a, .9).r * relief; }
// Reflet d'une peau un peu grasse, plus net sur les ongles.
float reflet(vec3 n, vec3 v, vec3 l, float r) {
  vec3 h = normalize(l + v); float a = r * r, k = max(0., dot(n, h)), d = k * k * (a * a - 1.) + 1.;
  return a * a / (d * d) * (.035 + .965 * pow(1. - max(0., dot(v, h)), 5.)) * max(0., dot(n, l)) * .3;
}
void main() {
  vec3 lisse = normalize(vN), n = lisse, v = normalize(vec3(0., 0., 3.) - vP);
  vec3 px = dFdx(vP), py = dFdy(vP); float ici = haut(vPlace);
  vec2 monte = vec2(haut(vPlace + dFdx(vPlace)), haut(vPlace + dFdy(vPlace))) - ici;
  vec3 r1 = cross(py, n), r2 = cross(n, px); float det = dot(px, r1);
  vec3 penche = abs(det) * n - sign(det) * (monte.x * r1 + monte.y * r2) * mix(.6, .15, vBras);
  n = normalize(mix(n, normalize(penche), step(1e-12, abs(det))));
  float creux = smoothstep(.10, .5, ici / relief), o = vO * mix(.55, 1., creux), ongle = vTeinte.x;
  // Peau noire : seuls les reflets et la braise du mot dessinent les formes.
  vec3 lampe = normalize(vec3(-.5, .62, .72)), dos = normalize(vec3(.75, .35, -.45));
  vec3 vers = vec3(clamp(vP.x, -mot.x, mot.x), clamp(vP.y, -mot.y, mot.y), -.28) - vP; float loin = length(vers); vers /= loin;
  float feu = braise / (.16 + loin * loin * 3.4), rude = mix(.44, .24, ongle), bord = pow(1. - max(0., dot(n, v)), 3.);
  vec3 s = vec3(.0016, .0009, .0009) + vec3(.0038, .0028, .0027) * max(0., dot(lisse * .4 + n * .6, lampe)) * o * (1. + ongle * .6);
  s += vec3(1., .90, .86) * reflet(n, v, lampe, rude) * .10 * o;
  s += vec3(1., .07, .04) * (max(0., dot(n, vers)) * .012 + reflet(n, v, vers, rude) * .22 + bord * .062) * feu * o;
  s += vec3(.8, .10, .07) * (reflet(n, v, dos, rude) * .22 + bord * .03) * o;
  s *= mix(1., .12, vBras);
  s = s * (2.51 * s + .03) / (s * (2.43 * s + .59) + .14);
  gl_FragColor = vec4(pow(clamp(s, 0., 1.), vec3(1. / 2.2)), 1.);
}`;

// Ombre portée : la main en aplat, floutée, posée sur le mot et sur les mains du dessous.
const aplat = `${pose}
uniform vec2 decale;
void main() { vec3 p = low + mix(fromPoint, toPoint, blend) * size, n = vec3(0.); placer(p, n); gl_Position = ecran(p); gl_Position.xy += decale * gl_Position.w; }`;
const plein = `precision mediump float; void main() { gl_FragColor = vec4(1.); }`;
const carre = `attribute vec2 coin; varying vec2 v; void main() { v = coin * .5 + .5; gl_Position = vec4(coin, 0., 1.); }`;
const flou = `precision mediump float; varying vec2 v; uniform sampler2D image; uniform vec2 pas; uniform float force;
void main() {
  float s = texture2D(image, v).r * .2;
  s += (texture2D(image, v + pas).r + texture2D(image, v - pas).r) * .175 + (texture2D(image, v + pas * 2.).r + texture2D(image, v - pas * 2.).r) * .125;
  s += (texture2D(image, v + pas * 3.).r + texture2D(image, v - pas * 3.).r) * .07 + (texture2D(image, v + pas * 4.).r + texture2D(image, v - pas * 4.).r) * .03;
  gl_FragColor = force > 0. ? vec4(vec3(.012, .002, .001) * s * force, s * force) : vec4(s);
}`;

/**
 * Une main : d'où elle vient (degrés), où elle s'accroche (part du mot), quand elle arrive et lâche,
 * sa prise (1 ou 3), le pli de son poignet et sa taille. Celles qui guettent dépassent déjà du bord au départ.
 */
const MAINS = [
  { de: 62, x: 0.62, y: 0.5, arrive: 0, lache: 0.62, prise: 1, plie: [-0.3, 0.16], taille: 1, guette: 1 },
  { de: 205, x: -0.8, y: -0.25, arrive: 0.1, lache: 0.36, prise: 3, plie: [-0.2, -0.2], taille: 0.93, guette: 1 },
  { de: 118, x: -0.5, y: 0.55, arrive: 0.24, lache: 0.82, prise: 3, plie: [-0.34, 0.12], taille: 1.04, guette: 0 },
  { de: 298, x: 0.42, y: -0.6, arrive: 0.32, lache: 0.08, prise: 1, plie: [-0.26, -0.18], taille: 0.95, guette: 1 },
  { de: 342, x: 0.92, y: -0.2, arrive: 0.44, lache: 0.5, prise: 3, plie: [-0.24, 0.2], taille: 1.02, guette: 0 },
  { de: 243, x: -0.3, y: -0.65, arrive: 0.54, lache: 0.7, prise: 1, plie: [-0.32, 0.14], taille: 1, guette: 0 },
  { de: 158, x: -0.95, y: 0.3, arrive: 0.64, lache: 0.2, prise: 1, plie: [-0.22, -0.16], taille: 0.96, guette: 0 },
  { de: 90, x: 0.08, y: 0.45, arrive: 0.78, lache: 1, prise: 3, plie: [-0.36, -0.1], taille: 1.06, guette: 0 },
];

async function preparer(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const relief = new window.Image();
  relief.src = PEAU;
  const [main] = await Promise.all([chargerMain("/mosaique/rouge/main.bin", signal), relief.decode()]);
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  // Le relief de la peau a besoin de cette extension, présente sur tous les téléphones récents.
  if (!gl || !main || !gl.getExtension("OES_standard_derivatives")) return null;
  const [p, ombre, voile] = [programme(gl, vertex, fragment), programme(gl, aplat, plein), programme(gl, carre, flou)];
  if (!p || !ombre || !voile) return null;

  const faces = tampon(gl, gl.ELEMENT_ARRAY_BUFFER, main.faces);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, faces);
  const [formes, normales, ombres, places, teintes, coins] = [main.formes, main.normales, main.ombres, main.places, main.teintes, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])].map((values) => tampon(gl, gl.ARRAY_BUFFER, values));
  const texture = () => {
    const made = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return made;
  };
  const peau = texture();
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, relief);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const fin = gl.getExtension("EXT_texture_filter_anisotropic");
  if (fin) gl.texParameterf(gl.TEXTURE_2D, fin.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  const toiles = [0, 1].map(() => {
    const image = texture();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, FLOU, FLOU, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    const cadre = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, cadre);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, image, 0);
    return { image, cadre };
  });
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const n = main.points;
  const libre = () => {
    for (let i = 0; i < 9; i++) gl.disableVertexAttribArray(i);
  };
  const points = (prog: typeof p, de: number, a: number) => {
    brancher(gl, prog.a("fromPoint"), formes, 3, gl.UNSIGNED_SHORT, true, 6, de * n * 6);
    brancher(gl, prog.a("toPoint"), formes, 3, gl.UNSIGNED_SHORT, true, 6, a * n * 6);
  };
  const passe = (vers: WebGLFramebuffer | null, image: WebGLTexture | null, x: number, y: number, force: number) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, vers);
    gl.bindTexture(gl.TEXTURE_2D, image);
    gl.uniform2f(voile.u("pas"), x, y);
    gl.uniform1f(voile.u("force"), force);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const { arrive, serre, lache } = TEMPS_MAINS;

  return ({ t, time, wide }: Image) => {
    const [large, haut] = [canvas.width, canvas.height];
    const ratio = large / haut;
    const taille = wide ? 4 : Math.min(3.5, ratio * 5.7);
    const [mx, my] = wide ? [Math.min(ratio * 0.62, 1), 0.3] : [ratio * 0.72, 0.2];
    const etreinte = smooth(arrive + 0.7, serre, t) * (1 - smooth(lache, lache + 0.4, t));
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, large, haut);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    MAINS.forEach((m, i) => {
      const debut = arrive + m.arrive * 0.75;
      const depart = lache + m.lache * 0.6;
      const vient = smooth(debut, debut + 0.36, t);
      const part = smooth(depart, depart + 0.42, t);
      if (part >= 1 || (!vient && !m.guette)) return;
      // Les doigts s'ouvrent avant que le bras recule.
      const ferme = smooth(debut + 0.2, debut + 0.42, t) * (1 - smooth(depart - 0.04, depart + 0.18, t));
      const angle = (m.de * Math.PI) / 180;
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      const serrage = 1 - 0.3 * etreinte;
      const [bx, by] = [m.x * mx * serrage, m.y * my * serrage];
      // Distance jusqu'au bord de l'écran, dans la direction du bras.
      const bord = Math.min((ratio * Math.sign(cos) - bx) / (cos || 1e-6), (Math.sign(sin) - by) / (sin || 1e-6));
      const recul = (1 - vient) * (bord + (m.guette ? 0.02 : 0.4) * (taille / 3.5)) + part * part * (bord + 0.55);
      const vie = Math.sin(time * (0.9 + i * 0.13) + i * 2.1);
      const tremble = ferme * etreinte * 0.004;
      const cherche = (1 - ferme) * 0.026;
      const x = bx + cos * recul + vie * cherche + Math.sin(time * 31 + i * 5) * tremble;
      const y = by + sin * recul + Math.cos(time * 0.8 + i) * cherche + Math.cos(time * 27 + i * 3) * tremble;
      const [de, a] = ferme < 0.6 ? [0, m.prise] : [m.prise, m.prise + 1];
      const blend = ferme < 0.6 ? clamp(ferme / 0.6 + 0.12 * (vie + 1) * (1 - ferme / 0.6)) : clamp(lerp(0.15, 1, etreinte) * ((ferme - 0.6) / 0.4));
      const poser = (prog: typeof p) => {
        gl.useProgram(prog.program);
        libre();
        points(prog, de, a);
        gl.uniform3fv(prog.u("low"), main.min);
        gl.uniform3fv(prog.u("size"), main.size);
        gl.uniform1f(prog.u("ratio"), ratio);
        gl.uniform1f(prog.u("taille"), taille * m.taille);
        gl.uniform1f(prog.u("blend"), blend);
        gl.uniform1f(prog.u("miroir"), i % 2 ? -1 : 1);
        gl.uniform2f(prog.u("poignet"), m.plie[0] * lerp(0.35, 1, ferme), m.plie[1]);
        gl.uniform3f(prog.u("angles"), angle - Math.PI / 2 + vie * 0.05 * (1 - ferme), lerp(-0.12, 0.05, ferme), (i % 3) * 0.2 - 0.2 + vie * 0.05 * (1 - ferme));
        gl.uniform3f(prog.u("lieu"), x, y, 0.05 + 0.2 * (1 - ferme));
      };

      // 1. L'ombre, d'autant plus décollée que la main est loin du mot.
      const leve = 1 - ferme;
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, toiles[0].cadre);
      gl.viewport(0, 0, FLOU, FLOU);
      gl.clear(gl.COLOR_BUFFER_BIT);
      poser(ombre);
      gl.uniform2f(ombre.u("decale"), lerp(0.02, 0.07, leve) / ratio, -lerp(0.025, 0.08, leve));
      gl.drawElements(gl.TRIANGLES, main.faces.length, gl.UNSIGNED_SHORT, 0);
      gl.useProgram(voile.program);
      libre();
      brancher(gl, voile.a("coin"), coins, 2, gl.FLOAT);
      const pas = lerp(0.0045, 0.011, leve);
      passe(toiles[1].cadre, toiles[0].image, pas / Math.max(ratio, 0.5), 0, 0);
      gl.viewport(0, 0, large, haut);
      gl.enable(gl.BLEND);
      passe(null, toiles[1].image, 0, pas, lerp(0.8, 0.45, leve));

      // 2. La main, toujours devant celles déjà posées.
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      poser(p);
      brancher(gl, p.a("fromNormal"), normales, 3, gl.BYTE, true, 3, de * n * 3);
      brancher(gl, p.a("toNormal"), normales, 3, gl.BYTE, true, 3, a * n * 3);
      brancher(gl, p.a("fromShade"), ombres, 1, gl.UNSIGNED_BYTE, true, 1, de * n);
      brancher(gl, p.a("toShade"), ombres, 1, gl.UNSIGNED_BYTE, true, 1, a * n);
      brancher(gl, p.a("place"), places, 2, gl.UNSIGNED_SHORT, true);
      brancher(gl, p.a("teinte"), teintes, 3, gl.UNSIGNED_BYTE, true);
      gl.bindTexture(gl.TEXTURE_2D, peau);
      gl.uniform1f(p.u("relief"), main.relief * taille * m.taille);
      gl.uniform2f(p.u("mot"), mx, my);
      gl.uniform1f(p.u("braise"), lerp(1, 0.75, etreinte) + 0.05 * Math.sin(time * 2.2));
      gl.drawElements(gl.TRIANGLES, main.faces.length, gl.UNSIGNED_SHORT, 0);
    });
  };
}

export function MainsScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useScene(canvas, preparer);
  return <canvas ref={canvas} role="img" aria-label="Des mains sortent du noir de tous les côtés et s'accrochent au mot Rouge, puis se desserrent une par une" />;
}
