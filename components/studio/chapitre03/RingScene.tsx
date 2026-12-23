"use client";

import { useRef } from "react";
import { useScene, type Image } from "../chapitre02/boucle";
import { clamp, lerp, lerpVec, mul, slerp, smooth, spin, turn, type Quat, type Vec } from "../chapitre02/calcul";

// Le ring, les deux silhouettes et leurs gestes viennent de Blender : 3d/poumpoum/ring.py.
const SOURCE = "/mosaique/poumpoum/ring.bin";
export const TEMPS = { autour: 1.1, jab: 3.3, reponse: 4.15, baisse: 5.1, enlace: 6.3, fin: 9 };

type Geste = "garde" | "jab" | "esquive" | "baisse" | "danseLui" | "danseElle";
type Objet = { nom: string; points: number; triangles: number; min: number[]; max: number[]; positions: number; faces: number; normales: number; genre: number; os?: number; poids?: number };
type Header = { objets: Objet[]; gestes: Record<Geste, [number, number]>; tours: number; pas: number; ecart: number; demi: number; os: { nom: string; parent: number; pivot: Vec }[] };

const vertex = (bones: number) => `
attribute vec3 position; attribute vec3 normal; attribute float kind; attribute vec4 joints; attribute vec4 weights;
uniform vec4 bones[${bones * 3}]; uniform vec3 low; uniform vec3 size; uniform float skinned; uniform float couche; uniform vec3 lamp;
uniform vec3 eye; uniform vec3 across; uniform vec3 above; uniform vec3 ahead; uniform vec2 zoom; uniform vec2 shift;
varying vec3 vNormal; varying vec3 vWorld; varying float vKind; varying vec3 vRest;
void main() {
  vec3 p = low + position * size, n = normal; vRest = p; vKind = kind;
  if (skinned > .5) {
    vec4 r0 = vec4(0.), r1 = vec4(0.), r2 = vec4(0.);
    for (int i = 0; i < 4; i++) {
      float w = i == 0 ? weights.x : i == 1 ? weights.y : i == 2 ? weights.z : weights.w;
      int b = int((i == 0 ? joints.x : i == 1 ? joints.y : i == 2 ? joints.z : joints.w) + .5) * 3;
      r0 += bones[b] * w; r1 += bones[b + 1] * w; r2 += bones[b + 2] * w;
    }
    vec4 q = vec4(p, 1.);
    p = vec3(dot(r0, q), dot(r1, q), dot(r2, q)); n = vec3(dot(r0.xyz, normal), dot(r1.xyz, normal), dot(r2.xyz, normal));
  }
  // L'ombre : le même corps, couché sur le sol dans l'axe de la lampe.
  if (couche > .5) p = vec3(p.xy - lamp.xy * max(p.z, 0.) / lamp.z, .005);
  vNormal = n; vWorld = p;
  vec3 d = p - eye; float depth = dot(d, ahead);
  gl_Position = vec4(dot(d, across) * zoom.x + shift.x * depth, dot(d, above) * zoom.y + shift.y * depth, 1.05 * depth - 1.2, depth);
}`;

