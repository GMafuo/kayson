"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { partage } from "./partage";

// Le personnage 3D et sa chute viennent de Blender : 3d/chute/ (modele.py, animation.py).
// corps.bin contient le maillage et, pour chaque image, la rotation de chaque os.
const SOURCE = "/mosaique/chute/corps.bin";

type Header = {
  points: number;
  triangles: number;
  images: number; // la chute, commandée par le défilement
  entree: number; // puis son arrivée à l'ouverture de la page
  boucle: number; // puis l'attente, en boucle
  min: number[];
  max: number[];
  os: { nom: string; parent: number; pivot: [number, number, number] }[];
};

type Quat = [number, number, number, number]; // w, x, y, z

const multiply = (a: Quat, b: Quat): Quat => [
  a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
  a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
  a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
  a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
];

const rotate = (q: Quat, x: number, y: number, z: number) => {
  const tx = 2 * (q[2] * z - q[3] * y);
  const ty = 2 * (q[3] * x - q[1] * z);
  const tz = 2 * (q[1] * y - q[2] * x);
  return [x + q[0] * tx + q[2] * tz - q[3] * ty, y + q[0] * ty + q[3] * tx - q[1] * tz, z + q[0] * tz + q[1] * ty - q[2] * tx];
};

/** Petits mouvements ajoutés en direct : il continue de tomber quand le doigt s'arrête. */
const sway: Record<string, number> = {
  ventre: 0.035, thorax: 0.04, cou: 0.05, tete: 0.06, bras: 0.17, avantbras: 0.15, main: 0.16, doigts: 0.1, cuisse: 0.1, tibia: 0.13, pied: 0.12, ourlet: 0.1,
};

const vertexShader = (bones: number) => `
attribute vec3 position; attribute vec3 normal; attribute float kind; attribute vec4 joints; attribute vec4 weights;
uniform vec4 bones[${bones * 3}]; uniform vec3 low; uniform vec3 size; uniform vec3 center; uniform float time; uniform float wind;
varying vec3 vNormal; varying vec3 vEye; varying float vKind;
void main() {
  vec3 p = low + position * size;
  // Le bas du jean claque dans l'air, les boucles frémissent.
  float hem = kind > 1.5 && kind < 2.5 ? smoothstep(.55, .12, p.z) : 0.;
  float curl = kind > 2.5 ? 1. : 0.;
  p += normal * wind * (hem * .009 * sin(time * 17. + p.z * 38. + p.x * 21. + p.y * 30.) + curl * .0035 * sin(time * 21. + p.x * 70. + p.z * 60.));
  vec4 r0 = vec4(0.), r1 = vec4(0.), r2 = vec4(0.);
  for (int i = 0; i < 4; i++) {
    float w = i == 0 ? weights.x : i == 1 ? weights.y : i == 2 ? weights.z : weights.w;
    int b = int((i == 0 ? joints.x : i == 1 ? joints.y : i == 2 ? joints.z : joints.w) + .5) * 3;
    r0 += bones[b] * w; r1 += bones[b + 1] * w; r2 += bones[b + 2] * w;
  }
  vec4 q = vec4(p, 1.);
  vec3 world = vec3(dot(r0, q), dot(r1, q), dot(r2, q)) - center;
  vNormal = vec3(dot(r0.xyz, normal), dot(r1.xyz, normal), dot(r2.xyz, normal));
  // Objectif à 7 m, de face ; le cadre fait 2,86 m de côté à hauteur du corps.
  float depth = 7. + world.y;
  vEye = vec3(world.x, depth, world.z);
  vKind = kind;
  gl_Position = vec4(world.x * 4.889, world.z * 4.889, (depth - 7.) / 2. * depth, depth);
}`;

const fragmentShader = `
precision mediump float;
varying vec3 vNormal; varying vec3 vEye; varying float vKind;
void main() {
  vec3 n = normalize(vNormal);
  float facing = max(0., -dot(n, normalize(vEye)));
  float edge = pow(1. - facing, 2.6);
  // Contre-jour : une silhouette noire, avec juste un filet de lumière sur les bords.
  float back = max(0., dot(n, normalize(vec3(-.45, .35, .82))));
  float side = max(0., dot(n, normalize(vec3(.75, -.1, -.2))));
  float skin = vKind < 1.5 ? 1. : vKind < 2.5 ? .7 : .6;
  float light = .0014 + skin * (back * (.0012 + .15 * edge * edge) + side * .03 * edge * edge);
  // L'intérieur du jean reste dans l'ombre.
  if (!gl_FrontFacing) light = .0012;
  gl_FragColor = vec4(pow(vec3(1., .93, .87) * light, vec3(1. / 2.2)), 1.);
}`;

