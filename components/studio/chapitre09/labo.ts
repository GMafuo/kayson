import type { Vec } from "../chapitre02/calcul";

/** Le moteur 3D de la page : un appareil instantané et la photo qui en sort, la cover d'Argentique. Modèle : 3d/argentique/appareil.py. */
const [APPAREIL, COVER] = ["/mosaique/argentique/appareil.bin", "/mosaique/argentique/cover.webp"];
/** Demi-largeur et demi-hauteur du tirage, puis de l'image, et montée de l'image dans le tirage. */
export const TIRAGE = { bord: [0.63, 0.755], image: [0.55, 0.55], leve: 0.125 } as const;
export type Objet = { lieu: Vec; /** Colonnes : droite, profondeur, haut. */ sens: number[]; taille: number };
export type Vue = {
  focale: number;
  appareil: Objet | null; tirage: Objet | null;
  /** De 0 (noir) à 1 (révélée). */ revele: number;
  /** De 0 à 1 : le flash. */ flash: number;
};

const vertex = `
attribute vec3 position; attribute vec3 normal; attribute float matiere;
uniform float genre; uniform vec3 oeil; uniform vec2 zoom; uniform vec3 lieu; uniform mat3 sens; uniform float taille;
varying vec3 vPlace; varying vec3 vNormal; varying vec3 vPose; varying vec2 vPlan; varying float vMatiere;
void main() {
  vMatiere = matiere * 32767.; vPose = position * 2.; vNormal = normalize(sens * normal); vPlan = position.xz;
  if (genre > 3.5) { gl_Position = vec4(position.xz, -.9999, 1.); return; }
  vec3 p = genre > 2.5 ? position * vec3(${TIRAGE.bord[0]}, 1., ${TIRAGE.bord[1]}) : position * 2.;
  if (genre > 2.5) vPlan = p.xz;
  vPlace = lieu + sens * (p * taille); vec3 e = vPlace - oeil;
  gl_Position = vec4(e.x * zoom.x, e.z * zoom.y, e.y - .3, e.y);
}`;

const fragment = `
precision highp float;
varying vec3 vPlace; varying vec3 vNormal; varying vec3 vPose; varying vec2 vPlan; varying float vMatiere;
uniform float genre; uniform vec3 oeil; uniform float revele; uniform float flash; uniform sampler2D photo;
float carre(vec2 p, vec2 b, float r) { vec2 d = abs(p) - b + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }

// La lumière du studio : une grande fenêtre douce à gauche, une plus fine à droite.
float studio(vec3 r) { return smoothstep(.30, .55, r.z) * smoothstep(-.95, -.75, r.x) * smoothstep(.05, -.15, r.x) + .45 * smoothstep(.62, .70, r.x) * smoothstep(.84, .78, r.x) * smoothstep(-.3, .1, r.z); }

void main() {
  if (genre > 3.5) { gl_FragColor = vec4(vec3(1., .985, .975) * flash, flash); return; }
  if (genre > 2.5) {
    vec2 b = vec2(${TIRAGE.bord[0]}, ${TIRAGE.bord[1]}), m = vec2(${TIRAGE.image[0]}, ${TIRAGE.image[1]}); vec2 q = vPlan - vec2(0., ${TIRAGE.leve});
    if (carre(vPlan, b, .035) > 0.) discard;
    vec3 papier = vec3(.985, .965, .945) * (.97 + .03 * vPlan.y);
    float dedans = smoothstep(.002, -.002, carre(q, m, .012));
    vec2 uv = q / m * .5 + .5;
    vec3 vue = texture2D(photo, uv).rgb;
    // La révélation : du noir, un voile violet qui part du bas, puis l'image.
    float monte = clamp(revele * 1.5 - uv.y * .32 - .12 * uv.x, 0., 1.);
    vec3 voile = mix(vec3(.42, .30, .30), vec3(.22, .15, .25), smoothstep(0., .7, uv.y));
    vec3 c = mix(vec3(.085, .070, .085), voile, smoothstep(0., .45, monte));
    c = mix(c, mix(voile, vue, .45), smoothstep(.2, .7, monte)); c = mix(c, vue, smoothstep(.55, 1., monte));
    // Le film plastique, à peine.
    c += .05 * smoothstep(.10, .0, abs(uv.x + uv.y * .35 - .95)) * (1. - revele);
    gl_FragColor = vec4(mix(papier, c, dedans), 1.); return;
  }
  vec3 n = normalize(vNormal), v = normalize(oeil - vPlace); float bord = 1. - max(0., dot(n, v));
  float m = floor(vMatiere + .5);
  vec3 c = m < .5 ? vec3(.975, .945, .935) : m < 1.5 ? vec3(.62, .20, .38) : m < 2.5 ? vec3(.07, .045, .06) : m < 3.5 ? vec3(.045, .02, .05) : m < 4.5 ? vec3(1., .97, .93) : vec3(.90, .72, .79);
  // Une ceinture rose fait le tour de la coque.
  if (m < .5) c = mix(c, vec3(.62, .20, .38), smoothstep(.054, .050, abs(vPose.z + .74)));
  vec3 soleil = normalize(vec3(-.45, -.65, .75)); float jour = .5 + .5 * dot(n, soleil);
  float eclat = studio(reflect(-v, n));
  vec3 s = c * mix(vec3(.50, .36, .46), vec3(1.05, 1.03, 1.01), smoothstep(.08, .95, jour));
  s += (m > 2.5 && m < 3.5 ? .75 : m > 4.5 || m < .5 ? .10 : .22) * eclat;
  if (m > 2.5 && m < 3.5) s += vec3(.55, .18, .42) * pow(bord, 1.6) + vec3(.16, .05, .16) * smoothstep(-.3, .3, -n.z);
  s += vec3(.95, .55, .70) * pow(bord, 3.5) * .30;
  if (m > 3.5 && m < 4.5) s = mix(s, vec3(1.), .35 + flash);
  gl_FragColor = vec4(s, 1.);
}`;

