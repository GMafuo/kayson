import { type Quat, type Vec, spin } from "../chapitre02/calcul";

/** Le moteur 3D de l'horloge : objets posés, ombres au sol, brume, couleurs. Modèles : 3d/amsterdam/amsterdam.py. */
const SOURCE = "/mosaique/amsterdam/horloge.bin";
type Fichier = { nom: string; points: number; triangles: number; min: number[]; max: number[]; positions: number; faces: number; normales: number; genre: number };
type Options = { teinte?: Vec; motif?: number; ombre?: boolean; /** De 0 à 1, l'objet prend l'orange du livre. */ coeur?: number };
type Element = Options & { nom: string; matrices: Float32Array };
export type Vue = {
  oeil: Vec; cible: Vec; focale: number; decale: [number, number]; lampe: Vec; temps: number;
  /** Distances où le sol se fond dans le décor. */ brume: [number, number];
  /** Couleurs éteintes, de 0 à 1. */ gris: number;
};

const vertex = `
attribute vec3 position; attribute vec3 normal; attribute float kind;
uniform vec4 bones[3]; uniform vec3 low; uniform vec3 size; uniform float couche; uniform vec3 lamp;
uniform vec3 eye; uniform vec3 across; uniform vec3 above; uniform vec3 ahead; uniform vec2 zoom; uniform vec2 shift;
varying vec3 vNormal; varying vec3 vWorld; varying float vKind; varying vec3 vRest; varying float vFar;
void main() {
  vec3 p = low + position * size; vRest = p; vKind = kind;
  vec4 q = vec4(p, 1.);
  p = vec3(dot(bones[0], q), dot(bones[1], q), dot(bones[2], q));
  vNormal = vec3(dot(bones[0].xyz, normal), dot(bones[1].xyz, normal), dot(bones[2].xyz, normal));
  if (couche > .5) p = vec3(p.xy - lamp.xy * max(p.z, 0.) / lamp.z, .012);
  vWorld = p;
  vec3 e = p - eye; float depth = dot(e, ahead); vFar = length(e);
  gl_Position = vec4(dot(e, across) * zoom.x + shift.x * depth, dot(e, above) * zoom.y + shift.y * depth, depth - .5, depth);
}`;

