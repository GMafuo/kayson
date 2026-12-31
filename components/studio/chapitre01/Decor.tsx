"use client";

import { useEffect, useRef } from "react";
import { corpsFragment, corpsVertex, decorFragment, ecranVertex } from "./decor.glsl";
import { partage } from "./partage";

// Le lieu de la chute : un mur de béton, le soleil, puis l'eau. Tout est calculé dans la page, sans vidéo.
// `data-monde` sur la scène donne l'instant du défilement, dans les unités de la timeline de Chute.tsx.
const TEXTURES = ["beton", "beton-relief", "beton-matiere", "grain-relief", "eau-relief"];
const SAMPLERS = ["albedo", "relief", "matter", "grain", "water"];
const SHADOW = 1024;

type Vec = [number, number, number];
const unit = (v: Vec): Vec => v.map((value) => value / Math.hypot(...v)) as Vec;
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const smooth = (from: number, to: number, value: number) => {
  const x = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return x * x * (3 - 2 * x);
};

function link(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  const found = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string) => {
    if (!found.has(name)) found.set(name, gl.getUniformLocation(program, name));
    return found.get(name) ?? null;
  };
  return { program, at };
}

function start(canvas: HTMLCanvasElement, stage: HTMLElement, images: HTMLImageElement[]) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const screen = link(gl, ecranVertex, decorFragment);
  if (!screen) return null;

  images.forEach((image, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  });

  const target = (unitIndex: number) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unitIndex);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
    return { texture, buffer: gl.createFramebuffer() };
  };
  const shadow = target(5);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SHADOW, SHADOW, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadow.buffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadow.texture, 0);
  const mirror = target(6);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, mirror.buffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mirror.texture, 0);

  gl.useProgram(screen.program);
  [...SAMPLERS, "shadow", "mirror"].forEach((name, i) => gl.uniform1i(screen.at(name), i));
  const empty = gl.createVertexArray();

  // Le corps arrive avec Silhouette.tsx ; en attendant, le décor vit sans lui.
  let man: (NonNullable<ReturnType<typeof link>> & { shape: WebGLVertexArrayObject; count: number }) | null = null;
  let tried = false;
  function dress() {
    const { data } = partage;
    if (tried || !data) return;
    tried = true;
    const length = new DataView(data).getUint32(0, true);
    const { points, triangles, images: fall, entree, boucle, os, min, max } = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, length)));
    const made = link(gl!, corpsVertex(os.length), corpsFragment);
    if (!made) return;
    const shape = gl!.createVertexArray();
    gl!.bindVertexArray(shape);
    const positions = 4 + length;
    const faces = positions + points * 6;
    const joints = faces + triangles * 6 + (fall + entree + boucle) * (os.length * 8 + 6) + points * 4;
    const load = (kind: number, from: number, bytes: number) => {
      gl!.bindBuffer(kind, gl!.createBuffer());
      gl!.bufferData(kind, new Uint8Array(data, from, bytes), gl!.STATIC_DRAW);
    };
    const slot = (name: string, from: number, bytes: number, size: number, type: number, normalized: boolean) => {
      load(gl!.ARRAY_BUFFER, from, bytes);
      const place = gl!.getAttribLocation(made.program, name);
      gl!.enableVertexAttribArray(place);
      gl!.vertexAttribPointer(place, size, type, normalized, 0, 0);
    };
    slot("position", positions, points * 6, 3, gl!.UNSIGNED_SHORT, true);
    slot("joints", joints, points * 4, 4, gl!.UNSIGNED_BYTE, false);
    slot("weights", joints + points * 4, points * 4, 4, gl!.UNSIGNED_BYTE, true);
    load(gl!.ELEMENT_ARRAY_BUFFER, faces, triangles * 6);
    gl!.useProgram(made.program);
    gl!.uniform3fv(made.at("low"), min);
    gl!.uniform3fv(made.at("size"), max.map((value: number, i: number) => value - min[i]));
    gl!.uniform3fv(made.at("center"), os[0].pivot);
    man = { ...made, shape, count: triangles * 3 };
  }

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const figure = stage.querySelector<HTMLCanvasElement>(".ch-body canvas");
  const read = () => Number(stage.dataset.monde ?? 0);
  let moment = read();
  let time = 0;
  let idle = 0;
  let quality = 1;

  function resize() {
    const ratio = Math.min(1.5, window.devicePixelRatio || 1) * quality;
    // Grand écran : la définition est plafonnée, le béton et la brume le supportent très bien.
    const cap = Math.min(1, Math.sqrt(1_500_000 / Math.max(1, canvas.clientWidth * canvas.clientHeight * ratio * ratio)));
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio * cap));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio * cap));
    gl!.activeTexture(gl!.TEXTURE6);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, Math.ceil(canvas.width / 2), Math.ceil(canvas.height / 2), 0, gl!.RGBA, gl!.UNSIGNED_BYTE, null);
  }

  function draw() {
    if (!figure || !canvas.clientWidth) return;
    dress();
    const scale = canvas.width / canvas.clientWidth;
    const frame = stage.getBoundingClientRect();
    const spot = figure.getBoundingClientRect();
    // Même objectif que la silhouette : 7 m de recul, 2,86 m de cadre. Quand elle rapetisse, elle s'éloigne vraiment.
    const focal = 2.4445 * figure.clientWidth;
    const middle = [frame.width / 2, frame.height * 0.58];
    const away = (7 * figure.clientWidth) / Math.max(1, spot.width);
    const body: Vec = [
      ((spot.left + spot.width / 2 - frame.left - middle[0]) * away) / focal,
      away - 7,
      (-(spot.top + spot.height / 2 - frame.top - middle[1]) * away) / focal,
    ];
    // Le mur s'arrête : on débouche dans la lumière, au-dessus de l'eau. Le soleil passe derrière lui.
    const open = smooth(5.4, 6.9, moment);
    const edge = (moment - 6.1) * 3.6;
    const high = 0.45 + 40 * (1 - smooth(4.8, 7, moment)) ** 3;
    const sun = unit([-0.38 + 0.28 * open, -0.62 + 1.54 * open, 0.69 - 0.4 * open + 0.5 * Math.sin(Math.PI * open)]);
    const right = unit(cross([0, 0, 1], sun));
    const up = cross(sun, right);
    const present = man && partage.matrices ? 1 - smooth(7.9, 8.15, moment) : 0;

    if (man && partage.matrices && present) {
      gl!.useProgram(man.program);
      gl!.bindVertexArray(man.shape);
      gl!.uniform4fv(man.at("bones"), partage.matrices);
      for (const [name, value] of [["body", body], ["sun", sun], ["right", right], ["up", up]] as const) gl!.uniform3fv(man.at(name), value);
      gl!.uniform1f(man.at("focal"), focal);
      gl!.uniform1f(man.at("high"), high);
      gl!.uniform2f(man.at("middle"), middle[0], frame.height - middle[1]);
      gl!.uniform2f(man.at("res"), frame.width, frame.height);
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, shadow.buffer);
      gl!.viewport(0, 0, SHADOW, SHADOW);
      gl!.enable(gl!.DEPTH_TEST);
      gl!.clear(gl!.DEPTH_BUFFER_BIT);
      gl!.uniform1f(man.at("mode"), 0);
      gl!.drawElements(gl!.TRIANGLES, man.count, gl!.UNSIGNED_SHORT, 0);
      gl!.disable(gl!.DEPTH_TEST);
    }
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, mirror.buffer);
    gl!.viewport(0, 0, Math.ceil(canvas.width / 2), Math.ceil(canvas.height / 2));
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    if (man && present && high < 12) {
      gl!.uniform1f(man.at("mode"), 1);
      gl!.drawElements(gl!.TRIANGLES, man.count, gl!.UNSIGNED_SHORT, 0);
    }

    gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.useProgram(screen!.program);
    gl!.bindVertexArray(empty);
    const { at } = screen!;
    gl!.uniform2f(at("res"), canvas.width, canvas.height);
    gl!.uniform2f(at("middle"), middle[0] * scale, canvas.height - middle[1] * scale);
    for (const [name, value] of [["focal", focal * scale], ["fall", idle - moment * 3.6], ["edge", edge], ["high", high], ["open", open], ["time", time], ["present", present]] as const) gl!.uniform1f(at(name), value);
    for (const [name, value] of [["body", body], ["sun", sun], ["right", right], ["up", up]] as const) gl!.uniform3fv(at(name), value);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    canvas.dataset.ready = "true";
  }

  let last = 0;
  let frame = 0;
  let slow = 0;
  let count = 0;
  let before = 0;
  let sharp = 1;
  let fixed = false;
  function loop(now: number) {
    const gap = now - last;
    const delta = Math.min(0.05, Math.max(0, gap / 1000));
    last = now;
    if (!still) {
      time += delta;
      // Il continue de tomber quand le doigt s'arrête, jusqu'à la sortie du mur.
      idle -= delta * 1.9 * (1 - smooth(4.6, 5.5, moment));
    }
    moment += (read() - moment) * (1 - Math.exp(-delta * 14));
    // Téléphone qui peine : on baisse la définition du décor plutôt que la fluidité.
    if (gap < 250) {
      slow += gap;
      if (++count === 40) {
        const pace = slow / count;
        if (before && pace > before * 0.92) {
          // Baisser n'a rien changé : l'écran est bridé (économie d'énergie). On rend la netteté et on n'y touche plus.
          quality = sharp;
          fixed = true;
          resize();
        } else if (!fixed && pace > 23 && quality > 0.5) {
          sharp = quality;
          quality = Math.max(0.5, quality * 0.7);
          resize();
          before = pace;
        } else before = 0;
        slow = count = 0;
      }
    }
    draw();
    frame = requestAnimationFrame(loop);
  }

  const sizes = new ResizeObserver(() => {
    resize();
    draw();
  });
  sizes.observe(canvas);
  const seen = new IntersectionObserver((entries) => {
    cancelAnimationFrame(frame);
    if (!entries[entries.length - 1].isIntersecting) return;
    last = performance.now();
    slow = count = before = 0;
    frame = requestAnimationFrame(loop);
  });
  seen.observe(stage);
  // Le téléphone a repris la mémoire graphique : le fond uni de la page revient.
  const lost = () => {
    cancelAnimationFrame(frame);
    seen.disconnect();
    sizes.disconnect();
    delete canvas.dataset.ready;
  };
  canvas.addEventListener("webglcontextlost", lost);
  return () => {
    canvas.removeEventListener("webglcontextlost", lost);
    lost();
  };
}

export function Decor() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const stage = canvas?.closest<HTMLElement>(".ch-stage");
    if (!canvas || !stage) return;
    let gone = false;
    let stop: (() => void) | null = null;
    Promise.all(
      TEXTURES.map(async (name) => {
        const image = new Image();
        image.src = `/mosaique/chute/decor/${name}.webp`;
        await image.decode();
        return image;
      }),
    )
      .then((images) => {
        if (!gone) stop = start(canvas, stage, images);
      })
      // Sans WebGL 2 ou sans réseau, le fond uni reste en place.
      .catch(() => {});
    return () => {
      gone = true;
      stop?.();
    };
  }, []);

  return <canvas className="ch-decor" ref={ref} aria-hidden="true" />;
}
