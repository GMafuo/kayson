import type { Pose } from "./calcul";

/** Moteur 3D des scènes du chapitre 02 : il lit scene.bin (3d/pansement) et imprime tout en trame de points. */
type Entry = {
  nom: string; points: number; triangles: number; formes: number;
  min: number[]; max: number[]; place: [number, number, number];
  faces: number; genre: number; positions: number; ombres: number;
};
export type Scene = { objets: Entry[]; doigt: [number, number, number] };
export type Draw = {
  nom: string; pose: Pose;
  /** Formes mélangées : de, vers, part. */
  formes?: [number, number, number];
  miroir?: boolean;
  /** Part du maillage déjà déroulée, de 0 à 1. */
  part?: number;
  /** Lumière en plus (ou en moins). */
  jour?: number;
};

const vertex = `
attribute vec3 fromPoint; attribute vec3 toPoint; attribute vec3 fromNormal; attribute vec3 toNormal; attribute float fromShade; attribute float toShade; attribute float kind;
uniform vec3 low; uniform vec3 size; uniform float blend; uniform float mirror; uniform vec4 turn; uniform vec3 place; uniform float scale; uniform vec2 zoom;
varying vec3 vNormal; varying vec3 vEye; varying float vShade; varying float vKind;
vec3 rotate(vec4 q, vec3 v) { vec3 t = 2. * cross(q.yzw, v); return v + q.x * t + cross(q.yzw, t); }
void main() {
  vec3 p = low + mix(fromPoint, toPoint, blend) * size, n = mix(fromNormal, toNormal, blend);
  p.x *= mirror; n.x *= mirror;
  p = rotate(turn, p) * scale + place;
  vNormal = rotate(turn, n); vShade = mix(fromShade, toShade, blend); vKind = kind;
  float depth = 1.2 - p.z;
  vEye = vec3(p.xy, -depth);
  gl_Position = vec4(p.xy * zoom * 1.2, (depth - 1.) * .9 * depth, depth);
}`;

const fragment = `
precision highp float;
varying vec3 vNormal; varying vec3 vEye; varying float vShade; varying float vKind;
uniform float cell; uniform float day;
const vec3 cream = vec3(.984, .969, .941);
void main() {
  vec3 v = -normalize(vEye), n = normalize(vNormal);
  if (dot(n, v) < 0.) n = -n;
  float facing = max(0., dot(n, v)), edge = pow(1. - facing, 2.2);
  float key = max(0., dot(n, normalize(vec3(-.55, .62, .56)))), rim = max(0., dot(n, normalize(vec3(.85, .1, -.15))));
  float shine = pow(max(0., dot(reflect(-normalize(vec3(-.5, .7, .5)), n), v)), 22.);
  float open = vShade * vShade, light = key * mix(.35, 1., open);
  vec3 ink = vec3(.07, .055, .05); float value;
  int k = int(vKind + .5);
  if (k == 0) value = .02 + light * .40 + shine * .16 * open + rim * edge * .7;
  else if (k == 1) value = .10 + light * .5 + shine * .5;
  else if (k == 2) { ink = vec3(.68, .24, .03); value = -.02 + light * .52 + rim * edge * .5 + shine * .15; }
  else if (k == 3) { ink = vec3(.90, .45, .13); value = .30 + light * .55; }
  else if (k == 4) value = .16 + pow(abs(n.x * .5 + n.y * .8), 2.) * .75 + shine * .4;
  else if (k == 5) value = .02 + light * .26 + shine * .5;
  else if (k == 6) value = .34 + light * .78 - edge * .8;
  else if (k == 7) { ink = vec3(.78, .31, .06); value = .52 + shine * .6 + light * .3 - edge * .4; }
  else if (k == 8) { ink = vec3(.784, .314, .059); value = .16 + light * .42 + rim * edge * .5; }
  else if (k == 9) { ink = vec3(.784, .314, .059); value = .02 + light * .22; }
  else value = .8 + light * .3;
  value = clamp(value + day, 0., 1.);
  // Trame inclinée, fixe comme sur du papier : points clairs dans l'encre, points d'encre dans la lumière.
  vec2 at = mat2(.906, -.423, .423, .906) * gl_FragCoord.xy * 6.2832 / cell;
  float grid = .5 + .25 * (cos(at.x) + cos(at.y));
  float soft = 2.1 / cell;
  gl_FragColor = vec4(mix(ink, cream, smoothstep(grid - soft, grid + soft, mix(-.12, 1.12, value))), 1.);
}`;

