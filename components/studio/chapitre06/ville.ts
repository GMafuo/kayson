import type { Vec } from "../chapitre02/calcul";

/** Le moteur 3D de la ville : le mot ROOFTOP en tours, et des centaines d'immeubles aux fenêtres allumées. Lettres : 3d/rooftop/rooftop.py. */
const LETTRES = "/mosaique/rooftop/lettres.bin";
/** Les deux silhouettes assises : 3d/rooftop/couple.py. */
const COUPLE = "/mosaique/rooftop/couple.bin";
export type Camera = { oeil: Vec; cible: Vec; focale: number };
export type Vue = {
  camera: Camera;
  /** D'où la phrase écrite par les fenêtres se lit. */ belvedere: Camera;
  /** Demi-largeur du mot, profondeur et hauteur des tours. */ mot: Vec;
  /** Où le couple est assis, et sa taille. */ couple: { lieu: Vec; taille: number };
  temps: number;
  /** De 0 (le titre, blanc sur noir) à 1 (la ville, la nuit). */ nuit: number;
  /** Part des lumières éteintes, de 0 à 1. */ eteint: number;
  /** Part des fenêtres de la phrase allumées, de 0 à 1. */ dit: number;
};

const camera = `
uniform vec3 eye; uniform vec3 across; uniform vec3 above; uniform vec3 ahead; uniform vec2 zoom;`;

const vertex = `
attribute vec3 position; attribute vec3 normal; attribute vec2 trame;
${camera} uniform vec3 mot; uniform float lettres; uniform vec3 lieu; uniform float grandeur;
varying vec3 vWorld; varying vec3 vNormal; varying vec2 vTrame; varying float vFar;
void main() {
  vec3 p = position; vNormal = normal; vTrame = trame;
  if (lettres > .5) { p *= mot; vNormal = normalize(normal / mot); vTrame = vec2(.21, 7.); }
  if (lettres < -.5) p = lieu + p * 1.5 * grandeur;
  vWorld = p; vec3 e = p - eye; float depth = dot(e, ahead); vFar = length(e);
  gl_Position = vec4(dot(e, across) * zoom.x, dot(e, above) * zoom.y, depth - .4, depth);
}`;

