"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

// Les deux mains viennent de Blender : 3d/promesse/mains.py.
// mains.bin contient une main à plusieurs instants du geste ; l'autre est la même, tournée d'un demi-tour autour du nœud.
// peau.webp est le relief de la peau (plis, veines, ongles, grain), peint par 3d/promesse/peau.py.
const SOURCE = "/mosaique/promesse/mains.bin";
const SKIN = "/mosaique/promesse/peau.webp";

// Angles de prise de vue : autour des doigts, puis pente des bras (au plus).
const ROLL = Math.PI / 2;
const STEEP = 0.7;

type Header = { points: number; relief: number; triangles: number; images: number; min: number[]; max: number[] };

const vertexShader = `
attribute vec3 fromPoint; attribute vec3 toPoint; attribute vec3 fromNormal; attribute vec3 toNormal;
attribute vec2 place; attribute float fromShade; attribute float toShade; attribute float nail;
uniform vec3 low; uniform vec3 size; uniform float blend; uniform float gap; uniform float side; uniform vec3 drift; uniform vec3 turn;
varying vec3 vNormal; varying vec3 vEye; varying vec2 vPlace; varying float vShade; varying float vNail;
vec2 spin(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
void main() {
  vec3 p = low + mix(fromPoint, toPoint, blend) * size;
  vec3 n = mix(fromNormal, toNormal, blend);
  // Tant qu'elles se cherchent, chaque main hésite de son côté.
  p.xz = spin(p.xz, drift.x); n.xz = spin(n.xz, drift.x);
  p.yz = spin(p.yz, drift.y); n.yz = spin(n.yz, drift.y);
  p.x -= gap; p.z += drift.z;
  if (side < 0.) { p = vec3(-p.x, p.y, -p.z) * .95; n = vec3(-n.x, n.y, -n.z); }
  p.yz = spin(p.yz, turn.x); n.yz = spin(n.yz, turn.x);
  p.xz = spin(p.xz, turn.y); n.xz = spin(n.xz, turn.y);
  float depth = 1.7 + p.y;
  vPlace = place; vShade = mix(fromShade, toShade, blend); vNail = nail;
  vNormal = n; vEye = vec3(p.x, depth, p.z);
  // Le cadre fait 0,46 m de côté à hauteur du nœud.
  gl_Position = vec4(p.x * 7.39, p.z * 7.39 + turn.z * depth, (depth - 1.7) * depth, depth);
}`;