const fragment = `
precision highp float;
varying vec3 vNormal; varying vec3 vWorld; varying float vKind; varying vec3 vRest;
uniform float couche; uniform vec3 lamp; uniform vec3 eye; uniform float grainAt; uniform float warm;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float star(vec2 p, float r) {
  float a = atan(p.x, p.y), s = 6.2832 / 5.; a = mod(a + s * .5, s) - s * .5;
  vec2 q = length(p) * vec2(cos(a), abs(sin(a))) - vec2(r, 0.);
  vec2 e = r * .4 * vec2(cos(s * .5), sin(s * .5)) - vec2(r, 0.);
  return (e.x * q.y - e.y * q.x) / length(e);
}
void main() {
  int k = int(vKind + .5);
  vec3 pale = vec3(.955, .845, .825), rose = vec3(.72, .17, .33), blue = vec3(.175, .165, .47);
  float pool = 1. - smoothstep(1.2, 3.6, length(vWorld.xy)) * mix(.36, .62, warm);
  vec3 color;
  if (k == 10) {
    float d = star(vWorld.xy, .92), e = .012;
    color = mix(pale, blue * 1.15, smoothstep(e, -e, d)); // étoile claire, tapis bleu nuit
    color = mix(color, rose, smoothstep(2.17, 2.18, max(abs(vWorld.x), abs(vWorld.y))));
  }
  if (couche > .5) {
    if (k > 9 && k < 13) discard;
    if (max(abs(vWorld.x), abs(vWorld.y)) > 2.48) discard;
    float d = star(vWorld.xy, .92);
    color = max(abs(vWorld.x), abs(vWorld.y)) > 2.17 ? rose * .62 : mix(vec3(.70, .46, .52), vec3(.10, .09, .30), smoothstep(.012, -.012, d));
    gl_FragColor = vec4(color * pool + (hash(floor(gl_FragCoord.xy / 1.5) + grainAt) - .5) * .035, 1.); return;
  }
  if (k != 10) {
    vec3 v = normalize(eye - vWorld), n = normalize(vNormal);
    if (dot(n, v) < 0.) n = -n;
    float key = max(0., dot(n, lamp)), edge = pow(1. - max(0., dot(n, v)), 2.4), shine = pow(max(0., dot(reflect(-lamp, n), v)), 20.), up = n.z * .5 + .5;
    vec3 rim = vec3(1., .62, .66);
    float back = pow(1. - max(0., dot(n, v)), 3.);
    // La tenue se dessine sur le corps au repos : bande de côté, ceinture, semelle.
    float leg = abs(vRest.x) - .105, belt = step(.980, vRest.z);
    float stripe = step(abs(vRest.y + .004), .024) * step(.045, leg);
    bool her = k == 4 || k == 5 || k == 6 || k == 7 || k > 18;
    if (k == 0 || k == 4) {
      // Peau en noir et blanc comme les photos du livre ; le visage reste dans l'ombre.
      vec3 base = her ? vec3(.98, .70, .70) : vec3(.93, .80, .80);
      float face = smoothstep(1.50, 1.56, vRest.z) * smoothstep(-.06, -.12, vRest.y);
      color = base * (.44 + key * .50 + up * .14) * (1. - .34 * face) + edge * rim * .16 * up + shine * .05;
    } else if (k == 1 || k == 5) {
      vec3 base = her ? vec3(.70, .13, .30) : vec3(.085, .070, .10);
      base = mix(base, her ? vec3(.95, .84, .82) : rose * 1.12, max(belt, stripe));
      color = base * (.42 + key * .72 + up * .10) + pow(shine, .6) * (her ? .16 : .13) + back * rim * .10 * up;
    } else if (k == 8 || k == 19) color = (her ? vec3(.95, .84, .82) : vec3(.075, .062, .085)) * (.45 + key * .62 + up * .10) + edge * rim * .12 * up;
    else if (k == 9 || k == 20) {
      vec3 base = her ? vec3(.95, .84, .82) : vec3(.070, .058, .080);
      base = mix(base, her ? rose : vec3(.93, .82, .80), max(step(vRest.z, .0135), step(.281, vRest.z)));
      color = base * (.45 + key * .62) + shine * .22 + edge * rim * .08 * up;
    } else if (k == 18 || k == 21) color = (her ? rose : vec3(.95, .87, .85)) * (.55 + key * .5);
    else if (k == 2) color = vec3(.17, .090, .055) * (.55 + key * 1.05 + up * .20) + shine * vec3(.16, .11, .08); // brun foncé
    else if (k == 3) color = vec3(.74, .10, .22) * (.40 + key * .78) + shine * .60 + edge * .08;
    else if (k == 6) color = vec3(.29, .155, .092) * (.50 + key * .95 + up * .15) + shine * vec3(.18, .13, .09); // brun, un ton plus clair
    else if (k == 7) color = vec3(.96, .87, .85) * (.48 + key * .56) + shine * .25;
    else if (k == 11) color = blue * (.55 + .35 * abs(n.y));
    else if (k == 12) color = vec3(.93, .82, .80) * .8;
    else if (k == 13) color = rose * (.5 + key * .6) + shine * .3;
    else if (k == 14) color = blue * (.6 + key * .8) + shine * .3;
    else if (k == 15) color = vec3(.10, .09, .13) + shine * .5;
    else if (k == 16) color = vec3(.97, .90, .88) * (.6 + key * .45);
    else color = rose * (.6 + key * .6) + shine * .2;
  }
  color *= pool;
  gl_FragColor = vec4(color + (hash(floor(gl_FragCoord.xy / 1.5) + grainAt) - .5) * .035, 1.);
}`;

