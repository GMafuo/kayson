/** Les matières de l'hortensia. Unité : le rayon de la boule de fleurs. x à droite, y en haut, z vers nous. */
const commun = `
uniform vec3 oeil; uniform vec2 zoom;
vec4 ecran(vec3 p) { vec3 e = p - oeil; return vec4(e.x * zoom.x, e.y * zoom.y, -e.z * 1.004 - .1004, -e.z); }`;
const lumiere = `
const vec3 LAMPE = vec3(-.50, .66, .56);
vec3 film(vec3 c) { c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
float gris(vec3 c) { return dot(c, vec3(.34, .54, .12)); }`;
// Une feuille ou un pétale : une bande qui se courbe d'un angle de départ `a`, puis de `b` le long de sa longueur.
const courbe = `
vec2 arc(float v, float a, float b) { b = abs(b) < .02 ? .02 : b; return vec2(sin(a + b * v) - sin(a), cos(a) - cos(a + b * v)) / b; }`;

export const fleur = [
  `attribute vec3 place; attribute vec3 vers; attribute vec4 sort;
uniform mat3 tete; uniform vec3 centre; uniform float eclot; uniform float vole; uniform float temps;
varying vec3 vN; varying vec3 vP; varying vec2 vU; varying float vOmbre; varying float vVif; varying vec4 vSort; varying float vCoeur;
${commun}${courbe}
mat3 tour(vec3 k, float a) { float c = cos(a), s = sin(a), d = 1. - c; return mat3(c + k.x * k.x * d, k.y * k.x * d + k.z * s, k.z * k.x * d - k.y * s, k.x * k.y * d - k.z * s, c + k.y * k.y * d, k.z * k.y * d + k.x * s, k.x * k.z * d + k.y * s, k.y * k.z * d - k.x * s, c + k.z * k.z * d); }
vec3 petale(vec2 q, float o, float n) {
  float u = q.x, v = q.y, large = .64 * pow(v, .62) * sqrt(max(0., 1. - pow(v, 3.4)));
  float fane = 1. - o; vec2 r = arc(v, mix(1.05 + .35 * sort.w, .40 + .10 * mod(n, 2.), o), mix(1.5 + 1.2 * sort.x, -.62 - .35 * sort.w, o));
  float x = u * large * mix(.62, 1., o), creux = x * x * mix(1.7, .42, o);
  float pli = sin(v * 8. + sort.w * 20. + n * 2.1) * u * abs(u) * mix(.15, .045, o) + sin(u * 7. + v * 5. + sort.x * 30.) * .035 * fane * v;
  return vec3(r.x - creux * .4, x, r.y + creux + pli);
}
void main() {
  float o = smoothstep(sort.x, sort.x + .42, eclot); vVif = smoothstep(sort.x, sort.x + .30, eclot); vSort = sort; vU = place.xy; vCoeur = step(3.5, place.z);
  vec3 p, n;
  if (vCoeur > .5) { p = vec3(cos(place.x) * sin(place.y), sin(place.x) * sin(place.y), cos(place.y)) * .085; n = p; p.z += .05; }
  else {
    p = petale(place.xy, o, place.z); float s = place.y > .95 ? -.03 : .03;
    vec3 du = petale(place.xy + vec2(.04, 0.), o, place.z) - petale(place.xy - vec2(.04, 0.), o, place.z), dv = (petale(place.xy + vec2(0., s), o, place.z) - p) * sign(s);
    n = cross(dv, du); float a = place.z * 1.5707963, c = cos(a), i = sin(a);
    p.xy = vec2(c * p.x - i * p.y, i * p.x + c * p.y); n.xy = vec2(c * n.x - i * n.y, i * n.x + c * n.y); p.z += mod(place.z, 2.) * .05;
  }
  float taille = mix(.27, .272, o) * sort.z, tourne = sort.y + vole * (sort.w - .5) * 9.; float c = cos(tourne), i = sin(tourne);
  p.xy = vec2(c * p.x - i * p.y, i * p.x + c * p.y); n.xy = vec2(c * n.x - i * n.y, i * n.x + c * n.y);
  // Chaque fleurette regarde vers l'extérieur de la boule, un peu de travers.
  vec3 h = normalize(vers + (vec3(sort.w, sort.z, fract(sort.y * 3.7)) - vec3(.5, 1., .5)) * vec3(.75, .5, .75)), e = normalize(cross(abs(h.y) < .9 ? vec3(0., 1., 0.) : vec3(1., 0., 0.), h)), f = cross(h, e);
  mat3 m = mat3(e, f, h); p = m * p * taille; n = m * normalize(n);
  float loin = mix(.70, 1., o) * (.93 + .13 * fract(sort.w * 7.3)); vec3 q = vers * loin * vec3(1., .88, 1.) + p; vOmbre = length(q * vec3(1., 1.1, 1.)) / mix(.76, 1., o);
  if (vole > 0.) { mat3 r = tour(normalize(vec3(sort.w - .5, .6, sort.x - .4)), vole * (2. + 5. * sort.w)); q = q - p + r * p; n = r * n; }
  vec3 monde = centre + tete * q; monde.y -= (1. - o) * .06 * sort.w; monde += tete * vers * .010 * sin(temps * 1.3 + sort.y * 5.);
  float g = vole * vole * (3. - 2. * vole); monde += tete * vers * g * (1.5 + 4. * sort.w) + vec3(0., .5 * g, g * (2.5 + 5. * fract(sort.y)));
  vN = tete * n; vP = monde; gl_Position = ecran(monde);
}`,
  `precision highp float;
varying vec3 vN; varying vec3 vP; varying vec2 vU; varying float vOmbre; varying float vVif; varying vec4 vSort; varying float vCoeur;
uniform vec3 oeil; uniform vec3 centre; uniform float vole;
${lumiere}
void main() {
  vec3 v = normalize(oeil - vP), n = normalize(vN); if (dot(n, v) < 0.) n = -n;
  float u = vU.x, l = vU.y, w = abs(u);
  // Nervures : une au milieu, les autres en éventail.
  float cote = l * 6. - w * 1.4 - w * w * 1.8, trait = abs(fract(cote) - .5), fin = abs(fract(cote * 3. + u * 2.) - .5);
  float nerf = (1. - vCoeur) * (.75 * exp(-w * 26.) * (1. - l) + .26 * smoothstep(.16, 0., trait) * (1. - w * .7) + .10 * smoothstep(.25, 0., fin));
  vec3 creme = mix(vec3(.80, .66, .25), vec3(.88, .78, .43), vSort.w), jeune = vec3(.52, .60, .16);
  vec3 c = mix(jeune, creme, smoothstep(.0, .42 + .3 * vSort.x, l)); c = mix(c, vec3(.58, .52, .13), vCoeur); c *= 1. - .26 * nerf;
  float cru = mix(.60, 1., smoothstep(.0, .3, l)), seche = .5 + .5 * sin(l * 11. + u * 5. + vSort.y * 9.);
  vec3 terne = vec3(.98, 1., 1.02) * gris(c) * mix(.30, .52, vSort.w) * mix(1., .62, smoothstep(.55, 1., l) * seche) * mix(1., .8, smoothstep(.6, 1., w));
  c = mix(terne, c, vVif);
  vec3 dehors = normalize(vP - centre + vec3(0., 0., .001)); float globe = mix(.5 + .5 * dot(dehors, LAMPE), 1., vole);
  float ombre = mix(mix(.16, 1., smoothstep(.80, 1.17, vOmbre)) * cru, 1., vole * .7); ombre *= mix(.30, 1., smoothstep(.05, .85, globe));
  float jour = max(0., dot(n, LAMPE) * .72 + .28), travers = max(0., dot(-n, LAMPE)) * .55, ciel = .5 + .5 * n.y;
  vec3 r = c * (vec3(1.12, 1.03, .86) * jour + vec3(.13, .16, .15) * ciel) * ombre + c * mix(c, vec3(1.), .35) * vec3(.80, .78, .55) * travers * (.35 + .65 * ombre) * (.3 + .7 * vVif);
  float k = pow(max(0., dot(n, normalize(LAMPE + v))), 26.); r += vec3(.10) * k * ombre;
  gl_FragColor = vec4(film(r), 1.);
}`,
] as const;