const fragment = `
precision highp float;
varying vec3 vWorld; varying vec3 vNormal; varying vec2 vTrame; varying float vFar;
uniform float lettres; uniform float nuit; uniform float eteint; uniform float dit; uniform float temps; uniform float pixels; uniform float hauteur; uniform vec3 eye;
uniform vec3 bEye; uniform vec3 bAcross; uniform vec3 bAbove; uniform vec3 bAhead; uniform vec2 bZoom; uniform sampler2D phrase;
float hash(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13 + p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1.)), f.x), f.y); }
void main() {
  vec3 n = normalize(vNormal);
  if (lettres < -.5) {
    // Le couple : du noir, et seulement un liseré, froid puis réchauffé par les fenêtres.
    vec3 v = normalize(eye - vWorld); float bord = pow(1. - abs(dot(n, v)), 1.9) * smoothstep(-.25, .8, n.z * .7 + n.y * .5);
    gl_FragColor = vec4(vec3(.006) + mix(vec3(.30, .31, .34), vec3(1., .70, .40), dit) * bord * 1.25, 1.); return;
  }
  bool toit = n.z > .5, face = abs(n.y) > .6;
  vec2 taille = toit ? vec2(vTrame.x, vTrame.x * 3.) : vec2(vTrame.x, vTrame.x * 1.35);
  vec2 lieu = toit ? vWorld.xy : vec2(face ? vWorld.x : vWorld.y, vWorld.z);
  vec2 g = lieu / taille, id = floor(g), f = fract(g) - .5;
  vec2 milieu = (id + .5) * taille;
  vec3 centre = toit ? vec3(milieu, vWorld.z) : face ? vec3(milieu.x, vWorld.y, milieu.y) : vec3(vWorld.x, milieu);
  float cote = toit ? 3. : face ? 1. : 2.;
  // Le numéro est arrondi : la moindre variation d'un pixel à l'autre casserait la fenêtre.
  float numero = floor(vTrame.y + .5);
  vec2 cle = id + vec2(numero * 17., numero * 5. + cote * 71.);
  float h1 = hash(cle), h2 = hash(cle + 31.7), h3 = hash(cle + 77.1);

  // Une fenêtre trop petite pour l'écran se fond dans la façade au lieu de scintiller.
  float px = taille.x * pixels / vFar, doux = clamp(1.6 / px, .02, .5);
  vec2 demi = toit ? vec2(.26, .30) : vec2(.29, .33);
  vec2 d = smoothstep(demi + doux, demi - doux, abs(f));
  float vitre = d.x * d.y;
  float etage = noise(vec2(id.y * .73, numero));
  float allume = step(h1, toit ? .035 : mix(.20, .62, etage)) * (.35 + .65 * h2);
  allume *= .93 + .07 * sin(temps * (1. + 3. * h3) + h1 * 40.);
  // Les lumières s'éteignent une à une...
  allume *= 1. - smoothstep(h3 * .85, h3 * .85 + .15, eteint) * (lettres > .5 ? .8 : .97);

  float brume = 1. - exp(-vFar * .011);
  vec3 mur = vec3(.050, .050, .054) * (face ? 1. : toit ? .55 : .62) + vec3(.030) * smoothstep(2., 0., vWorld.z);
  mur *= .8 + .4 * noise(lieu * 2.3);
  vec3 lampe = mix(vec3(.80, .83, .88), vec3(1., .96, .90), h2);
  vec3 color = mur + lampe * allume * vitre * mix(1.05, .95, brume);
  color = mix(color, vec3(.085, .085, .092) * (1. - .55 * eteint), brume * .55);

  // ... sauf celles qui, vues du toit, écrivent la phrase.
  vec3 e = centre - bEye; float loin = dot(e, bAhead);
  if (lettres < .5 && loin > 1.) {
    vec2 ecran = vec2(dot(e, bAcross), dot(e, bAbove)) * bZoom / loin * .5 + .5;
    float dedans = step(.45, texture2D(phrase, ecran).r) * step(abs(ecran.x - .5), .5) * step(abs(ecran.y - .5), .5);
    float feu = dedans * smoothstep(h2 * .8, h2 * .8 + .2, dit) * (.90 + .10 * sin(temps * 2.2 + h1 * 20.));
    vec2 large = smoothstep(vec2(.40) + doux, vec2(.40) - doux, abs(f));
    color = mix(color, vec3(1., .77, .46) * (.86 + .28 * h3), feu * large.x * large.y);
    color += vec3(.30, .15, .05) * feu * .55;
    // La phrase éclaire un peu la ville derrière eux.
    vec3 p = vWorld - bEye; vec2 autour = (vec2(dot(p, bAcross), dot(p, bAbove)) * bZoom / max(dot(p, bAhead), 1.) - vec2(0., -.42)) * vec2(1. / bZoom.x * bZoom.y, 1.);
    color += vec3(.26, .145, .07) * dit * exp(-dot(autour, autour) * 5.) * (1. - feu);
  }

  if (lettres > .5) {
    // Au début, les tours sont blanches et lisses.
    vec3 encre = vec3(.965) * (face ? 1. : toit ? .50 : .30);
    float passe = smoothstep(0., .35, nuit * 1.35 - vWorld.z / hauteur * .35 - .25 * h3 * step(.001, nuit));
    vec3 tour = color + vec3(.055, .055, .060) * (face ? 1. : .3) + (toit ? vec3(.10) : vec3(0.));
    color = mix(encre, tour, clamp(passe, 0., 1.));
  } else color *= smoothstep(.25, .9, nuit);
  color += (hash(gl_FragCoord.xy + floor(temps * 12.) * 7.) - .5) * .035 * smoothstep(.0, .06, color.r + .02) * (lettres > .5 ? nuit : 1.);
  gl_FragColor = vec4(clamp(color, 0., 1.), 1.);
}`;