const NOMS = ["genre", "oeil", "zoom", "lieu", "sens", "taille", "revele", "flash", "photo"] as const;

export async function ouvrirLabo(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const [reponse, cover] = await Promise.all([fetch(APPAREIL, { signal }), fetch(COVER, { signal })]);
  if (!reponse.ok || !cover.ok) return null;
  const [modele, image] = await Promise.all([reponse.arrayBuffer(), cover.blob().then((blob) => createImageBitmap(blob, { imageOrientation: "flipY" }))]);
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
  if (!gl) return null;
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
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const [position, normal, matiere] = ["position", "normal", "matiere"].map((nom) => gl.getAttribLocation(program, nom));
  const u = Object.fromEntries(NOMS.map((nom) => [nom, gl.getUniformLocation(program, nom)])) as Record<(typeof NOMS)[number], WebGLUniformLocation | null>;
  for (const place of [position, normal, matiere]) gl.enableVertexAttribArray(place);

  const [sommets, indices] = new Uint32Array(modele, 0, 2);
  const [points, ordre] = [gl.createBuffer(), gl.createBuffer()];
  gl.bindBuffer(gl.ARRAY_BUFFER, points);
  gl.bufferData(gl.ARRAY_BUFFER, new Int16Array(modele, 8, sommets * 8), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ordre);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(modele, 8 + sommets * 16, indices), gl.STATIC_DRAW);
  const appareil = () => {
    gl.bindBuffer(gl.ARRAY_BUFFER, points);
    gl.vertexAttribPointer(position, 3, gl.SHORT, true, 16, 0);
    gl.vertexAttribPointer(normal, 3, gl.SHORT, true, 16, 6);
    gl.vertexAttribPointer(matiere, 1, gl.SHORT, true, 16, 12);
    gl.drawElements(gl.TRIANGLES, indices, gl.UNSIGNED_SHORT, 0);
  };
  const plan = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, plan);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, 0, -1, 0, -1, 0, 0, 1, 0, -1, 0, -1, 0, 0, -1, 0, 1, 0, -1, 0, 0, 1, 0, 1, 0, -1, 0, 0]), gl.STATIC_DRAW);
  const carton = () => {
    gl.bindBuffer(gl.ARRAY_BUFFER, plan);
    gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 28, 0);
    gl.vertexAttribPointer(normal, 3, gl.FLOAT, false, 28, 12);
    gl.vertexAttribPointer(matiere, 1, gl.FLOAT, false, 28, 24);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  image.close();

  const poser = (genre: number, o: Objet) => {
    gl.uniform1f(u.genre, genre);
    gl.uniform3fv(u.lieu, o.lieu);
    gl.uniformMatrix3fv(u.sens, false, o.sens);
    gl.uniform1f(u.taille, o.taille);
  };

  return (vue: Vue) => {
    gl.uniform1f(u.revele, vue.revele);
    gl.uniform1f(u.flash, vue.flash);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(u.oeil, 0, 0, 0);
    gl.uniform2f(u.zoom, (vue.focale * canvas.height) / canvas.width, vue.focale);
    if (vue.appareil) {
      poser(1, vue.appareil);
      appareil();
    }
    if (vue.tirage) {
      poser(3, vue.tirage);
      carton();
    }
    if (vue.flash > 0) {
      gl.enable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.uniform1f(u.genre, 4);
      carton();
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
    }
  };
}