const beziers = `
uniform vec3 p0; uniform vec3 p1; uniform vec3 p2; uniform vec3 p3;
vec3 suivre(float k) { float i = 1. - k; return i * i * i * p0 + 3. * i * i * k * p1 + 3. * i * k * k * p2 + k * k * k * p3; }`;

export const tige = [
  `attribute vec3 place; uniform float boule; uniform float vif; uniform vec3 centre; varying vec3 vN; varying vec3 vP; varying float vK;
${commun}${beziers}
void main() {
  vec3 p, n; vK = place.y;
  if (boule > .5) { n = place; p = centre + place * mix(.52, .80, vif); vK = 1.; }
  else {
    p = suivre(place.y); vec3 t = normalize(suivre(place.y + .01) - suivre(place.y - .01)), a = normalize(cross(t, vec3(0., 0., 1.))), b = cross(a, t);
    n = a * cos(place.x) + b * sin(place.x); p += n * mix(.085, .058, place.y) * (1. + .35 * smoothstep(.94, 1., place.y));
  }
  vN = n; vP = p; gl_Position = ecran(p);
}`,
  `precision highp float; varying vec3 vN; varying vec3 vP; varying float vK; uniform float boule; uniform float vif; uniform vec3 oeil;
${lumiere}
void main() {
  vec3 n = normalize(vN), c = mix(vec3(.10, .13, .035), vec3(.17, .24, .06), vK); if (boule > .5) c = vec3(.03, .045, .012);
  float g = smoothstep(0., .25, vif * 1.3 - .3 * (1. - vK)); c = mix(vec3(gris(c)) * .95, c, g);
  float bord = pow(1. - max(0., dot(n, normalize(oeil - vP))), 3.);
  gl_FragColor = vec4(film(c * (max(0., dot(n, LAMPE) * .75 + .25) * 1.3 + .14) * mix(1., .4, smoothstep(.90, 1., vK)) + c * bord * .5), 1.);
}`,
] as const;

