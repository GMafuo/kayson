/** Le mur de briques de verre de la cover. Unité : une brique. x à droite, y en bas, z vers nous. La photo occupe les briques 0 à 6. */
export const plein = `attribute vec2 place; void main() { gl_Position = vec4(place, 0., 1.); }`;

/** Dessine une seule fois les quatre reliefs du verre : fêlures, bulles, carré lisse, vagues. */
export const reliefs = `precision highp float;
vec2 h2(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
float bruit(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i).x, h2(i + vec2(1., 0.)).x, f.x), mix(h2(i + vec2(0., 1.)).x, h2(i + vec2(1.)).x, f.x), f.y); }
vec2 cellules(vec2 p) {
  vec2 i = floor(p), f = fract(p); float a = 9., b = 9.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); float d = length(g + h2(i + g) * .8 + .1 - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
  return vec2(a, b - a);
}
float relief(vec2 p, float sorte) {
  if (sorte < .5) { vec2 q = p + .10 * vec2(bruit(p * 4.), bruit(p * 4. + 7.)); float e = cellules(q * 2.1 + 3.).y; return .20 * exp(-e * e * 90.) + .05 * bruit(p * 5.); }
  if (sorte < 1.5) { float f = cellules(p * 12.).x; return .055 * max(0., 1. - f * f * 2.2); }
  if (sorte < 2.5) { vec2 a = abs(p - .5); float d = max(a.x, a.y) - .27; return .07 * smoothstep(.03, -.03, d) + .03 * bruit(p * 3.); }
  float o = p.x * 3. + p.y * 2. + 2.2 * bruit(p * 2.4 + 5.); return .055 * sin(o * 3.6) + .04 * bruit(p * 6.);
}
void main() {
  vec2 c = gl_FragCoord.xy / 512., p = fract(c); float s = floor(c.x) + 2. * floor(c.y), e = .004;
  float a = relief(p, s); vec2 n = vec2(relief(p + vec2(e, 0.), s) - a, relief(p + vec2(0., e), s) - a) / e;
  gl_FragColor = vec4(clamp(n * .16 + .5, 0., 1.), clamp(a * 4., 0., 1.), 1.);
}`;

