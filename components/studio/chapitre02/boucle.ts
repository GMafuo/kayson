import { useEffect, type RefObject } from "react";

export type Image = { t: number; time: number; ratio: number; wide: boolean };
type Peintre = (image: Image) => void;

/**
 * Fait vivre une scène : `data-temps` du parent donne l'instant voulu, la scène le rejoint en douceur.
 * Rien ne tourne hors de l'écran ; si la personne préfère moins de mouvement, seul le défilement anime.
 */
export function useScene(canvas: RefObject<HTMLCanvasElement | null>, prepare: (canvas: HTMLCanvasElement, signal: AbortSignal) => Promise<Peintre | null>) {
  useEffect(() => {
    const element = canvas.current;
    const stage = element?.closest<HTMLElement>("[data-temps]");
    if (!element || !stage) return;
    const request = new AbortController();
    let stop = () => {};
    prepare(element, request.signal)
      .then((paint) => {
        if (!paint || request.signal.aborted) return;
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const target = () => Number(stage.dataset.temps ?? 0);
        let now = target();
        let time = 0;
        let last = 0;
        let frame = 0;
        const draw = () => element.width && element.height && paint({ t: now, time: still ? 0 : time, ratio: element.width / element.clientWidth, wide: element.width > element.height });
        const loop = (at: number) => {
          const delta = Math.min(0.05, Math.max(0, (at - last) / 1000));
          last = at;
          time += delta;
          now += (target() - now) * (1 - Math.exp(-delta * 14));
          draw();
          frame = requestAnimationFrame(loop);
        };
        const sizes = new ResizeObserver(() => {
          const ratio = Math.min(2, window.devicePixelRatio || 1);
          element.width = Math.round(element.clientWidth * ratio);
          element.height = Math.round(element.clientHeight * ratio);
          draw();
          element.dataset.ready = "true";
        });
        sizes.observe(element);
        const seen = new IntersectionObserver((entries) => {
          cancelAnimationFrame(frame);
          if (still || !entries[entries.length - 1].isIntersecting) return;
          last = performance.now();
          frame = requestAnimationFrame(loop);
        });
        seen.observe(stage);
        const moves = new MutationObserver(() => {
          if (!still) return;
          now = target();
          draw();
        });
        moves.observe(stage, { attributes: true, attributeFilter: ["data-temps"] });
        stop = () => {
          cancelAnimationFrame(frame);
          sizes.disconnect();
          seen.disconnect();
          moves.disconnect();
        };
      })
      // Sans WebGL ou sans réseau, le texte raconte seul l'histoire.
      .catch(() => {});
    return () => {
      request.abort();
      stop();
    };
  }, [canvas, prepare]);
}