type Pas = { geste: Geste; phase: number; part: number };

async function preparer(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const reponse = await fetch(SOURCE, { signal });
  if (!reponse.ok) return null;
  const data = await reponse.arrayBuffer();
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const length = new DataView(data).getUint32(0, true);
  const header: Header = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, length)));
  const start = 4 + length;
  const { os, gestes } = header;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex(os.length)], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);

  const load = (target: number, values: AllowSharedBufferSource) => {
    const made = gl.createBuffer();
    gl.bindBuffer(target, made);
    gl.bufferData(target, values, gl.STATIC_DRAW);
    return made;
  };
  const slots = Object.fromEntries(["position", "normal", "kind", "joints", "weights"].map((name) => [name, gl.getAttribLocation(program, name)]));
  const objects = Object.fromEntries(
    header.objets.map((o) => [o.nom, {
      ...o,
      index: load(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(data, start + o.faces, o.triangles * 3)),
      place: load(gl.ARRAY_BUFFER, new Uint16Array(data, start + o.positions, o.points * 3)),
      normal: load(gl.ARRAY_BUFFER, new Int8Array(data, start + o.normales, o.points * 3)),
      kinds: load(gl.ARRAY_BUFFER, new Uint8Array(data, start + o.genre, o.points)),
      joints: o.os === undefined ? null : load(gl.ARRAY_BUFFER, new Uint8Array(data, start + o.os, o.points * 4)),
      weights: o.poids === undefined ? null : load(gl.ARRAY_BUFFER, new Uint8Array(data, start + o.poids, o.points * 4)),
    }]),
  );
  const total = Object.values(gestes).reduce((sum, [, n]) => sum + n, 0);
  const turns = new Int16Array(data, start + header.tours, total * os.length * 4);
  const shifts = new Int16Array(data, start + header.pas, total * 3);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = Object.fromEntries(["bones", "low", "size", "skinned", "couche", "lamp", "eye", "across", "above", "ahead", "zoom", "shift", "grainAt", "warm"].map((name) => [name, at(name)]));

  /** Une image d'un geste, entre deux clés ; les boucles se referment, les coups s'arrêtent au bout. */
  const cle = ({ geste, phase }: Pas) => {
    const [first, count] = gestes[geste];
    const loop = geste !== "jab" && geste !== "esquive";
    const f = loop ? (((phase % 1) + 1) % 1) * count : clamp(phase) * (count - 1);
    const a = Math.floor(f);
    const b = loop ? (a + 1) % count : Math.min(a + 1, count - 1);
    return { a: first + (loop ? a % count : a), b: first + b, k: f - a };
  };
  const quat = (image: number, bone: number): Quat => {
    const i = (image * os.length + bone) * 4;
    return [turns[i] / 32767, turns[i + 1] / 32767, turns[i + 2] / 32767, turns[i + 3] / 32767];
  };
  const matrices = new Float32Array(os.length * 12);
  /** Pose un corps au sol : une suite de gestes fondus l'un dans l'autre, une place et un cap. */
  const corps = (pas: Pas[], place: Vec, heading: number, s: number) => {
    const live = pas.filter((p, i) => !i || p.part > 0).map((p) => ({ ...cle(p), part: p.part }));
    const around = turn([0, 0, 1], heading);
    const world: Quat[] = [];
    const heads: Vec[] = [];
    os.forEach((bone, i) => {
      let q = quat(live[0].a, i);
      live.forEach((one, n) => {
        const now = slerp(quat(one.a, i), quat(one.b, i), one.k);
        q = n ? slerp(q, now, one.part) : now;
      });
      const [x, y, z] = bone.pivot;
      let head: Vec;
      if (bone.parent < 0) {
        let move: Vec = [0, 0, 0];
        live.forEach((one, n) => {
          const pick = (image: number): Vec => [shifts[image * 3] / 32767, shifts[image * 3 + 1] / 32767, shifts[image * 3 + 2] / 32767];
          const now = lerpVec(pick(one.a), pick(one.b), one.k);
          move = n ? lerpVec(move, now, one.part) : now;
        });
        const v = spin(around, [x + move[0], y + move[1], z + move[2]]);
        head = [place[0] + v[0] * s, place[1] + v[1] * s, place[2] + v[2] * s];
        q = mul(around, q);
      } else {
        const parent = os[bone.parent].pivot;
        const v = spin(world[bone.parent], [x - parent[0], y - parent[1], z - parent[2]]);
        head = [heads[bone.parent][0] + v[0] * s, heads[bone.parent][1] + v[1] * s, heads[bone.parent][2] + v[2] * s];
        q = mul(world[bone.parent], q);
      }
      const size = Math.hypot(...q);
      world[i] = q.map((c) => c / size) as Quat;
      heads[i] = head;
      const [a, b, c] = [spin(world[i], [s, 0, 0]), spin(world[i], [0, s, 0]), spin(world[i], [0, 0, s])];
      const back = spin(world[i], [x * s, y * s, z * s]);
      for (let row = 0; row < 3; row++) matrices.set([a[row], b[row], c[row], head[row] - back[row]], i * 12 + row * 4);
    });
  };
  const draw = (nom: string, cast: boolean) => {
    const o = objects[nom];
    const bind = (name: string, buffer: WebGLBuffer | null, parts: number, type: number, unit: boolean) => {
      if (!buffer) return gl.disableVertexAttribArray(slots[name]);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(slots[name]);
      gl.vertexAttribPointer(slots[name], parts, type, unit, 0, 0);
    };
    bind("position", o.place, 3, gl.UNSIGNED_SHORT, true);
    bind("normal", o.normal, 3, gl.BYTE, true);
    bind("kind", o.kinds, 1, gl.UNSIGNED_BYTE, false);
    bind("joints", o.joints, 4, gl.UNSIGNED_BYTE, false);
    bind("weights", o.weights, 4, gl.UNSIGNED_BYTE, true);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.index);
    gl.uniform3fv(u.low, o.min);
    gl.uniform3fv(u.size, o.max.map((v, i) => v - o.min[i]));
    gl.uniform1f(u.skinned, o.joints ? 1 : 0);
    if (o.joints) gl.uniform4fv(u.bones, matrices);
    for (const pass of cast ? [0, 1] : [0]) {
      gl.uniform1f(u.couche, pass);
      gl.drawElements(gl.TRIANGLES, o.triangles * 3, gl.UNSIGNED_SHORT, 0);
    }
  };

  return ({ t, time, wide }: Image) => {
    const { autour, jab, reponse, baisse, enlace, fin } = TEMPS;
    const [w, h] = [canvas.width, canvas.height];
    const down = smooth(baisse - 0.1, baisse + 0.45, t);
    const hug = smooth(enlace - 0.45, enlace + 0.15, t);
    // L'écart : des coins opposés jusqu'aux bras l'un de l'autre.
    let gap = lerp(2.7, 1.55, smooth(autour - 0.6, autour + 0.9, t));
    gap = lerp(gap, 1.0, smooth(jab - 0.7, jab - 0.15, t));
    gap = lerp(gap, 1.15, down);
    gap = lerp(gap, header.ecart, hug);
    const around = 45 + 325 * smooth(autour - 0.5, jab - 0.1, t) + 22 * smooth(jab - 0.1, enlace, t) + hug * 24 * Math.sin(time * 0.3) + 40 * smooth(enlace, fin, t);
    const angle = (around * Math.PI) / 180;
    const bounce = time * 1.15;
    const window_ = (from: number) => smooth(from - 0.02, from + 0.06, t) * (1 - smooth(from + 0.62, from + 0.7, t));
    const phase = (from: number) => clamp((t - from) / 0.7);
    const danse = time / 4.4;
    const lui: Pas[] = [
      { geste: "garde", phase: bounce, part: 1 }, { geste: "jab", phase: phase(jab), part: window_(jab) }, { geste: "esquive", phase: phase(reponse), part: window_(reponse) },
      { geste: "baisse", phase: time / 4, part: down }, { geste: "danseLui", phase: danse, part: hug },
    ];
    const elle: Pas[] = [
      { geste: "garde", phase: bounce * 1.07 + 0.4, part: 1 }, { geste: "esquive", phase: phase(jab), part: window_(jab) }, { geste: "jab", phase: phase(reponse), part: window_(reponse) },
      { geste: "baisse", phase: time / 4 + 0.35, part: down }, { geste: "danseElle", phase: danse, part: hug },
    ];

    // La caméra descend des cintres jusqu'à eux.
    const close = smooth(baisse, enlace + 0.7, t);
    const mid = smooth(0.3, jab - 0.3, t);
    const height = lerp(lerp(66, 42, mid), 17, close);
    const far = lerp(lerp(wide ? 9.2 : 12.6, wide ? 5.9 : 7.9, mid), wide ? 4.0 : 4.7, close);
    const turnCam = lerp(-90 - 24, -90 + 30, smooth(0, enlace, t)) + 24 * smooth(enlace, fin, t);
    const [ch, sh, ct, st] = [Math.cos((height * Math.PI) / 180), Math.sin((height * Math.PI) / 180), Math.cos((turnCam * Math.PI) / 180), Math.sin((turnCam * Math.PI) / 180)];
    const target: Vec = [0, 0, lerp(0.35, 0.95, close)];
    const ahead: Vec = [-ch * ct, -ch * st, -sh];
    const across: Vec = [-st, ct, 0];
    const above: Vec = [-sh * ct, -sh * st, ch];
    const eye: Vec = [target[0] - ahead[0] * far, target[1] - ahead[1] * far, target[2] - ahead[2] * far];
    const focal = 2.6;
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3fv(u.eye, eye);
    gl.uniform3fv(u.across, across);
    gl.uniform3fv(u.above, above);
    gl.uniform3fv(u.ahead, ahead);
    gl.uniform2f(u.zoom, wide ? (focal * h) / w : focal * (h / w) * 0.86, wide ? focal : focal * 0.86);
    gl.uniform2f(u.shift, wide ? 0.36 : 0, wide ? -0.08 : lerp(-0.2, -0.26, close));
    const lamp: Vec = [-0.62, 0.38, 0.68];
    const size = Math.hypot(...lamp);
    gl.uniform3fv(u.lamp, lamp.map((c) => c / size));
    gl.uniform1f(u.grainAt, Math.floor(time * 12) % 97);
    gl.uniform1f(u.warm, close);
    draw("ring", true);
    // Chacun regarde l'autre ; le personnage de Blender regarde vers -Y.
    const half = gap / 2;
    corps(lui, [Math.cos(angle) * half, Math.sin(angle) * half, 0], around - 90, 1);
    draw("lui", true);
    corps(elle, [-Math.cos(angle) * half, -Math.sin(angle) * half, 0], around + 90, 0.94);
    draw("elle", true);
  };
}

export function RingScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useScene(canvas, preparer);
  return <canvas ref={canvas} role="img" aria-label="Kayson et sa partenaire en tenue de boxe sur un ring, qui se tournent autour puis dansent enlacées" />;
}
