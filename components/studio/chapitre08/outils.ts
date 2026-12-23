/** Outils WebGL de « Rouge ». La main vient de 3d/rouge/rouge.py. */
type Entete = { points: number; triangles: number; formes: number; relief: number; min: number[]; max: number[] };

function normalesDe(faces: Uint16Array, same: Uint16Array, formes: Uint16Array, points: number, size: number[]) {
  const result = new Int8Array(formes.length);
  const sums = new Float32Array(points * 3);
  for (let start = 0; start < formes.length; start += points * 3) {
    const p = formes.subarray(start, start + points * 3);
    sums.fill(0);
    for (let f = 0; f < faces.length; f += 3) {
      const [a, b, c] = [faces[f] * 3, faces[f + 1] * 3, faces[f + 2] * 3];
      const [ux, uy, uz] = [(p[b] - p[a]) * size[0], (p[b + 1] - p[a + 1]) * size[1], (p[b + 2] - p[a + 2]) * size[2]];
      const [vx, vy, vz] = [(p[c] - p[a]) * size[0], (p[c + 1] - p[a + 1]) * size[1], (p[c + 2] - p[a + 2]) * size[2]];
      const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
      // Les points doublés aux coutures de la peau partagent la même normale.
      for (let v = 0; v < 3; v++) for (let k = 0; k < 3; k++) sums[same[faces[f + v]] * 3 + k] += n[k];
    }
    for (let i = 0; i < points; i++) {
      const from = same[i] * 3;
      const long = Math.hypot(sums[from], sums[from + 1], sums[from + 2]) || 1;
      for (let k = 0; k < 3; k++) result[start + i * 3 + k] = Math.round((sums[from + k] / long) * 127);
    }
  }
  return result;
}

export async function chargerMain(url: string, signal: AbortSignal) {
  const reponse = await fetch(url, { signal });
  if (!reponse.ok) return null;
  const data = await reponse.arrayBuffer();
  const length = new DataView(data).getUint32(0, true);
  const o: Entete = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, length)));
  let at = 4 + length;
  const mots = (count: number) => {
    const part = new Uint16Array(data, at, count);
    at += count * 2;
    return part;
  };
  const faces = mots(o.triangles * 3);
  const same = mots(o.points);
  const places = mots(o.points * 2);
  const formes = mots(o.points * 3 * o.formes);
  const ombres = new Uint8Array(data, at, o.points * o.formes);
  const teintes = new Uint8Array(data, at + ombres.length, o.points * 3);
  const size = o.max.map((v, i) => v - o.min[i]);
  return { points: o.points, relief: o.relief, min: o.min, size, faces, places, formes, ombres, teintes, normales: normalesDe(faces, same, formes, o.points, size) };
}

export function programme(gl: WebGLRenderingContext, vertex: string, fragment: string) {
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
  const places = new Map<string, WebGLUniformLocation | null>();
  return {
    program,
    /** Place d'une variable du programme. */
    u(name: string) {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
      return places.get(name) ?? null;
    },
    a: (name: string) => gl.getAttribLocation(program, name),
  };
}
export type Programme = NonNullable<ReturnType<typeof programme>>;

export function tampon(gl: WebGLRenderingContext, target: number, values: AllowSharedBufferSource) {
  const made = gl.createBuffer();
  gl.bindBuffer(target, made);
  gl.bufferData(target, values, gl.STATIC_DRAW);
  return made;
}
/** Branche une partie d'un tampon sur une entrée du programme. */
export function brancher(gl: WebGLRenderingContext, slot: number, buffer: WebGLBuffer | null, parts: number, type: number, normal = false, stride = 0, offset = 0) {
  if (slot < 0) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(slot);
  gl.vertexAttribPointer(slot, parts, type, normal, stride, offset);
}