export const feuille = [
  `attribute vec2 place; uniform vec3 pied; uniform mat3 sens; uniform float taille; uniform vec2 arque; varying vec3 vN; varying vec3 vP; varying vec2 vU;
${commun}${courbe}
vec3 limbe(vec2 q) {
  float u = q.x, v = q.y, k = clamp((v - .12) / .88, 0., 1.), large = .40 * pow(sin(3.14159 * pow(k, .74)), .82) + .012;
  large *= 1. + .05 * (fract(v * 17.) - .5) * step(.8, abs(u)) * step(.14, v);
  vec2 r = arc(v, arque.x, arque.y); float x = u * large;
  return vec3(x, r.x, r.y + abs(x) * .42 - .05 * sin(v * 20. - abs(u) * 5.) * abs(u) * large * 2.);
}
void main() {
  vec3 p = limbe(place); float s = place.y > .95 ? -.02 : .02;
  vec3 n = cross(limbe(place + vec2(.05, 0.)) - limbe(place - vec2(.05, 0.)), (limbe(place + vec2(0., s)) - p) * sign(s));
  vN = sens * n; vP = pied + sens * p * taille; vU = place; gl_Position = ecran(vP);
}`,
  `precision highp float; varying vec3 vN; varying vec3 vP; varying vec2 vU; uniform vec3 oeil; uniform float vif;
${lumiere}
void main() {
  vec3 v = normalize(oeil - vP), n = normalize(vN); float dessous = step(dot(n, v), 0.); n *= 1. - 2. * dessous;
  float w = abs(vU.x), f = vU.y * 9. - w * 2.6, trait = abs(fract(f) - .5), menu = abs(fract(f * 4. + vU.x * 6.) - .5);
  float nerf = max(exp(-w * 34.), .7 * smoothstep(.09, 0., trait) * (1. - .5 * w)) * step(.12, vU.y);
  vec3 c = mix(vec3(.022, .055, .016), vec3(.034, .070, .019), .5 + .5 * sin(vU.y * 6. + vU.x * 3.)); c = mix(c, vec3(.085, .13, .045), nerf * .55); c *= .92 + .16 * smoothstep(0., .4, menu) + .25 * dessous;
  c *= mix(1., .82, smoothstep(.28, .5, trait) * 0. + smoothstep(.35, .0, trait) * .4);
  float g = smoothstep(.02, .32, vif); c = mix(vec3(gris(c)) * 1.9, c, g);
  float jour = max(0., dot(n, LAMPE) * .8 + .2), k = pow(max(0., dot(n, normalize(LAMPE + v))), 22.);
  gl_FragColor = vec4(film(c * (jour * 1.45 + .16 + .1 * n.y) + c * c * 6. * max(0., dot(-n, LAMPE)) + vec3(.075) * k * mix(.6, 1., g)), 1.);
}`,
] as const;