function start(canvas: HTMLCanvasElement, data: ArrayBuffer, body: HTMLElement) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const length = new DataView(data).getUint32(0, true);
  const header: Header = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, length)));
  const { points, triangles, images, entree, boucle, os } = header;
  const total = images + entree + boucle;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader(os.length)], [gl.FRAGMENT_SHADER, fragmentShader]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  let offset = 4 + length;
  const take = (bytes: number) => {
    const from = offset;
    offset += bytes;
    return data.slice(from, offset);
  };
  const attribute = (name: string, bytes: ArrayBuffer, size: number, type: number, normalized: boolean, stride: number) => {
    const place = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, size, type, normalized, stride, 0);
  };
  attribute("position", take(points * 6), 3, gl.UNSIGNED_SHORT, true, 6);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, take(triangles * 6), gl.STATIC_DRAW);
  const turns = new Int16Array(take(total * os.length * 8));
  const shifts = new Int16Array(take(total * 6));
  attribute("normal", take(points * 3), 3, gl.BYTE, true, 3);
  attribute("kind", take(points), 1, gl.UNSIGNED_BYTE, false, 1);
  attribute("joints", take(points * 4), 4, gl.UNSIGNED_BYTE, false, 4);
  attribute("weights", take(points * 4), 4, gl.UNSIGNED_BYTE, true, 4);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const places = { bones: uniform("bones"), time: uniform("time"), wind: uniform("wind") };
  gl.uniform3fv(uniform("low"), header.min);
  gl.uniform3fv(uniform("center"), os[0].pivot);
  gl.uniform3fv(uniform("size"), header.max.map((value, i) => value - header.min[i]));
  gl.enable(gl.DEPTH_TEST);

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const amounts = os.map(({ nom }) => sway[nom.split(".")[0]] ?? 0);
  const matrices = new Float32Array(os.length * 12);
  partage.data = data;
  partage.matrices = matrices;
  const world: Quat[] = [];
  const heads: number[][] = [];
  const target = () => Math.min(1, Math.max(0, Number(body.dataset.chute ?? 0)));
  let progress = target();
  let speed = 0;
  let time = 0;

  const between = (a: Quat, b: Quat, mix: number): Quat => {
    const sign = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
    const q = a.map((value, k) => value * (1 - mix) + b[k] * mix * sign);
    const size = Math.hypot(...q);
    return q.map((value) => value / size) as Quat;
  };
  const turnAt = (image: number, bone: number) => {
    const a = (image * os.length + bone) * 4;
    return [turns[a], turns[a + 1], turns[a + 2], turns[a + 3]] as Quat;
  };

  function draw() {
    const at = progress * (images - 1);
    const from = Math.min(images - 2, Math.floor(at));
    const mix = at - from;
    // Avant le défilement, il tombe déjà : l'entrée, puis la boucle. Le doigt prend ensuite le relais.
    const ease = Math.min(1, progress / 0.09);
    const waiting = still ? 0 : 1 - ease * ease * (3 - 2 * ease);
    const beat = time * 30;
    const wait = Math.floor(beat);
    const image = (n: number) => images + (n < entree ? n : entree + ((n - entree) % boucle));
    os.forEach((bone, i) => {
      let q = between(turnAt(from, i), turnAt(from + 1, i), mix);
      if (waiting) q = between(q, between(turnAt(image(wait), i), turnAt(image(wait + 1), i), beat - wait), waiting);
      const amount = still ? 0 : amounts[i] / 2;
      if (amount) {
        const s = (rate: number, phase: number) => Math.sin(time * rate + i * phase) * 0.7 + Math.sin(time * rate * 1.73 + i * phase * 2.1) * 0.3;
        q = multiply(q, [1, s(1.9, 1.7) * amount, s(1.5, 2.9) * amount * 0.7, s(1.7, 4.1) * amount * 0.7]);
        const length = Math.hypot(...q);
        q = q.map((value) => value / length) as Quat;
      }
      const [x, y, z] = bone.pivot;
      let head: number[];
      if (bone.parent < 0) {
        const roll = still ? 0 : Math.sin(time * 0.62) * 0.045;
        q = multiply([Math.cos(roll), Math.sin(time * 0.47) * (still ? 0 : 0.05), Math.sin(roll), 0], q);
        const shiftAt = (n: number, k: number) => shifts[n * 3 + k] / 32767;
        const shift = [0, 1, 2].map((k) => {
          const fall = shiftAt(from, k) * (1 - mix) + shiftAt(from + 1, k) * mix;
          return waiting ? fall * (1 - waiting) + (shiftAt(image(wait), k) * (1 - beat + wait) + shiftAt(image(wait + 1), k) * (beat - wait)) * waiting : fall;
        });
        head = [x + shift[0] + (still ? 0 : Math.sin(time * 0.71) * 0.025), y + shift[1], z + shift[2] + (still ? 0 : Math.sin(time * 1.13) * 0.035)];
        world[i] = q;
      } else {
        const parent = os[bone.parent].pivot;
        const v = rotate(world[bone.parent], x - parent[0], y - parent[1], z - parent[2]);
        head = heads[bone.parent].map((value, k) => value + v[k]);
        world[i] = multiply(world[bone.parent], q);
      }
      heads[i] = head;
      const columns = [rotate(world[i], 1, 0, 0), rotate(world[i], 0, 1, 0), rotate(world[i], 0, 0, 1)];
      const back = rotate(world[i], x, y, z);
      for (let row = 0; row < 3; row++) matrices.set([columns[0][row], columns[1][row], columns[2][row], head[row] - back[row]], i * 12 + row * 4);
    });
    gl!.uniform4fv(places.bones, matrices);
    gl!.uniform1f(places.time, time);
    gl!.uniform1f(places.wind, still ? 0 : 1);
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
    gl!.drawElements(gl!.TRIANGLES, triangles * 3, gl!.UNSIGNED_SHORT, 0);
  }

  let last = performance.now();
  let frame = 0;
  function loop(now: number) {
    const delta = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    time += delta;
    // Le corps a une masse : il suit le doigt avec un léger retard, sans à-coup.
    for (let i = 0; i < 4; i++) {
      speed += ((target() - progress) * 70 - speed * 16.7) * (delta / 4);
      progress = Math.min(1, Math.max(0, progress + speed * (delta / 4)));
    }
    // Arrivé au bout, il a disparu : inutile de le dessiner.
    if (progress < 0.999) draw();
    frame = requestAnimationFrame(loop);
  }

  const sizes = new ResizeObserver(() => {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = canvas.height = Math.min(1800, Math.round(canvas.clientWidth * ratio));
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw();
    if (canvas.dataset.ready) return;
    canvas.dataset.ready = "true";
    canvas.dispatchEvent(new CustomEvent("chute-prete", { bubbles: true }));
  });
  sizes.observe(canvas);
  // Rien ne tourne quand la chute n'est plus à l'écran.
  const seen = new IntersectionObserver((entries) => {
    cancelAnimationFrame(frame);
    // Plusieurs états peuvent arriver ensemble : seul le dernier compte.
    if (!entries[entries.length - 1].isIntersecting || still) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  });
  seen.observe(canvas.closest(".ch-stage") ?? canvas);
  return () => {
    cancelAnimationFrame(frame);
    sizes.disconnect();
    seen.disconnect();
    partage.data = partage.matrices = null;
  };
}

/** Le personnage qui tombe. `data-chute` sur le parent donne l'avancée de la chute, de 0 à 1. */
export function Silhouette() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const body = element?.closest<HTMLElement>(".ch-body");
    if (!element || !body) return;
    const request = new AbortController();
    let stop: (() => void) | null = null;
    fetch(SOURCE, { signal: request.signal })
      .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(new Error(String(response.status)))))
      .then((data) => {
        if (!request.signal.aborted) stop = start(element, data, body);
      })
      // Sans WebGL ou sans réseau, l'image fixe reste en place.
      .catch(() => {});
    return () => {
      request.abort();
      stop?.();
    };
  }, []);

  return (
    <>
      <canvas ref={canvas} aria-hidden="true" />
      <Image src="/mosaique/chute/depart.webp" alt="La silhouette de Kayson en train de tomber" width={1200} height={1200} sizes="(max-width: 800px) 140vw, 980px" loading="eager" />
    </>
  );
}
