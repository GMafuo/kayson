"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { IntroText } from "./IntroText";

/** Une pièce noire, une lampe : elle suit la souris, ou se balance toute seule. */
export function Lampe() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const light = { x: 0.2, y: 0.3 };
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;

    function draw(now: number) {
      const wide = window.innerWidth >= 800;
      const swing = now / 1000;
      const goal = pointer ?? {
        x: (wide ? 0.5 : 0.48) + Math.sin(swing * 0.55) * (wide ? 0.26 : 0.3),
        y: 0.4 + Math.cos(swing * 1.1) * 0.12,
      };
      light.x += (goal.x - light.x) * 0.07;
      light.y += (goal.y - light.y) * 0.07;
      element!.style.setProperty("--lx", `${(light.x * 100).toFixed(2)}%`);
      element!.style.setProperty("--ly", `${(light.y * 100).toFixed(2)}%`);
      frame = requestAnimationFrame(draw);
    }

    function onMove(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      const box = element!.getBoundingClientRect();
      pointer = { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height };
    }
    const onLeave = () => (pointer = null);

    const sight = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    sight.observe(element);
    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      sight.disconnect();
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const photo = (alt: string) => (
    <div className="k-lampe-photo">
      <Image src="/accueil/manteau-eclaire.jpg" alt={alt} fill preload quality={90} sizes="(min-width: 800px) 60vw, 150vw" />
    </div>
  );

  return (
    <section className="k-lampe" ref={ref} aria-label="Kayson">
      <div className="k-lampe-dark">
        {photo("Kayson en manteau de fourrure noir et cravate, la tête baissée, en noir et blanc")}
        <h1>Kayson</h1>
      </div>
      <div className="k-lampe-lit" aria-hidden="true">
        {photo("")}
        <span>Kayson</span>
      </div>
      <IntroText dark={false} />
    </section>
  );
}