const NOMS = ["eye", "across", "above", "ahead", "zoom", "mot", "lettres", "lieu", "grandeur", "nuit", "eteint", "dit", "temps", "pixels", "hauteur", "bEye", "bAcross", "bAbove", "bAhead", "bZoom", "phrase"] as const;
const unit = (a: Vec): Vec => {
  const size = Math.hypot(...a) || 1;
  return [a[0] / size, a[1] / size, a[2] / size];
};
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const hasard = (i: number, n: number) => {
  const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** La ville : des rangées d'immeubles, plus hauts vers le centre. Huit nombres par sommet : place, normale, fenêtre, numéro. */
function batir(depuis: Vec) {
  const v: number[] = [];
  const quad = (a: Vec, b: Vec, c: Vec, d: Vec, n: Vec, fenetre: number, numero: number) => {
    for (const p of [a, b, c, a, c, d]) v.push(...p, ...n, fenetre, numero);
  };
  let numero = 11;
  let y = 9;
  while (y < 120) {
    const profond = 2.4 + y * 0.035;
    const bout = 9 + y * 0.95;
    let x = -bout - 2 * hasard(numero, 1);
    while (x < bout) {
      numero++;
      const large = (1.5 + 2.1 * hasard(numero, 2)) * (1 + y * 0.012);
      const centre = Math.exp(-(((x + 5) / 26) ** 2));
      const haut = 2.2 + 5.2 * hasard(numero, 3) + smoothLoin(y) * (5 + 9 * centre * hasard(numero, 4) ** 1.6);
      const recule = 0.8 * hasard(numero, 5);
      const [x1, y0, y1] = [x + large, y + recule, y + recule + profond];
      const loin = Math.hypot(x + large / 2 - depuis[0], y0 - depuis[1], depuis[2] - haut / 2);
      const fenetre = Math.max(0.13, loin * 0.0064) * (0.9 + 0.25 * hasard(numero, 6));
      quad([x, y0, 0], [x1, y0, 0], [x1, y0, haut], [x, y0, haut], [0, -1, 0], fenetre, numero % 97);
      quad([x, y0, haut], [x1, y0, haut], [x1, y1, haut], [x, y1, haut], [0, 0, 1], fenetre, numero % 97);
      quad([x, y1, 0], [x, y0, 0], [x, y0, haut], [x, y1, haut], [-1, 0, 0], fenetre, numero % 97);
      quad([x1, y0, 0], [x1, y1, 0], [x1, y1, haut], [x1, y0, haut], [1, 0, 0], fenetre, numero % 97);
      x = x1 + 0.25 + (hasard(numero, 7) < 0.18 ? 1.1 : 0.1);
    }
    y += profond + 1.1 + y * 0.012;
  }
  // La rue.
  quad([-140, -40, 0], [140, -40, 0], [140, 130, 0], [-140, 130, 0], [0, 0, 1], 0.6, 3);
  return Float32Array.from(v);
}
const smoothLoin = (y: number) => Math.min(1, Math.max(0, (y - 18) / 40));

/** `ecrire` dessine la phrase en blanc sur noir, à la taille de l'écran. */
export async function ouvrirVille(canvas: HTMLCanvasElement, signal: AbortSignal, depuis: Vec, ecrire: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const [reponse, assis] = await Promise.all([fetch(LETTRES, { signal }), fetch(COUPLE, { signal })]);
  if (!reponse.ok || !assis.ok) return null;
  const lettres = new Int16Array(await reponse.arrayBuffer());
  const couple = await assis.arrayBuffer();
  const [sommets, indices] = new Uint32Array(couple, 0, 2);
  const gl = canvas.getContext("webgl", { alpha: false, antialias: true });
  const papier = document.createElement("canvas");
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

  const [position, normal, trame] = ["position", "normal", "trame"].map((name) => gl.getAttribLocation(program, name));
  const u = Object.fromEntries(NOMS.map((name) => [name, gl.getUniformLocation(program, name)])) as Record<(typeof NOMS)[number], WebGLUniformLocation | null>;
  const charger = (values: AllowSharedBufferSource) => {
    const made = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, made);
    gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW);
    return made;
  };
  const immeubles = batir(depuis);
  const [bLettres, bVille] = [charger(lettres), charger(immeubles)];
  const bCouple = charger(new Int16Array(couple, 8, sommets * 6));
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(couple, 8 + sommets * 12, indices), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(position);
  gl.enableVertexAttribArray(normal);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [nom, valeur] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, nom, valeur);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.uniform1i(u.phrase, 0);

  const repere = ({ oeil, cible, focale }: Camera) => {
    const ahead = unit([cible[0] - oeil[0], cible[1] - oeil[1], cible[2] - oeil[2]]);
    const across = unit(cross(ahead, [0, 0, 1]));
    return { oeil, ahead, across, above: cross(across, ahead), zoom: [(focale * canvas.height) / canvas.width, focale] as [number, number] };
  };
  const ecrirePhrase = () => {
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (papier.width === w && papier.height === h) return;
    papier.width = w;
    papier.height = h;
    plume.fillStyle = "#000";
    plume.fillRect(0, 0, w, h);
    plume.fillStyle = "#fff";
    ecrire(plume, w, h);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, papier);
  };

  return (vue: Vue) => {
    ecrirePhrase();
    const ici = repere(vue.camera);
    const la = repere(vue.belvedere);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0.027, 0.026, 0.028, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3fv(u.eye, ici.oeil);
    gl.uniform3fv(u.across, ici.across);
    gl.uniform3fv(u.above, ici.above);
    gl.uniform3fv(u.ahead, ici.ahead);
    gl.uniform2fv(u.zoom, ici.zoom);
    gl.uniform3fv(u.bEye, la.oeil);
    gl.uniform3fv(u.bAcross, la.across);
    gl.uniform3fv(u.bAbove, la.above);
    gl.uniform3fv(u.bAhead, la.ahead);
    gl.uniform2fv(u.bZoom, la.zoom);
    gl.uniform3fv(u.mot, vue.mot);
    gl.uniform1f(u.hauteur, vue.mot[2]);
    gl.uniform1f(u.nuit, vue.nuit);
    gl.uniform1f(u.eteint, vue.eteint);
    gl.uniform1f(u.dit, vue.dit);
    gl.uniform1f(u.temps, vue.temps);
    gl.uniform1f(u.pixels, (vue.camera.focale * canvas.height) / 2);

    gl.uniform1f(u.lettres, 1);
    gl.bindBuffer(gl.ARRAY_BUFFER, bLettres);
    gl.vertexAttribPointer(position, 3, gl.SHORT, true, 12, 0);
    gl.vertexAttribPointer(normal, 3, gl.SHORT, true, 12, 6);
    gl.disableVertexAttribArray(trame);
    gl.drawArrays(gl.TRIANGLES, 0, lettres.length / 6);
    if (vue.nuit < 0.2) return;
    gl.uniform1f(u.lettres, -1);
    gl.uniform3fv(u.lieu, vue.couple.lieu);
    gl.uniform1f(u.grandeur, vue.couple.taille);
    gl.bindBuffer(gl.ARRAY_BUFFER, bCouple);
    gl.vertexAttribPointer(position, 3, gl.SHORT, true, 12, 0);
    gl.vertexAttribPointer(normal, 3, gl.SHORT, true, 12, 6);
    gl.drawElements(gl.TRIANGLES, indices, gl.UNSIGNED_SHORT, 0);
    gl.uniform1f(u.lettres, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, bVille);
    gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 32, 0);
    gl.vertexAttribPointer(normal, 3, gl.FLOAT, false, 32, 12);
    gl.enableVertexAttribArray(trame);
    gl.vertexAttribPointer(trame, 2, gl.FLOAT, false, 32, 24);
    gl.drawArrays(gl.TRIANGLES, 0, immeubles.length / 8);
  };
}