const fragment = `
precision highp float;
varying vec3 vNormal; varying vec3 vWorld; varying float vKind; varying vec3 vRest; varying float vFar;
uniform float couche; uniform vec3 lamp; uniform vec3 eye; uniform float grainAt; uniform vec3 teinte; uniform float motif;
uniform vec2 brume; uniform float gris; uniform float vif;
const vec3 orange = vec3(.835, .475, .295), creme = vec3(.930, .905, .830);
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1.)), f.x), f.y); }
vec3 vive(float h) { return h < .16 ? vec3(.93, .25, .20) : h < .32 ? vec3(.98, .78, .16) : h < .48 ? vec3(.12, .46, .80) : h < .62 ? vec3(.95, .50, .68) : h < .76 ? vec3(.20, .62, .42) : h < .88 ? vec3(.96, .94, .88) : vec3(.10, .09, .10); }
void main() {
  int k = int(vKind + .5);
  float away = 1. - smoothstep(brume.x, brume.y, vFar);
  vec3 v = normalize(eye - vWorld), n = normalize(vNormal);
  if (dot(n, v) < 0.) n = -n;
  float key = max(0., dot(n, lamp)), facing = max(0., dot(n, v)), edge = pow(1. - facing, 2.6), up = n.z * .5 + .5, shine = pow(max(0., dot(reflect(-lamp, n), v)), 24.);
  float light = .46 + key * .62 + up * .12; vec3 color = creme * light;
  if (k == 35) color = creme * (.52 + key * .50 + up * .10);
  else if (k == 38) color = vec3(.075, .078, .070) * (.7 + key * .9) + shine * .35 + edge * .06;
  else if (k == 39) color = vec3(.07, .068, .065) * (.7 + key * .8);
  else if (k == 40) color = vec3(.62, .60, .55) * (.45 + key * .6) + shine * .6;
  else if (k == 47) color = orange * light * 1.1;
  else if (k == 50) {
    vec2 c = vec2(vRest.x, vRest.z - 2.52); float r = length(c), a = atan(c.x, c.y) / 6.28318, m = abs(fract(a * 60. + .5) - .5) / 60. * 6.28318 * r, h = abs(fract(a * 12. + .5) - .5) / 12. * 6.28318 * r;
    float trait = max(step(m, .0045) * step(.355, r) * step(r, .395), step(h, .0135) * step(.285, r) * step(r, .395));
    color = mix(vec3(.96, .955, .93), vec3(.05), trait) * (.62 + key * .42);
  } else if (k == 51) {
    vec2 c = vec2(vRest.x + .34, 1.78 - vRest.z); float ligne = step(.35, fract(c.y * 26.)) * step(c.x, .30 + .34 * hash(vec2(floor(c.y * 26.), 3.))) * step(.32, c.y) * step(c.y, 1.02) * step(.02, c.x) * step(.25, noise(vec2(c.x * 70., floor(c.y * 26.))));
    float titre = step(.09, c.y) * step(c.y, .25) * step(.35, fract((c.y - .09) * 12.)) * step(c.x, .50) * step(.02, c.x) * step(.30, noise(vec2(c.x * 26., floor(c.y * 12.))));
    color = mix(vec3(.90, .89, .85), vec3(.10), max(ligne * .75, titre)) * (.62 + key * .40);
  } else if (k == 52) { vec2 m = vWorld.xy / 1.1; float j = max(step(.985, fract(m.x)), step(.985, fract(m.y))); color = vec3(.36, .375, .21) * (.92 + .10 * hash(floor(m)) + .06 * noise(vWorld.xy * 5.)) * mix(1., .72, j); }
  else if (k == 60) color = teinte * light + shine * .22;
  else if (k == 61) color = mix(teinte, teinte * .82, noise(vec2(vRest.x * 60., vRest.z * 5.))) * light;
  else if (k == 62 || k == 63) {
    vec2 c = k == 62 ? vRest.xz / .17 : vRest.xz / vec2(.21, .13); if (motif > 5.5) c = vRest.xz / vec2(.27, .36);
    float r = k == 62 ? length(c) : max(abs(c.x), abs(c.y)), bord = step(.88, r); vec3 autre = vive(fract(motif * .377 + .21)); float d = length(c * (k == 63 ? vec2(1.5, 1.) : vec2(1.)));
    float m = mod(motif, 6.), dessin = m < 1. ? step(d, .45) : m < 2. ? step(.5, fract((c.x + c.y) * 2.2)) : m < 3. ? step(cos(atan(c.y, c.x) * 5.) * .22 + .42, d) : m < 4. ? step(.5, fract(d * 3.2)) : m < 5. ? max(step(length(c - vec2(-.28, .25)), .11), max(step(length(c - vec2(.28, .25)), .11), step(abs(length(c - vec2(0., .05)) - .5), .06) * step(c.y, -.12))) : step(abs(c.y - .35 * sin(c.x * 6.)), .16);
    color = mix(mix(teinte, autre, dessin), vec3(.96, .95, .91), bord) * (.70 + key * .35);
  }
  if (couche > .5) color = vec3(.185, .195, .10);
  // Le chaos crie en couleurs ; quand le temps s'arrête, elles s'éteignent, puis le cœur s'allume.
  float l = smoothstep(.02, .86, dot(color, vec3(.3, .59, .11)));
  color = mix(color, mix(vec3(.075, .080, .045), vec3(.955, .940, .875), l), gris * (k == 52 || couche > .5 ? .35 : 1.));
  color = mix(color, vec3(.97, .43, .22) * (.42 + l * .95), vif);
  color += (hash(floor(gl_FragCoord.xy / 1.5) + grainAt) - .5) * (.045 + .05 * gris);
  gl_FragColor = vec4(clamp(color, 0., 1.) * away, away);
}`;

