import { clamp, type Vec } from "../chapitre02/calcul";

/** Le moteur 3D du vol : un jet, une piste qui part en looping et une mer de nuages, imprimés en deux encres. Avion : 3d/atterrissage/avion.py. */
const SOURCE = "/mosaique/atterrissage/avion.bin";
export const RAYON = 10;
export const BOUCLE = 2 * Math.PI * RAYON;
const [DEBUT, BOUT, DEMI] = [-46, BOUCLE + 7, 2.6];
export type Repere = { p: Vec; avant: Vec; haut: Vec };
export type Vue = {
  oeil: Vec; cible: Vec; haut: Vec; focale: number; temps: number;
  avion: Repere; /** Place de l'ombre sur la piste : distance, écart, hauteur de vol. */ ombre: Vec;
};

export const unit = (a: Vec): Vec => {
  const size = Math.hypot(...a) || 1;
  return [a[0] / size, a[1] / size, a[2] / size];
};
export const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** La piste, à la distance s : tout droit, un tour complet, puis plus rien. */
export function piste(s: number): Repere {
  if (s <= 0) return { p: [0, s, 0], avant: [0, 1, 0], haut: [0, 0, 1] };
  const k = clamp(s / BOUCLE);
  const x = 7.5 * k * k * (3 - 2 * k);
  if (s >= BOUCLE) return { p: [x, s - BOUCLE, 0], avant: [0, 1, 0], haut: [0, 0, 1] };
  const a = s / RAYON;
  return { p: [x, RAYON * Math.sin(a), RAYON * (1 - Math.cos(a))], avant: unit([(45 * k * (1 - k)) / BOUCLE, Math.cos(a), Math.sin(a)]), haut: [0, -Math.sin(a), Math.cos(a)] };
}

const vertex = `
attribute vec3 position; attribute vec3 normal; attribute vec2 bande;
uniform vec3 eye; uniform vec3 across; uniform vec3 above; uniform vec3 ahead; uniform vec2 zoom; uniform float genre; uniform vec3 lieu; uniform mat3 sens;
varying vec3 vWorld; varying vec3 vNormal; varying vec2 vBande; varying vec3 vPose;
void main() {
  vPose = normal; vBande = bande; vNormal = normal; vWorld = position;
  if (genre < .5) { vWorld = ahead + across * position.x / zoom.x + above * position.y / zoom.y; gl_Position = vec4(position.xy, .999, 1.); return; }
  if (genre > 1.5) { vWorld = lieu + sens * (position * 2.); vNormal = sens * normal; }
  vec3 e = vWorld - eye; float depth = dot(e, ahead);
  gl_Position = vec4(dot(e, across) * zoom.x, dot(e, above) * zoom.y, depth - .3, depth);
}`;

const fragment = `
precision highp float;
varying vec3 vWorld; varying vec3 vNormal; varying vec2 vBande; varying vec3 vPose;
uniform vec3 eye; uniform float genre; uniform float temps; uniform vec3 ombre; uniform sampler2D titre;
float hash(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13 + p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1.)), f.x), f.y); }
float nuages(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 3; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= .5; } return s; }
const vec3 soleil = vec3(.28, .90, .33);
float ciel(vec3 d) {
  float l;
  float brume = exp(-abs(d.z) * 9.);
  if (d.z < 0.) {
    vec2 p = (eye.xy + d.xy * (eye.z + 9.) / max(-d.z, .012)) * .05 + vec2(0., temps * .012);
    float n = nuages(p), m = nuages(p + soleil.xy * .16);
    l = .50 + ((n - m) * 1.3 + (n - .44) * 1.0) * smoothstep(.02, .30, -d.z);
    l = mix(l, .80, clamp(brume * 1.25, 0., 1.));
  } else {
    vec2 p = d.xy / (d.z + .10) * vec2(.55, 1.1) + temps * .006;
    l = .30 + .40 * brume + .34 * smoothstep(.50, .78, nuages(p)) * (1. - brume);
  }
  float s = dot(d, normalize(soleil));
  return max(l + .20 * smoothstep(.90, 1., s), smoothstep(.9905, .9915, s) * step(0., d.z));
}
void main() {
  float l;
  if (genre < .5) l = ciel(normalize(vWorld));
  else {
    vec3 v = normalize(eye - vWorld), n = normalize(vNormal); float loin = length(eye - vWorld);
    if (dot(n, v) < 0.) n = -n;
    vec3 sun = normalize(vec3(.45, -.25, .85)); float key = max(0., dot(n, sun));
    if (genre > 1.5) {
      // La lumière suit l'avion, pour qu'il reste clair la tête en bas ; un trait d'encre le détache des nuages.
      float jour = max(0., dot(normalize(vPose), sun));
      l = .16 + .80 * max(jour, key * .8);
      l *= smoothstep(.10, .34, dot(n, v));
    } else {
      float w = vBande.x, s = vBande.y;
      l = .15 + .07 * key;
      float net = clamp(loin * .0028, .004, .12), a = abs(w), peint = 0.;
      peint = max(peint, smoothstep(net, -net, abs(a - 2.32) - .055));
      if (s > -27.) peint = max(peint, smoothstep(net, -net, a - .07) * step(.45, fract(s / 3.)));
      vec2 t = vec2(w / 4.3 + .5, (s + 41.5) / 11.);
      if (t.x > 0. && t.x < 1. && t.y > 0. && t.y < 1.) peint = max(peint, texture2D(titre, t).r);
      if (s > -29.6 && s < -27.6) peint = max(peint, step(.5, fract(a * 2.6 + .1)) * step(a, 2.05));
      l = mix(l, 1., peint);
      // Les feux du bord de piste.
      float feu = length(vec2(a - 2.50, (fract(s / 2.) - .5) * 2.)); l = max(l, smoothstep(.10 + net, .05, feu));
      vec2 o = vec2(w - ombre.y, s - ombre.x); float flou = .08 + ombre.z * .28;
      float corps = smoothstep(.20 + flou, .20 - flou * .5, abs(o.x)) * smoothstep(1.6 + flou, 1.5 - flou, abs(o.y));
      float ailes = smoothstep(.28 + flou, .16 - flou * .5, abs(o.y - .1 + abs(o.x) * .42)) * smoothstep(1.5 + flou, 1.45 - flou, abs(o.x));
      l *= 1. - .85 * max(corps, ailes) / (1. + ombre.z * .35);
      l = mix(l, .62, 1. - exp(-loin * .006));
    }
  }
  // Deux encres et du papier, en aplats doux ; un voile invisible évite les bandes dans les dégradés.
  l += (hash(gl_FragCoord.xy) - .5) * .012;
  vec3 nuit = vec3(.125, .165, .455), violet = vec3(.345, .335, .800), papier = vec3(.957, .957, .725);
  float a = smoothstep(.10, .36, l), b = smoothstep(.40, .82, l);
  gl_FragColor = vec4(mix(mix(nuit, violet, a), papier, b), 1.);
}`;

