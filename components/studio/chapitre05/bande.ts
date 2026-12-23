import type { Vec } from "../chapitre02/calcul";

/** Le moteur 3D du bandage : une seule bande de gaze, déformée rangée par rangée. Modèle : 3d/bandage/bandage.py. */
const SOURCE = "/mosaique/bandage/bandage.bin";
export type Vue = {
  oeil: Vec; cible: Vec; focale: number; decale: number; temps: number;
  /** Lumière au cœur de la bande, de 0 à 1. */ lueur: number;
  /** Tour où la bande quitte la tête : au-delà, elle prend la couleur de la voix. */ quitte: number; /** Rangées par tour. */ tour: number;
};
export type Bande = { rangees: number; travers: number; tour: number; /** Points au repos, enroulés autour du vide. */ repos: Float32Array };

const vertex = `
attribute vec3 position; attribute vec3 normal; attribute vec2 fil;
uniform vec3 eye; uniform vec3 across; uniform vec3 above; uniform vec3 ahead; uniform vec2 zoom; uniform float shift; uniform float halo;
varying vec3 vNormal; varying vec3 vWorld; varying vec2 vFil;
void main() {
  vNormal = normal; vWorld = position; vFil = fil;
  vec3 p = halo > .5 ? (across * fil.x + above * fil.y) * 1.7 : position;
  vec3 e = p - eye; float depth = dot(e, ahead);
  gl_Position = vec4(dot(e, across) * zoom.x, dot(e, above) * zoom.y + shift * depth, depth - .8, depth);
}`;

const fragment = `
precision highp float;
varying vec3 vNormal; varying vec3 vWorld; varying vec2 vFil;
uniform vec3 eye; uniform float halo; uniform float lueur; uniform float quitte; uniform float tour; uniform float grainAt;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1.)), f.x), f.y); }
void main() {
  if (halo > .5) { float r = length(vFil); float g = exp(-r * r * 7.) * lueur * (1. - smoothstep(.7, 1., r)); gl_FragColor = vec4(vec3(.80, .74, 1.) * g, 0.); return; }
  float voix = smoothstep(.4, 2.2, vFil.x / tour - quitte);
  float bord = abs(vFil.y);
  // Le bord s'effiloche.
  if (bord > .95 + .05 * noise(vec2(vFil.x * 2.4, vFil.y * 3.))) discard;
  vec3 v = normalize(eye - vWorld), n = normalize(vNormal);
  float dedans = step(dot(n, v), 0.); if (dedans > .5) n = -n;
  float trame = .5 + .25 * sin(vFil.x * 6.2 + 1.5 * noise(vFil * vec2(.7, 4.))) + .25 * sin(vFil.y * 50. + 2. * noise(vFil * vec2(.5, 9.)));
  trame = mix(trame, .5, smoothstep(4., 8.5, length(eye - vWorld)));
  float froisse = noise(vec2(vFil.x * .35 + vFil.y * 1.6, vFil.y * 11.)) * .6 + noise(vec2(vFil.x * 1.1, vFil.y * 4.)) * .4;
  vec3 lampe = normalize(vec3(-.62, -.52, .60));
  float key = max(0., dot(n, lampe)), contre = pow(1. - max(0., dot(n, v)), 2.5), haut = n.z * .5 + .5;
  vec3 color = vec3(.90, .865, .82) * (.13 + key * .88) + vec3(.34, .30, .72) * (.12 + haut * .14) + vec3(.55, .48, .95) * contre * .30;
  color *= .72 + .20 * trame + .24 * froisse;
  color *= mix(1., .70, smoothstep(.86, .93, bord));
  // Dessous, il n'y a personne : seulement de la lumière.
  color = mix(color, (vec3(.10, .08, .24) + vec3(.74, .67, 1.) * lueur * (.35 + .75 * max(0., dot(n, normalize(-vWorld))))) * (.75 + .3 * trame), dedans * (1. - voix));
  float force = .74 + .26 * max(0., dot(n, v));
  color = mix(color, mix(vec3(.74, .69, .98), vec3(1., .985, .96), dedans) * force * (1.02 + .16 * trame), voix * .92);
  color += (hash(floor(gl_FragCoord.xy / 1.5) + grainAt) - .5) * .05;
  gl_FragColor = vec4(clamp(color, 0., 1.), 1.);
}`;

