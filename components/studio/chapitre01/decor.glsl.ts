/** Même squelette que la silhouette. `mode` 0 : vu du soleil (carte d'ombre) ; 1 : retourné sous l'eau (reflet). */
export const corpsVertex = (bones: number) => `#version 300 es
in vec3 position; in vec4 joints; in vec4 weights;
uniform vec4 bones[${bones * 3}]; uniform vec3 low, size, center, body, sun, right, up;
uniform float mode, focal, high; uniform vec2 middle, res;
void main() {
  vec4 r0 = vec4(0.), r1 = vec4(0.), r2 = vec4(0.);
  for (int i = 0; i < 4; i++) {
    int b = int(joints[i] + .5) * 3;
    r0 += bones[b] * weights[i]; r1 += bones[b + 1] * weights[i]; r2 += bones[b + 2] * weights[i];
  }
  vec4 q = vec4(low + position * size, 1.);
  vec3 p = vec3(dot(r0, q), dot(r1, q), dot(r2, q)) - center;
  if (mode < .5) {
    gl_Position = vec4(dot(p, right) / 1.35, dot(p, up) / 1.35, -dot(p, sun) / 1.35, 1.);
  } else {
    p += body;
    p.z = -2. * high - p.z;
    float d = p.y + 7.;
    vec2 at = (middle * d + focal * p.xz) / res * 2. - d;
    gl_Position = vec4(at, (d - 1.) / 200. * d, d);
  }
}`;

export const corpsFragment = `#version 300 es
precision mediump float; out vec4 color; void main() { color = vec4(1.); }`;

export const ecranVertex = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.), 0., 1.); }`;

export const decorFragment = `#version 300 es
precision highp float; precision highp sampler2DShadow;
uniform vec2 res, middle; uniform float focal, fall, edge, high, open, time, present;
uniform vec3 body, sun, right, up;
uniform sampler2D albedo, relief, matter, grain, water, mirror; uniform sampler2DShadow shadow;
out vec4 color;

const vec3 EYE = vec3(0., -7., 0.);
const float WALL = 1.3;
const vec3 PAPER = vec3(.584, .546, .503); // #c9c3bc, le fond de la page
const vec3 SUN = vec3(1., .94, .86);

float noise(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }

// Ombre portée du corps, lue dans la carte d'ombre.
float shade(vec3 p, vec2 shift) {
  vec3 r = p - body;
  vec3 at = vec3(dot(r, right), dot(r, up), -dot(r, sun)) / 1.35;
  at.xy += shift;
  if (max(abs(at.x), abs(at.y)) > .99) return 1.;
  return mix(1., texture(shadow, vec3(at.xy * .5 + .5, min(.999, at.z * .5 + .5) - .004)), present);
}

// Le soleil entre par de hautes ouvertures qui défilent pendant la chute.
float gate(vec3 p, float soft) {
  float k = (p.y + 2.6) / min(sun.y, -.12);
  vec2 q = vec2(p.x, p.z) - sun.xz * k;
  float v = mod(q.y + fall, 7.) - 3.5;
  float h = q.x + 1.35;
  float rows = smoothstep(soft, -soft, abs(v) - 2.45);
  float bar = smoothstep(-soft, soft, abs(mod(h + 1.15, 2.3) - 1.15) - .09);
  return mix(rows * mix(1., bar, .8), 1., open);
}

vec3 sky(vec3 d) {
  float a = max(0., dot(d, sun));
  vec3 c = PAPER * mix(1.12, .5, smoothstep(0., .75, abs(d.z)));
  return c + SUN * open * (.05 * pow(a, 5.) + .16 * pow(a, 40.) + .5 * pow(a, 900.));
}

float ggx(vec3 n, vec3 v, vec3 l, float rough, float f0) {
  vec3 h = normalize(l + v);
  float a = rough * rough, nl = max(0., dot(n, l)), nv = max(.02, dot(n, v)), nh = max(0., dot(n, h));
  float d = nh * nh * (a * a - 1.) + 1.;
  float k = (rough + 1.) * (rough + 1.) / 8.;
  float g = 1. / ((nl * (1. - k) + k) * (nv * (1. - k) + k));
  return a * a / (3.1416 * d * d) * g * .25 * (f0 + (1. - f0) * pow(1. - max(0., dot(v, h)), 5.)) * nl;
}