const NOMS = ["eye", "across", "above", "ahead", "zoom", "genre", "lieu", "sens", "temps", "ombre", "titre"] as const;

function ruban() {
  const v: number[] = [];
  const pas = 0.5;
  const bord = (s: number, w: number) => {
    const { p, avant, haut } = piste(s);
    const droite = unit(cross(avant, haut));
    return [p[0] + droite[0] * w, p[1] + droite[1] * w, p[2] + droite[2] * w, ...haut, w, s];
  };
  for (let s = DEBUT; s < BOUT; s += pas) {
    const [a, b, c, d] = [bord(s, -DEMI), bord(s, DEMI), bord(s + pas, DEMI), bord(s + pas, -DEMI)];
    v.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
  return Float32Array.from(v);
}

/** `ecrire` peint le titre en blanc sur noir, à plat sur la piste. */
export async function ouvrirCiel(canvas: HTMLCanvasElement, signal: AbortSignal, ecrire: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const reponse = await fetch(SOURCE, { signal });
  if (!reponse.ok) return null;
  const jet = await reponse.arrayBuffer();
  const [sommets, indices] = new Uint32Array(jet, 0, 2);
  const gl = canvas.getContext("webgl", { alpha: false, antialias: true });
  const papier = document.createElement("canvas");
  [papier.width, papier.height] = [1024, 2048];
  const plume = papier.getContext("2d");
  if (!gl || !plume) return null;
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

  plume.fillStyle = "#000";
  plume.fillRect(0, 0, papier.width, papier.height);
  plume.fillStyle = "#fff";
  ecrire(plume, papier.width, papier.height);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, papier);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const [position, normal, bande] = ["position", "normal", "bande"].map((name) => gl.getAttribLocation(program, name));
  const u = Object.fromEntries(NOMS.map((name) => [name, gl.getUniformLocation(program, name)])) as Record<(typeof NOMS)[number], WebGLUniformLocation | null>;
  const charger = (values: AllowSharedBufferSource) => {
    const made = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, made);
    gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW);
    return made;
  };
  const sol = ruban();
  const [bCiel, bPiste, bJet] = [charger(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0])), charger(sol), charger(new Int16Array(jet, 8, sommets * 6))];
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(jet, 8 + sommets * 12, indices), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(position);
  gl.uniform1i(u.titre, 0);

  return (vue: Vue) => {
    const [w, h] = [canvas.width, canvas.height];
    const ahead = unit([vue.cible[0] - vue.oeil[0], vue.cible[1] - vue.oeil[1], vue.cible[2] - vue.oeil[2]]);
    const across = unit(cross(ahead, vue.haut));
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3fv(u.eye, vue.oeil);
    gl.uniform3fv(u.ahead, ahead);
    gl.uniform3fv(u.across, across);
    gl.uniform3fv(u.above, cross(across, ahead));
    gl.uniform2f(u.zoom, (vue.focale * h) / w, vue.focale);
    gl.uniform1f(u.temps, vue.temps);
    gl.uniform3fv(u.ombre, vue.ombre);

    gl.uniform1f(u.genre, 0);
    gl.disableVertexAttribArray(normal);
    gl.disableVertexAttribArray(bande);
    gl.bindBuffer(gl.ARRAY_BUFFER, bCiel);
    gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    gl.uniform1f(u.genre, 1);
    gl.enableVertexAttribArray(normal);
    gl.enableVertexAttribArray(bande);
    gl.bindBuffer(gl.ARRAY_BUFFER, bPiste);
    gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 32, 0);
    gl.vertexAttribPointer(normal, 3, gl.FLOAT, false, 32, 12);
    gl.vertexAttribPointer(bande, 2, gl.FLOAT, false, 32, 24);
    gl.drawArrays(gl.TRIANGLES, 0, sol.length / 8);

    const { p, avant, haut } = vue.avion;
    const droite = unit(cross(avant, haut));
    gl.uniform1f(u.genre, 2);
    gl.uniform3fv(u.lieu, p);
    gl.uniformMatrix3fv(u.sens, false, [...droite, ...avant, ...cross(droite, avant)]);
    gl.disableVertexAttribArray(bande);
    gl.bindBuffer(gl.ARRAY_BUFFER, bJet);
    gl.vertexAttribPointer(position, 3, gl.SHORT, true, 12, 0);
    gl.vertexAttribPointer(normal, 3, gl.SHORT, true, 12, 6);
    gl.drawElements(gl.TRIANGLES, indices, gl.UNSIGNED_SHORT, 0);
  };
}
