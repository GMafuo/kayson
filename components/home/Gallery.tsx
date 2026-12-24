"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { releases, yearOf } from "@/data/releases";

const COUNT = releases.length;
const STEP = 360 / COUNT;
const wrap = (index: number) => ((index % COUNT) + COUNT) % COUNT;

/** Les pochettes accrochées sur un mur circulaire, vu de l'intérieur. On le fait tourner. */
export function Gallery() {
  const ring = useRef<HTMLDivElement>(null);
  const position = useRef(0); // position affichée, en nombre de pochettes
  const target = useRef(0);
  const frame = useRef(0);
  const drag = useRef<{ x: number; from: number; moved: boolean; speed: number; last: number } | null>(null);
  const justDragged = useRef(false);
  const [current, setCurrent] = useState(0);
  const release = releases[current];

  function place() {
    const items = ring.current?.children;
    if (!items) return;
    for (let i = 0; i < COUNT; i++) {
      let offset = wrap(i) - (((position.current % COUNT) + COUNT) % COUNT);
      if (offset > COUNT / 2) offset -= COUNT;
      if (offset < -COUNT / 2) offset += COUNT;
      const item = items[i] as HTMLElement;
      const angle = offset * STEP;
      const hidden = Math.abs(angle) > 78;
      item.style.transform = `rotateY(${-angle}deg) translateZ(calc(var(--r) * -1))`;
      item.style.opacity = hidden ? "0" : "1";
      item.style.pointerEvents = hidden ? "none" : "auto";
    }
  }

  function animate() {
    const gap = target.current - position.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    position.current = still || Math.abs(gap) < 0.0005 ? target.current : position.current + gap * 0.1;
    place();
    frame.current = position.current === target.current ? 0 : requestAnimationFrame(animate);
  }

  function goTo(value: number) {
    target.current = value;
    const next = wrap(Math.round(value));
    setCurrent(next);
    if (!frame.current) frame.current = requestAnimationFrame(animate);
  }

  /** Tourne vers une pochette par le chemin le plus court. */
  function goToIndex(index: number) {
    const here = Math.round(target.current);
    let offset = wrap(index) - wrap(here);
    if (offset > COUNT / 2) offset -= COUNT;
    if (offset < -COUNT / 2) offset += COUNT;
    goTo(here + offset);
  }

  useEffect(() => {
    place();
    return () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, []);

  function endDrag(event: React.PointerEvent) {
    const state = drag.current;
    drag.current = null;
    if (!state?.moved) return;
    justDragged.current = true;
    setTimeout(() => (justDragged.current = false), 60);
    event.currentTarget.classList.remove("is-dragging");
    goTo(Math.round(target.current + state.speed * 6));
  }

  return (
    <section id="discographie" className="k-gallery" aria-label="Discographie">
      <div
        className="k-wall"
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          drag.current = { x: event.clientX, from: target.current, moved: false, speed: 0, last: event.clientX };
        }}
        onPointerMove={(event) => {
          const state = drag.current;
          if (!state) return;
          const distance = event.clientX - state.x;
          if (!state.moved && Math.abs(distance) < 6) return;
          if (!state.moved) {
            state.moved = true;
            event.currentTarget.setPointerCapture(event.pointerId);
            event.currentTarget.classList.add("is-dragging");
          }
          const width = (ring.current?.offsetWidth ?? 300) * 1.15;
          state.speed = -(event.clientX - state.last) / width;
          state.last = event.clientX;
          goTo(state.from - distance / width);
        }}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className="k-ring" ref={ring}>
          {releases.map((item, index) => (
            <a
              key={item.title}
              href={item.href}
              target="_blank"
              rel="noreferrer"
              draggable={false}
              aria-label={`Écouter ${item.title} sur Spotify, ${item.kind} de ${yearOf(item)}`}
              onFocus={(event) => {
                if (event.currentTarget.matches(":focus-visible")) goToIndex(index);
              }}
              onClick={(event) => {
                if (justDragged.current) event.preventDefault();
                else if (index !== current) {
                  event.preventDefault();
                  goToIndex(index);
                }
              }}
            >
              <Image src={item.image} alt="" fill draggable={false} sizes="(min-width: 800px) 420px, 64vw" />
            </a>
          ))}
        </div>
      </div>

      <div className="k-caption">
        <button type="button" onClick={() => goTo(Math.round(target.current) - 1)} aria-label="Pochette précédente">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <div aria-live="polite">
          <h2 key={release.title}>{release.title}</h2>
          <p>{release.kind} de {yearOf(release)}</p>
        </div>
        <button type="button" onClick={() => goTo(Math.round(target.current) + 1)} aria-label="Pochette suivante">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
      <a className="k-button k-button-dark" href={release.href} target="_blank" rel="noreferrer">
        Écouter {release.title}
      </a>
      <Link className="k-all" href="/musique">Toute la discographie</Link>
    </section>
  );
}
