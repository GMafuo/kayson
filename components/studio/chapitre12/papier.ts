/** Le livre : des feuilles qui se courbent. Unité : la largeur d'une page. x à droite, y vers le haut de la page, z vers nous. */
export const POINTS = 25;
const commun = `
uniform vec4 camera; uniform vec3 pose; uniform float forme;
vec4 ecran(vec3 p) {
  p.xy -= pose.xy; float c = cos(pose.z), s = sin(pose.z); p.xy = vec2(c * p.x - s * p.y, s * p.x + c * p.y);
  c = cos(camera.x); s = sin(camera.x); p.yz = vec2(c * p.y + s * p.z, -s * p.y + c * p.z); p.xy += vec2(0., camera.w);
  float d = camera.y - p.z; return vec4(p.x * camera.z / forme, p.y * camera.z, d * 1.002 - .1, d);
}`;

export const page = [
  `attribute vec3 place; uniform vec2 profil[${POINTS}]; uniform float haut; varying vec2 vU; varying vec2 vN; varying float vW; varying float vX;
${commun}
void main() {
  int i = int(place.x + .5); vec2 p = profil[i]; vec2 a = profil[i > 0 ? i - 1 : 0], b = profil[i < ${POINTS - 1} ? i + 1 : ${POINTS - 1}];
  vN = normalize(vec2(a.y - b.y, b.x - a.x)); vU = vec2(place.x / ${POINTS - 1}., .5 - place.y); vW = place.z; vX = p.x;
  gl_Position = ecran(vec3(p.x, place.y * haut, p.y * place.z));
}`,
  `precision highp float; varying vec2 vU; varying vec2 vN; varying float vW; varying float vX;
uniform sampler2D devant; uniform sampler2D derriere; uniform vec3 mode; uniform float ombre; uniform float bout; uniform float epais;
void main() {
  // mode.x : 0 papier, 1 tranche, 2 dos. mode.y et z : la photo est une double page (1) ou une couverture seule (0).
  vec3 c; vec2 n = normalize(vN); float jour;
  if (mode.x > 1.5) { c = texture2D(devant, vec2(vW, vU.y)).rgb; jour = .82; }
  else if (mode.x > .5) { float l = vW * epais * 420.; c = vec3(.93, .90, .85) * (.80 + .16 * sin(l) + .06 * sin(l * 2.7 + vU.x * 9.)); jour = .55 + .45 * vW; }
  else {
    // Vue de l'arrière, la feuille montre la page de gauche ; de l'avant, celle de droite.
    bool gauche = !gl_FrontFacing; if (gauche) n = -n;
    c = gauche ? texture2D(devant, vec2(.5 - vU.x * .5, vU.y)).rgb : texture2D(derriere, vec2(mode.z > .5 ? .5 + vU.x * .5 : vU.x, vU.y)).rgb;
    jour = .60 + .42 * max(0., dot(n, normalize(vec2(-.42, 1.)))) + .10 * pow(max(0., dot(n, normalize(vec2(-.2, 1.)))), 24.);
    jour *= 1. - .42 * exp(-vU.x * 15.) * mode.y;
  }
  float cote = bout < 0. ? smoothstep(bout - .22, bout + .10, vX) * step(vX, 0.) : smoothstep(bout + .22, bout - .10, vX) * step(0., vX);
  gl_FragColor = vec4(c * jour * (1. - ombre * cote), 1.);
}`,
] as const;

export const sol = [
  `attribute vec3 place; varying vec2 vP; ${commun}
void main() { vP = place.xy * 5.; gl_Position = ecran(vec3(vP, -.002)); }`,
  `precision highp float; varying vec2 vP; uniform vec4 zone; uniform vec3 fond;
float bord(vec2 p, float flou) { vec2 q = abs(p - zone.xy) - zone.zw; return smoothstep(flou, -flou * .5, length(max(q, 0.)) + min(max(q.x, q.y), 0.)); }
void main() { gl_FragColor = vec4(fond * (1. - .34 * bord(vP + vec2(-.03, .05), .32) - .30 * bord(vP + vec2(-.01, .015), .07)), 1.); }`,
] as const;
