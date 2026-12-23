/** Petites mathématiques 3D partagées par les scènes du chapitre 02. */
export type Vec = [number, number, number];
export type Quat = [number, number, number, number]; // w, x, y, z
export type Pose = { p: Vec; q: Quat; s: number };

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a: number, b: number, t: number) => {
  const q = clamp((t - a) / (b - a));
  return q * q * (3 - 2 * q);
};
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lerpVec = (a: Vec, b: Vec, k: number): Vec => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const mul = (a: Quat, b: Quat): Quat => [
  a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
  a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
  a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
  a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
];
/** Rotation autour d'un axe, en degrés. */
export const turn = (axis: Vec, degrees: number): Quat => {
  const half = (degrees * Math.PI) / 360;
  const long = Math.hypot(...axis) || 1;
  const s = Math.sin(half) / long;
  return [Math.cos(half), axis[0] * s, axis[1] * s, axis[2] * s];
};
export const chain = (...qs: Quat[]) => qs.reduce(mul);
export const slerp = (a: Quat, b: Quat, k: number): Quat => {
  let dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const sign = dot < 0 ? -1 : 1;
  dot *= sign;
  const angle = Math.acos(Math.min(1, dot));
  const [u, v] = angle < 1e-3 ? [1 - k, k] : [Math.sin((1 - k) * angle) / Math.sin(angle), Math.sin(k * angle) / Math.sin(angle)];
  return a.map((x, i) => x * u + b[i] * sign * v) as Quat;
};
export const spin = (q: Quat, v: Vec): Vec => {
  const [w, x, y, z] = q;
  const [tx, ty, tz] = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])];
  return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx];
};
export const pose = (p: Vec, q: Quat = [1, 0, 0, 0], s = 1): Pose => ({ p, q, s });
/** Place b dans le repère de a. */
export const inside = (a: Pose, b: Pose): Pose => {
  const [x, y, z] = spin(a.q, b.p);
  return { p: [a.p[0] + x * a.s, a.p[1] + y * a.s, a.p[2] + z * a.s], q: mul(a.q, b.q), s: a.s * b.s };
};
export const between = (a: Pose, b: Pose, k: number): Pose => ({ p: lerpVec(a.p, b.p, k), q: slerp(a.q, b.q, k), s: lerp(a.s, b.s, k) });
/** Quaternion d'un repère donné par ses trois axes. */
export const fromAxes = (x: Vec, y: Vec, z: Vec): Quat => {
  const trace = x[0] + y[1] + z[2];
  if (trace > 0) {
    const s = Math.sqrt(trace + 1) * 2;
    return [s / 4, (y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s];
  }
  if (x[0] > y[1] && x[0] > z[2]) {
    const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2;
    return [(y[2] - z[1]) / s, s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s];
  }
  if (y[1] > z[2]) {
    const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2;
    return [(z[0] - x[2]) / s, (y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s];
  }
  const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2;
  return [(x[1] - y[0]) / s, (z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4];
};