const NOMS = ["bones", "low", "size", "couche", "lamp", "eye", "across", "above", "ahead", "zoom", "shift", "grainAt", "teinte", "motif", "brume", "gris", "vif"] as const;
const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Vec): Vec => {
  const size = Math.hypot(...a) || 1;
  return [a[0] / size, a[1] / size, a[2] / size];
};
export const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export async function ouvrirMonde(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const reponse = await fetch(SOURCE, { signal });
  if (!reponse.ok) return null;
  const data = await reponse.arrayBuffer();
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const length = new DataView(data).getUint32(0, true);
  const { objets }: { objets: Fichier[] } = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, length)));
  const start = 4 + length;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (process.env.NODE_ENV !== "production" && !gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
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
  const slots = Object.fromEntries(["position", "normal", "kind"].map((name) => [name, gl.getAttribLocation(program, name)]));
  const objects = Object.fromEntries(
    objets.map((o) => [o.nom, {
      ...o,
      index: load(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(data, start + o.faces, o.triangles * 3)),
      place: load(gl.ARRAY_BUFFER, new Uint16Array(data, start + o.positions, o.points * 3)),
      normal: load(gl.ARRAY_BUFFER, new Int8Array(data, start + o.normales, o.points * 3)),
      kinds: load(gl.ARRAY_BUFFER, new Uint8Array(data, start + o.genre, o.points)),
    }]),
  );
  const u = Object.fromEntries(NOMS.map((name) => [name, gl.getUniformLocation(program, name)])) as Record<(typeof NOMS)[number], WebGLUniformLocation | null>;
  const liste: Element[] = [];

  return {
    objet(nom: string, place: Vec, q: Quat = [1, 0, 0, 0], s = 1, options: Options = {}) {
      const matrices = new Float32Array(12);
      const [a, b, c] = [spin(q, [s, 0, 0]), spin(q, [0, s, 0]), spin(q, [0, 0, s])];
      for (let row = 0; row < 3; row++) matrices.set([a[row], b[row], c[row], place[row]], row * 4);
      liste.push({ nom, matrices, ...options });
    },
    /** Peint tout ce qui a été posé, puis vide la liste. */
    peindre(vue: Vue) {
      const [w, h] = [canvas.width, canvas.height];
      const wide = w > h;
      const ahead = unit(sub(vue.cible, vue.oeil));
      const across = unit(cross(ahead, [0, 0, 1]));
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3fv(u.eye, vue.oeil);
      gl.uniform3fv(u.ahead, ahead);
      gl.uniform3fv(u.across, across);
      gl.uniform3fv(u.above, cross(across, ahead));
      gl.uniform2f(u.zoom, wide ? (vue.focale * h) / w : vue.focale * (h / w) * 0.86, wide ? vue.focale : vue.focale * 0.86);
      gl.uniform2f(u.shift, ...vue.decale);
      gl.uniform3fv(u.lamp, unit(vue.lampe));
      gl.uniform1f(u.grainAt, Math.floor(vue.temps * 12) % 97);
      gl.uniform2f(u.brume, ...vue.brume);
      gl.uniform1f(u.gris, vue.gris);
      const draw = (item: Element, couche: number) => {
        const o = objects[item.nom];
        const bind = (name: string, buffer: WebGLBuffer | null, parts: number, type: number, normalized: boolean) => {
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          gl.enableVertexAttribArray(slots[name]);
          gl.vertexAttribPointer(slots[name], parts, type, normalized, 0, 0);
        };
        bind("position", o.place, 3, gl.UNSIGNED_SHORT, true);
        bind("normal", o.normal, 3, gl.BYTE, true);
        bind("kind", o.kinds, 1, gl.UNSIGNED_BYTE, false);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.index);
        gl.uniform3fv(u.low, o.min);
        gl.uniform3fv(u.size, o.max.map((x, i) => x - o.min[i]));
        gl.uniform1f(u.couche, couche);
        gl.uniform1f(u.vif, couche ? 0 : (item.coeur ?? 0));
        gl.uniform3fv(u.teinte, item.teinte ?? [1, 1, 1]);
        gl.uniform1f(u.motif, item.motif ?? 0);
        gl.uniform4fv(u.bones, item.matrices);
        gl.drawElements(gl.TRIANGLES, o.triangles * 3, gl.UNSIGNED_SHORT, 0);
      };
      for (const item of liste) draw(item, 0);
      for (const item of liste) if (item.ombre) draw(item, 1);
      liste.length = 0;
    },
  };
}