const NOMS = ["eye", "across", "above", "ahead", "zoom", "shift", "halo", "lueur", "quitte", "tour", "grainAt"] as const;
const unit = (a: Vec): Vec => {
  const size = Math.hypot(...a) || 1;
  return [a[0] / size, a[1] / size, a[2] / size];
};
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export async function ouvrirBande(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const reponse = await fetch(SOURCE, { signal });
  if (!reponse.ok) return null;
  const data = await reponse.arrayBuffer();
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const length = new DataView(data).getUint32(0, true);
  const { rangees, travers, tour, echelle } = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, length))) as { rangees: number; travers: number; tour: number; echelle: number };
  const total = rangees * travers;
  // Quatre fois la taille réelle, plus commode pour la caméra.
  const repos = Float32Array.from(new Int16Array(data, 4 + length, total * 3), (x) => (x / 32767) * echelle * 4);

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
  gl.blendFunc(gl.ONE, gl.ONE);

  const fil = new Float32Array(total * 2 + 8);
  const faces = new Uint16Array((rangees - 1) * (travers - 1) * 6);
  let f = 0;
  for (let r = 0; r < rangees; r++)
    for (let w = 0; w < travers; w++) {
      const i = r * travers + w;
      fil.set([r, (w / (travers - 1)) * 2 - 1], i * 2);
      if (r === rangees - 1 || w === travers - 1) continue;
      faces.set([i, i + 1, i + travers, i + 1, i + travers + 1, i + travers], f);
      f += 6;
    }
  fil.set([-1, -1, 1, -1, -1, 1, 1, 1], total * 2);
  const index = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW);
  const attribut = (name: string, parts: number, values: Float32Array<ArrayBuffer>, usage: number) => {
    const buffer = gl.createBuffer();
    const slot = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, values, usage);
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, parts, gl.FLOAT, false, 0, 0);
    return buffer;
  };
  const points = new Float32Array((total + 4) * 3);
  const normales = new Float32Array((total + 4) * 3);
  attribut("fil", 2, fil, gl.STATIC_DRAW);
  const tampons = [attribut("position", 3, points, gl.DYNAMIC_DRAW), attribut("normal", 3, normales, gl.DYNAMIC_DRAW)];
  const u = Object.fromEntries(NOMS.map((name) => [name, gl.getUniformLocation(program, name)])) as Record<(typeof NOMS)[number], WebGLUniformLocation | null>;

  return {
    rangees, travers, tour, repos,
    /** Place courante de chaque point, à remplir avant de peindre. */ points,
    /** Demi-largeur et demi-hauteur visibles à la distance donnée. */
    cadre(focale: number, distance: number): [number, number] {
      const [w, h] = [canvas.width, canvas.height];
      const k = w > h ? focale : focale * 0.86;
      return [(distance * w) / h / k, distance / k];
    },
    peindre(vue: Vue) {
      for (let r = 0; r < rangees; r++) {
        const avant = Math.max(0, r - 1) * travers;
        const apres = Math.min(rangees - 1, r + 1) * travers;
        for (let w = 0; w < travers; w++) {
          const [a, b, c, d] = [(avant + w) * 3, (apres + w) * 3, (r * travers + Math.max(0, w - 1)) * 3, (r * travers + Math.min(travers - 1, w + 1)) * 3];
          const [tx, ty, tz] = [points[b] - points[a], points[b + 1] - points[a + 1], points[b + 2] - points[a + 2]];
          const [sx, sy, sz] = [points[d] - points[c], points[d + 1] - points[c + 1], points[d + 2] - points[c + 2]];
          const i = (r * travers + w) * 3;
          normales[i] = tz * sy - ty * sz;
          normales[i + 1] = tx * sz - tz * sx;
          normales[i + 2] = ty * sx - tx * sy;
          const taille = Math.hypot(normales[i], normales[i + 1], normales[i + 2]) || 1;
          normales[i] /= taille;
          normales[i + 1] /= taille;
          normales[i + 2] /= taille;
        }
      }
      [points, normales].forEach((values, i) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, tampons[i]);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, values);
      });
      const [w, h] = [canvas.width, canvas.height];
      const k = w > h ? vue.focale : vue.focale * 0.86;
      const ahead = unit([vue.cible[0] - vue.oeil[0], vue.cible[1] - vue.oeil[1], vue.cible[2] - vue.oeil[2]]);
      const across = unit(cross(ahead, [0, 0, 1]));
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3fv(u.eye, vue.oeil);
      gl.uniform3fv(u.ahead, ahead);
      gl.uniform3fv(u.across, across);
      gl.uniform3fv(u.above, cross(across, ahead));
      gl.uniform2f(u.zoom, (k * h) / w, k);
      gl.uniform1f(u.shift, vue.decale);
      gl.uniform1f(u.lueur, vue.lueur);
      gl.uniform1f(u.quitte, vue.quitte);
      gl.uniform1f(u.tour, vue.tour);
      gl.uniform1f(u.grainAt, Math.floor(vue.temps * 12) % 97);
      gl.uniform1f(u.halo, 0);
      gl.disable(gl.BLEND);
      gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0);
      if (vue.lueur < 0.01) return;
      gl.uniform1f(u.halo, 1);
      gl.enable(gl.BLEND);
      gl.drawArrays(gl.TRIANGLE_STRIP, total, 4);
    },
  };
}