export const mur = `precision highp float;
uniform vec2 taille; uniform vec2 centre; uniform float demi; uniform vec2 tourne; uniform float temps;
uniform float gele; uniform float allume; uniform float titre; uniform vec2 debut;
uniform sampler2D motif; uniform sampler2D briques; uniform sampler2D photo; uniform sampler2D lettres;
float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float boite(vec2 p, float b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float tache(vec2 p, vec2 c, float r) { vec2 d = p - c; return exp(-dot(d, d) / (r * r)); }
vec3 film(vec3 c) { c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
void main() {
  vec2 s = gl_FragCoord.xy / taille * 2. - 1.; s.y = -s.y; vec2 ecran = s; s *= vec2(taille.x / taille.y, 1.) * demi;
  // Un rayon par point de l'écran : il touche la face avant, puis traverse la brique.
  float recul = demi * 3.4, cy = cos(tourne.x), sy = sin(tourne.x), cx = cos(tourne.y), sx = sin(tourne.y);
  vec3 o = vec3(0., 0., recul), d = vec3(s, -recul);
  o.yz = vec2(cx * o.y - sx * o.z, sx * o.y + cx * o.z); d.yz = vec2(cx * d.y - sx * d.z, sx * d.y + cx * d.z);
  o.xz = vec2(cy * o.x + sy * o.z, -sy * o.x + cy * o.z); d.xz = vec2(cy * d.x + sy * d.z, -sy * d.x + cy * d.z);
  float loin = -o.z / d.z; vec2 p = centre + o.xy + d.xy * loin, fuite = d.xy / -d.z;
  float fin = 2. * demi / taille.y * loin * 1.2;

  vec2 cell = floor(p), q = fract(p) - .5; float r1 = h(cell), r2 = h(cell + 17.), r3 = h(cell + 41.);
  float a = (r1 - .5) * .035; q = mat2(cos(a), sin(a), -sin(a), cos(a)) * q + (vec2(r2, r3) - .5) * .018;
  vec4 brique = texture2D(briques, (cell + 32.5) / 64.);

  // Le verre : un bord arrondi, un cadre moulé, puis le motif.
  float b = boite(q, .488, .055), c = boite(q, .405, .07);
  vec2 g = q * q; g = g * g * g * sign(q); g /= length(g) + 1e-6;
  vec2 u = q / .84 + .5; if (r2 > .5) u.x = 1. - u.x; if (r3 > .5) u = u.yx;
  float sorte = floor(brique.a * 4. + .1); vec2 place = vec2(mod(sorte, 2.), floor(sorte / 2.));
  vec3 m = texture2D(motif, (clamp(u, .01, .99) + place) * .5).rgb; vec2 rel = (m.xy - .5) * 2.; if (r3 > .5) rel = rel.yx; if (r2 > .5) rel.x = -rel.x;
  float dedans = smoothstep(.012, -.012, c), bord = smoothstep(-.075, .0, b), gorge = exp(-c * c * 3200.);
  vec2 n = rel * dedans * .9 + g * (bord * 1.1 - gorge * .75);

  vec2 fond = q + fuite * .30 - n * .13; float cote = smoothstep(.36, .50, max(abs(fond.x), abs(fond.y)));
  vec2 oeil = p + fuite * 2.2 - n * 1.5;

  // Avant : une faible lumière blanche derrière des briques transparentes.
  vec2 va = debut + vec2(2.5 + 1.5 * sin(temps * .35), .4 + .5 * sin(temps * .5));
  float neon = oeil.x - va.x - (oeil.y - va.y) * .22, autre = neon + 3.1;
  float blanche = .022 + .13 * tache(oeil, va, 2.6) + (.62 * exp(-neon * neon * 5.) + .28 * exp(-autre * autre * 7.)) * (.25 + .75 * tache(p, va, 4.2));
  // Après : les projecteurs s'allument de gauche à droite.
  float rang = clamp((cell.x + 5.) / 11., 0., 1.) * .42 + r1 * .16, on = smoothstep(rang, rang + .16, allume);
  float coup = on * (1. + 1.1 * exp(-pow((allume - rang - .16) * 14., 2.)));
  float chaud = tache(fond - vec2(r1 - .7, r2 - .3) * .9 - n * .5, vec2(0.), .34);
  float forte = (.10 + .30 * r3 * r3 + .55 * chaud * (.35 + r2) + .22 * tache(oeil, vec2(.6, 2.6), 2.3) + .16 * tache(oeil, vec2(-3.6, 3.4), 2.6)) * mix(1., .6, smoothstep(2., 7., p.x));

  // La gélatine glisse derrière la brique, vue à travers le relief.
  float quand = r2 * .72, pose = smoothstep(quand, quand + .26, gele), ligne = fond.y + .5 - pose * 1.06 + .04 * (r1 - .5) * fond.x;
  float colle = max(on, pose * smoothstep(.02, -.02, ligne) * mix(smoothstep(.485, .47, abs(fond.x)), 1., smoothstep(.8, 1., pose))), tranche = pose * (1. - pose) * 4. * exp(-ligne * ligne * 900.);
  vec3 clair = vec3(.70, .80, .77), filtre = mix(clair, brique.rgb, colle);
  float jour = blanche * (1. + .9 * colle) * (1. - on) + .05 * colle * (1. - on) + forte * coup;
  vec3 teinte = mix(vec3(1.), vec3(1.35, .80, .55), on);
  vec3 col = filtre * jour * teinte * (.55 + .75 * m.z * dedans + .75 * cote + .6 * gorge);
  col += tranche * vec3(.22) * (.2 + jour);

  // Reflets : les arêtes et les bulles accrochent la lumière.
  vec2 lampe = normalize(mix(va, vec2(-1.5, 2.6), on) - p + 1e-3);
  float eclat = pow(max(0., dot(n, lampe)), 3.) * .55 + pow(max(0., dot(n, -lampe)), 5.) * .25;
  col += mix(vec3(.8, .92, .9), mix(vec3(1., .62, .34), filtre, .45), max(on, colle * .6)) * eclat * (jour * .85 + .02);
  float point = exp(-dot(abs(q) - .455, abs(q) - .455) * 1500.) * step(.45, h(cell + sign(q) * 3.));
  col += point * mix(vec3(.25, .3, .3) * blanche * 3., vec3(1.5, .8, .4) * coup, on);

  // Le titre, une lettre par brique, posé derrière le verre.
  vec2 l = cell - debut; if (titre > 0. && l.y == 0. && l.x >= 0. && l.x < 5.) {
    vec2 t = q + fuite * .12 - n * .012; float dans = step(max(abs(t.x), abs(t.y)), .48);
    col += dans * titre * texture2D(lettres, vec2((l.x + t.x + .5) / 5., t.y + .5)).a * vec3(1.05, 1., .92) * (.55 + .45 * m.z + .35 * smoothstep(-.4, .4, q.x));
  }
  vec3 joint = vec3(.012, .013, .013) + vec3(.03, .035, .034) * blanche * 3. + vec3(.95, .34, .10) * coup * .30 * (.4 + forte);
  col = mix(col, joint, smoothstep(-fin, fin, b));
  col = film(col * 1.05);

  // Chaque brique allumée devient celle de la vraie photo.
  vec2 v = p / 6.; if (v.x > 0. && v.x < 1. && v.y > 0. && v.y < 1.) {
    float vraie = smoothstep(rang + .20, rang + .42, allume); col = mix(col, texture2D(photo, v).rgb, vraie);
  }
  col *= 1. - .35 * (1. - allume) * dot(ecran, ecran) * .6;
  gl_FragColor = vec4(col, 1.);
}`;