// Béton : couleur, relief et rugosité viennent de photos d'un vrai mur.
vec3 concrete(vec3 p, vec3 rd, vec2 dx, vec2 dy, float jitter) {
  vec2 at = vec2(p.x, p.z + fall) / 4.2;
  float row = floor(at.y - .012);
  at.x += hash(row) * 7.;
  vec3 base = textureGrad(albedo, at, dx, dy).rgb;
  base = pow(base, vec3(2.2)) / vec3(.41, .39, .37);
  // Les bandes claires du coffrage sont adoucies, et un grain fin garde le mur net de près.
  base = mix(vec3(dot(base, vec3(.333))), base, .7);
  base = mix(vec3(1.), base, .8) * (.86 + .28 * textureGrad(matter, at.yx * 3.7, dy.yx * 3.7, dx.yx * 3.7).g);
  base *= .94 + .12 * hash(row * 2. + floor((at.y - row) * 1.84) + 9.);
  vec3 m = textureGrad(matter, at, dx, dy).rgb;
  vec2 bump = (textureGrad(relief, at, dx, dy).xy * 2. - 1.) * 2.2 + (textureGrad(grain, at * 3.1, dx * 3.1, dy * 3.1).xy * 2. - 1.) * .8;
  vec3 n = normalize(vec3(bump.x, -1., bump.y));
  float lit = 0.;
  float turn = jitter * 6.2832;
  for (int i = 0; i < 8; i++) {
    float r = sqrt((float(i) + .5) / 8.) * .034, a = float(i) * 2.39996 + turn;
    lit += shade(p, vec2(cos(a), sin(a)) * r);
  }
  // Le corps masque aussi un peu la lumière du ciel : ombre douce, sans bord.
  vec2 near = (p.xz - body.xz) / vec2(.95, .8);
  float hush = 1. - .13 * present * exp(-dot(near, near) * 1.1);
  lit = lit / 8. * gate(p, .16);
  float nl = max(0., dot(n, sun));
  vec3 c = base * PAPER * (.63 * m.r * hush * (1. + .35 * dot(n, vec3(-.2, 0., .6))) + SUN * .95 * nl * lit);
  return c + SUN * ggx(n, -rd, sun, clamp(m.g, .35, 1.), .04) * lit * .9;
}

// Ce que voit un rayon, sans l'eau : le mur, sa tranche, ou le ciel.
vec3 world(vec3 ro, vec3 rd, float jitter, out float t) {
  t = 60.;
  float hit = (WALL - ro.y) / rd.y;
  vec3 p = ro + rd * hit;
  if (rd.y > 0. && p.z > edge) {
    t = hit;
    // Taille d'un pixel sur le mur : la texture reste nette, sans scintiller.
    float s = hit / focal / 4.2;
    return concrete(p, rd, vec2(s, 0.), vec2(0., s), jitter);
  }
  if (rd.z > 0. && edge > ro.z) {
    float under = (edge - ro.z) / rd.z;
    float y = ro.y + rd.y * under;
    if (y > WALL && y < WALL + .7) { t = under; return PAPER * mix(.5, .72, (y - WALL) / .7); }
  }
  return sky(rd);
}

void main() {
  vec2 px = gl_FragCoord.xy;
  float jitter = noise(px + 5.588 * mod(floor(time * 30.), 32.));
  vec3 rd = normalize(vec3((px.x - middle.x) / focal, 1., (px.y - middle.y) / focal));
  float t;
  vec3 c = world(EYE, rd, jitter, t);
  bool sea = false;
  if (rd.z < -.0004) {
    float w = high / -rd.z;
    if (w < t || t > 59.) {
      sea = true;
      vec3 p = EYE + rd * w;
      vec2 a = p.xy;
      vec2 wave = texture(water, a * .24 + vec2(.012, .02) * time).xy + texture(water, a.yx * .55 - vec2(.021, .013) * time).xy + texture(water, a * .08 + vec2(-.006, .004) * time).xy - 1.5;
      float calm = 1. / (1. + w * .045);
      vec3 n = normalize(vec3(wave * .42 * calm, 1.));
      vec3 r = reflect(rd, n);
      r.z = abs(r.z);
      float far;
      vec3 image = world(p, r, jitter, far);
      // Reflet plan : le corps, dessiné à l'envers sous la surface, puis froissé par les vagues.
      vec2 bend = wave * calm * vec2(.05, .11) * focal / max(3., w) * 1.4;
      float him = (texture(mirror, (px + bend) / res).r * 2. + texture(mirror, (px + bend * 1.5) / res).r) / 3.;
      image = mix(image, PAPER * .05, him * .86 * present);
      float fresnel = .02 + .98 * pow(1. - max(0., dot(n, -rd)), 5.);
      vec3 deep = PAPER * vec3(.2, .22, .23);
      c = mix(deep, image, mix(.56, 1., fresnel));
      c += SUN * min(1.2, ggx(n, -rd, sun, .16, .02) * .5) * open;
      c = mix(c, sky(normalize(vec3(rd.xy, .02))), smoothstep(14., 120., w) * .9);
      t = min(w, 60.);
    }
  }
  // Lumière volumétrique : l'air éclairé par le soleil, coupé par le cadre des ouvertures et par le corps.
  const int STEPS = 16;
  float from = 3.2, to = min(t, 7. + body.y + 5.), sum = 0.;
  for (int i = 0; i < STEPS; i++) {
    vec3 p = EYE + rd * mix(from, to, (float(i) + jitter) / float(STEPS));
    sum += gate(p, .3) * shade(p, vec2(0.));
  }
  sum /= float(STEPS);
  float haze = mix(.25, .15, open);
  float toward = pow(max(0., dot(rd, sun)), 3.);
  c = mix(c, PAPER * .8 + SUN * sum * mix(.4, .2 + .5 * toward, open), haze);
  // Le bas rejoint la couleur de la page, pour passer à la suite sans coupure.
  c = mix(c, PAPER, smoothstep(.13, .0, px.y / res.y) * smoothstep(.75, 1., open));
  c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
  c += (noise(px * 1.7 + 11.) + jitter - 1.) * .014;
  color = vec4(c, 1.);
}`;