const fragmentShader = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
varying vec3 vNormal; varying vec3 vEye; varying vec2 vPlace; varying float vShade; varying float vNail;
uniform sampler2D skin; uniform float relief;
float height(vec2 at) { return texture2D(skin, at).r * relief; }
// Reflet d'une peau un peu grasse ; plus net sur les ongles.
float gloss(vec3 n, vec3 v, vec3 l, float rough) {
  vec3 h = normalize(l + v);
  float a = rough * rough, nh = max(0., dot(n, h)), d = nh * nh * (a * a - 1.) + 1.;
  float fresnel = .035 + .965 * pow(1. - max(0., dot(v, h)), 5.);
  return a * a / (d * d) * fresnel * max(0., dot(n, l)) * .3;
}
void main() {
  vec3 n = normalize(vNormal);
  vec3 v = -normalize(vEye);
  // Le relief penche la normale : c'est lui qui fait accrocher la lumière.
  vec3 px = dFdx(vEye), py = dFdy(vEye);
  float here = height(vPlace);
  vec2 rise = vec2(height(vPlace + dFdx(vPlace)), height(vPlace + dFdy(vPlace))) - here;
  vec3 r1 = cross(py, n), r2 = cross(n, px);
  float det = dot(px, r1);
  vec3 bent = abs(det) * n - sign(det) * (rise.x * r1 + rise.y * r2);
  n = normalize(mix(n, normalize(bent), step(1e-12, abs(det))));
  float facing = max(0., dot(n, v));
  float edge = pow(1. - facing, 2.4);
  float crease = smoothstep(.12, .52, here / relief);
  float open = vShade * vShade * mix(.45, 1., crease);
  // Contre-jour du personnage : la peau reste noire, seuls les reflets font lire le relief.
  vec3 back = normalize(vec3(-.45, .35, .82)), side = normalize(vec3(.75, -.1, -.2)), key = normalize(vec3(-.62, -.5, .6));
  float rough = mix(.46, .27, vNail);
  float light = .0013 + .0004 * open
    + max(0., dot(n, back)) * (.0025 + .13 * edge) * mix(.4, 1., vShade)
    + max(0., dot(n, side)) * (.0012 + .055 * edge) * mix(.3, 1., vShade)
    + max(0., dot(n, key)) * .0035 * open * (1. + .35 * vNail)
    + (gloss(n, v, key, rough) * .13 + gloss(n, v, back, rough) * .11 + gloss(n, v, side, rough) * .035) * open;
  gl_FragColor = vec4(pow(vec3(1., .93, .87) * light, vec3(1. / 2.2)), 1.);
}`;

/** Normales de chaque instant du geste, calculées ici plutôt que téléchargées. */
function shade(faces: Uint16Array, same: Uint16Array, shapes: Uint16Array, points: number, images: number, size: number[]) {
  const result = new Int8Array(points * 3 * images);
  const sums = new Float32Array(points * 3);
  for (let image = 0; image < images; image++) {
    const p = shapes.subarray(image * points * 3, (image + 1) * points * 3);
    sums.fill(0);
    for (let f = 0; f < faces.length; f += 3) {
      const [a, b, c] = [faces[f] * 3, faces[f + 1] * 3, faces[f + 2] * 3];
      const [ux, uy, uz] = [(p[b] - p[a]) * size[0], (p[b + 1] - p[a + 1]) * size[1], (p[b + 2] - p[a + 2]) * size[2]];
      const [vx, vy, vz] = [(p[c] - p[a]) * size[0], (p[c + 1] - p[a + 1]) * size[1], (p[c + 2] - p[a + 2]) * size[2]];
      const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
      // Les points doublés aux coutures de la peau partagent la même normale.
      for (const at of [faces[f], faces[f + 1], faces[f + 2]]) for (let k = 0; k < 3; k++) sums[same[at] * 3 + k] += n[k];
    }
    for (let i = 0; i < points; i++) {
      const from = same[i] * 3;
      const long = Math.hypot(sums[from], sums[from + 1], sums[from + 2]) || 1;
      for (let k = 0; k < 3; k++) result[(image * points + i) * 3 + k] = Math.round((sums[from + k] / long) * 127);
    }
  }
  return result;
}

function start(canvas: HTMLCanvasElement, data: ArrayBuffer, skin: HTMLImageElement, hands: HTMLElement) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  // Le relief de la peau a besoin de cette extension, présente sur tous les téléphones récents.
  if (!gl || !gl.getExtension("OES_standard_derivatives")) return null;
  const length = new DataView(data).getUint32(0, true);
  const { points, relief, triangles, images, min, max }: Header = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, length)));

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragmentShader]] as const) {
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
  const words = (count: number) => {
    const part = new Uint16Array(data, offset, count);
    offset += count * 2;
    return part;
  };
  const faces = words(triangles * 3);
  const same = words(points);
  offset += -(triangles * 6 + points * 2) & 3;
  const places2d = words(points * 2);
  const positions = words(points * 3 * images);
  const shadows = new Uint8Array(data, offset, points * images);
  const nails = new Uint8Array(data, offset + points * images, points);
  const size = max.map((value, i) => value - min[i]);

  const load = (target: number, values: AllowSharedBufferSource) => {
    const made = gl.createBuffer();
    gl.bindBuffer(target, made);
    gl.bufferData(target, values, gl.STATIC_DRAW);
    return made;
  };
  const slot = (name: string) => {
    const found = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(found);
    return found;
  };
  load(gl.ELEMENT_ARRAY_BUFFER, faces);
  load(gl.ARRAY_BUFFER, places2d);
  gl.vertexAttribPointer(slot("place"), 2, gl.UNSIGNED_SHORT, true, 4, 0);
  load(gl.ARRAY_BUFFER, nails);
  gl.vertexAttribPointer(slot("nail"), 1, gl.UNSIGNED_BYTE, true, 1, 0);
  const shapes = load(gl.ARRAY_BUFFER, positions);
  const normals = load(gl.ARRAY_BUFFER, shade(faces, same, positions, points, images, size));
  const shades = load(gl.ARRAY_BUFFER, shadows);
  const slots = ["fromPoint", "toPoint", "fromNormal", "toNormal", "fromShade", "toShade"].map(slot);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, skin);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const places = { blend: uniform("blend"), gap: uniform("gap"), side: uniform("side"), drift: uniform("drift"), turn: uniform("turn") };
  gl.uniform3fv(uniform("low"), min);
  gl.uniform3fv(uniform("size"), size);
  gl.uniform1f(uniform("relief"), relief);
  gl.enable(gl.DEPTH_TEST);

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const target = () => Math.min(1, Math.max(0, Number(hands.dataset.promesse ?? 0)));
  let progress = target();
  let speed = 0;
  let time = 0;

  // Sur un écran large, les bras se couchent pour sortir par les côtés :
  // sinon celui de gauche serait tranché net par le bas de la scène.
  let tilt = STEEP;
  function lean() {
    const stage = hands.parentElement;
    if (!stage || !canvas.clientWidth) return;
    const [wide, tall] = [stage.clientWidth / canvas.clientWidth, stage.clientHeight / canvas.clientHeight];
    const start = (images - 1) * points * 3;
    const [cr, sr] = [Math.cos(ROLL), Math.sin(ROLL)];
    for (tilt = STEEP; tilt > 0.02; tilt -= 0.02) {
      const [c, s] = [Math.cos(tilt + 0.03), Math.sin(tilt + 0.03)];
      let lowest = 0;
      for (let i = 0; i < points; i += 3) {
        const [px, py, pz] = [0, 1, 2].map((k) => min[k] + (positions[start + i * 3 + k] / 65535) * size[k]);
        const [y, z] = [cr * py - sr * pz, sr * py + cr * pz];
        const depth = 1.7 + y;
        if (Math.abs((c * px - s * z) * 7.39) / depth < wide) lowest = Math.min(lowest, ((s * px + c * z) * 7.39) / depth);
      }
      if (lowest > -tall + 0.02) break;
    }
  }

  function draw() {
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
    const alive = still ? 0 : 1;
    const free = Math.max(0, 1 - progress / 0.8) * alive;
    // Accrochées, elles serrent et se balancent ensemble.
    const held = Math.min(1, Math.max(0, (progress - 0.8) / 0.2)) * alive;
    gl!.uniform3f(places.turn, ROLL + Math.sin(time * 0.8) * 0.06 * alive + (1 - progress) * 0.3, tilt + Math.sin(time * 1.15 + 1) * 0.028 * alive, Math.sin(time * 1.6) * 0.012 * held);
    for (const side of [1, -1]) {
      const phase = side * 1.3;
      // Les deux mains ne bougent pas tout à fait en même temps.
      const own = progress - (side < 0 ? 0.05 * Math.sin(Math.PI * progress) : 0);
      const squeeze = 0.018 * (1 - Math.cos(time * 1.6)) * held;
      const tremble = Math.sin(time * 2.1 + phase) * 0.03 * free;
      const at = Math.min(1, Math.max(0, own - squeeze + tremble)) * (images - 1);
      const from = Math.min(images - 2, Math.floor(at));
      gl!.bindBuffer(gl!.ARRAY_BUFFER, shapes);
      gl!.vertexAttribPointer(slots[0], 3, gl!.UNSIGNED_SHORT, true, 6, from * points * 6);
      gl!.vertexAttribPointer(slots[1], 3, gl!.UNSIGNED_SHORT, true, 6, (from + 1) * points * 6);
      gl!.bindBuffer(gl!.ARRAY_BUFFER, normals);
      gl!.vertexAttribPointer(slots[2], 3, gl!.BYTE, true, 3, from * points * 3);
      gl!.vertexAttribPointer(slots[3], 3, gl!.BYTE, true, 3, (from + 1) * points * 3);
      gl!.bindBuffer(gl!.ARRAY_BUFFER, shades);
      gl!.vertexAttribPointer(slots[4], 1, gl!.UNSIGNED_BYTE, true, 1, from * points);
      gl!.vertexAttribPointer(slots[5], 1, gl!.UNSIGNED_BYTE, true, 1, (from + 1) * points);
      gl!.uniform1f(places.blend, at - from);
      gl!.uniform1f(places.gap, 0.42 * Math.max(0, 1 - progress / 0.82) ** 1.5);
      gl!.uniform1f(places.side, side);
      gl!.uniform3f(places.drift, Math.sin(time * 1.3 + phase) * 0.07 * free, Math.sin(time * 0.9 + phase * 2) * 0.12 * free, Math.sin(time * 1.7 + phase) * 0.006 * free);
      gl!.drawElements(gl!.TRIANGLES, triangles * 3, gl!.UNSIGNED_SHORT, 0);
    }
  }

  let last = 0;
  let frame = 0;
  let visible = false;
  function loop(now: number) {
    const delta = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    time += delta;
    for (let i = 0; i < 4; i++) {
      speed += ((target() - progress) * 110 - speed * 19) * (delta / 4);
      progress = Math.min(1, Math.max(0, progress + speed * (delta / 4)));
    }
    draw();
    frame = target() || progress > 0.001 ? requestAnimationFrame(loop) : 0;
  }
  // Rien ne tourne avant que les mains entrent en scène, ni une fois la page descendue.
  function wake() {
    if (still) {
      progress = target();
      draw();
    } else if (visible && !frame && target()) {
      last = performance.now();
      frame = requestAnimationFrame(loop);
    }
  }

  const sizes = new ResizeObserver(() => {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = canvas.height = Math.min(1800, Math.round(canvas.clientWidth * ratio));
    gl.viewport(0, 0, canvas.width, canvas.height);
    lean();
    draw();
    canvas.dataset.ready = "true";
  });
  sizes.observe(canvas);
  if (hands.parentElement) sizes.observe(hands.parentElement);
  const moves = new MutationObserver(wake);
  moves.observe(hands, { attributes: true, attributeFilter: ["data-promesse"] });
  const seen = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    if (!visible) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    wake();
  });
  seen.observe(hands.parentElement ?? hands);
  return () => {
    cancelAnimationFrame(frame);
    sizes.disconnect();
    moves.disconnect();
    seen.disconnect();
  };
}

/** La promesse. `data-promesse` sur le parent donne l'avancée du geste, de 0 à 1. */
export function Mains() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const hands = element?.closest<HTMLElement>(".ch-hands");
    if (!element || !hands) return;
    const request = new AbortController();
    let stop: (() => void) | null = null;
    // Le personnage passe d'abord : les mains n'arrivent qu'à la fin de la chute.
    const later = window.setTimeout(() => {
      const skin = new window.Image();
      skin.src = SKIN;
      Promise.all([
        fetch(SOURCE, { signal: request.signal }).then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(new Error(String(response.status))))),
        skin.decode(),
      ])
        .then(([data]) => {
          if (!request.signal.aborted) stop = start(element, data, skin, hands);
        })
        // Sans WebGL ou sans réseau, l'image fixe reste en place.
        .catch(() => {});
    }, 900);
    return () => {
      window.clearTimeout(later);
      request.abort();
      stop?.();
    };
  }, []);

  return (
    <>
      <canvas ref={canvas} aria-hidden="true" />
      <Image src="/mosaique/promesse/mains.webp" alt="Deux petits doigts qui se croisent pour une promesse" width={1400} height={1400} sizes="120vh" loading="lazy" />
    </>
  );
}