function normalsOf(faces: Uint16Array, shapes: Uint16Array, points: number, count: number, size: number[]) {
  const result = new Int8Array(points * 3 * count);
  const sums = new Float32Array(points * 3);
  for (let shape = 0; shape < count; shape++) {
    const p = shapes.subarray(shape * points * 3, (shape + 1) * points * 3);
    sums.fill(0);
    for (let f = 0; f < faces.length; f += 3) {
      const [a, b, c] = [faces[f] * 3, faces[f + 1] * 3, faces[f + 2] * 3];
      const [ux, uy, uz] = [(p[b] - p[a]) * size[0], (p[b + 1] - p[a + 1]) * size[1], (p[b + 2] - p[a + 2]) * size[2]];
      const [vx, vy, vz] = [(p[c] - p[a]) * size[0], (p[c + 1] - p[a + 1]) * size[1], (p[c + 2] - p[a + 2]) * size[2]];
      const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
      for (const at of [a, b, c]) for (let k = 0; k < 3; k++) sums[at + k] += n[k];
    }
    for (let i = 0; i < points; i++) {
      const long = Math.hypot(sums[i * 3], sums[i * 3 + 1], sums[i * 3 + 2]) || 1;
      for (let k = 0; k < 3; k++) result[(shape * points + i) * 3 + k] = Math.round((sums[i * 3 + k] / long) * 127);
    }
  }
  return result;
}

export function moteur(canvas: HTMLCanvasElement, data: ArrayBuffer) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const length = new DataView(data).getUint32(0, true);
  const scene: Scene = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, length)));
  const start = 4 + length;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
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
  const objects = new Map(
    scene.objets.map((o) => {
      const faces = new Uint16Array(data, start + o.faces, o.triangles * 3);
      const positions = new Uint16Array(data, start + o.positions, o.points * 3 * o.formes);
      const size = o.max.map((v, i) => v - o.min[i] || 1e-6);
      return [o.nom, {
        ...o, size,
        index: load(gl.ELEMENT_ARRAY_BUFFER, faces),
        shapes: load(gl.ARRAY_BUFFER, positions),
        normals: load(gl.ARRAY_BUFFER, normalsOf(faces, positions, o.points, o.formes, size)),
        shades: load(gl.ARRAY_BUFFER, new Uint8Array(data, start + o.ombres, o.points * o.formes)),
        kinds: load(gl.ARRAY_BUFFER, new Uint8Array(data, start + o.genre, o.points)),
      }] as const;
    }),
  );
  const slots = ["fromPoint", "toPoint", "fromNormal", "toNormal", "fromShade", "toShade", "kind"].map((name) => {
    const slot = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(slot);
    return slot;
  });
  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = { low: at("low"), size: at("size"), blend: at("blend"), mirror: at("mirror"), turn: at("turn"), place: at("place"), scale: at("scale"), zoom: at("zoom"), cell: at("cell"), day: at("day") };

  return {
    scene,
    /** Dessine une image ; « largeur » : mètres visibles sur la largeur, à hauteur de la main. */
    draw(list: Draw[], largeur: number, cell: number) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(u.zoom, 2 / largeur, (2 / largeur) * (canvas.width / canvas.height));
      gl.uniform1f(u.cell, cell);
      for (const item of list) {
        const o = objects.get(item.nom);
        if (!o || item.part === 0) continue;
        const [from, to, blend] = item.formes ?? [0, 0, 0];
        const bind = (buffer: WebGLBuffer | null, first: number, parts: number, type: number, normal: boolean, bytes: number) => {
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          gl.vertexAttribPointer(slots[first], parts, type, normal, parts * bytes, from * o.points * parts * bytes);
          gl.vertexAttribPointer(slots[first + 1], parts, type, normal, parts * bytes, to * o.points * parts * bytes);
        };
        bind(o.shapes, 0, 3, gl.UNSIGNED_SHORT, true, 2);
        bind(o.normals, 2, 3, gl.BYTE, true, 1);
        bind(o.shades, 4, 1, gl.UNSIGNED_BYTE, true, 1);
        gl.bindBuffer(gl.ARRAY_BUFFER, o.kinds);
        gl.vertexAttribPointer(slots[6], 1, gl.UNSIGNED_BYTE, false, 1, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.index);
        gl.uniform3fv(u.low, o.min);
        gl.uniform3fv(u.size, o.size);
        gl.uniform1f(u.blend, blend);
        gl.uniform1f(u.mirror, item.miroir ? -1 : 1);
        gl.uniform4f(u.turn, ...item.pose.q);
        gl.uniform3f(u.place, ...item.pose.p);
        gl.uniform1f(u.scale, item.pose.s);
        gl.uniform1f(u.day, item.jour ?? 0);
        gl.drawElements(gl.TRIANGLES, Math.round(o.triangles * (item.part ?? 1)) * 3, gl.UNSIGNED_SHORT, 0);
      }
    },
  };
}
