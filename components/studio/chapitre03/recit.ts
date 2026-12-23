import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Une frise liée au défilement : elle donne l'heure à la scène 3D et fait passer les phrases. */
export function recit(root: HTMLElement, fin: number) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stage = root.querySelector<HTMLElement>("[data-temps]");
  const clock = { at: 0 };
  const line = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: still ? true : 0.4 } });
  line.to(clock, { at: fin, duration: fin, onUpdate: () => stage?.setAttribute("data-temps", clock.at.toFixed(4)) }, 0);
  if (root.querySelector(".pp-hint")) line.to(".pp-hint", { autoAlpha: 0, duration: 0.2 }, 0);
  const say = (name: string, from: number, to: number) => {
    line.fromTo(name, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.2, ease: "power2.out" }, from);
    if (to < fin) line.to(name, { autoAlpha: 0, y: -26, duration: 0.18, ease: "power1.in" }, to);
  };
  return { line, say, still };
}
