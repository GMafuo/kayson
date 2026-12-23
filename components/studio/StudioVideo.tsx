"use client";

import { useState } from "react";
import type { StudioEntry } from "@/data/studio";

export function StudioVideo({ entry }: { entry: StudioEntry }) {
  const [playing, setPlaying] = useState(false);
  const { video } = entry;

  return (
    <section className="st-video" aria-labelledby="st-video-title">
      <h2 id="st-video-title">{entry.videoTitle}</h2>
      <div className={`st-screen${video?.vertical ? " is-vertical" : ""}`}>
        {!video && (
          <div className="st-soon">
            <span className="st-play" aria-hidden="true" />
            <p className="st-soon-title">La vidéo arrive ici</p>
            <p>Garde ton livre : ce QR code mènera toujours à cette page.</p>
          </div>
        )}
        {video && "src" in video && (
          <video controls playsInline preload="metadata" src={video.src} poster={video.poster} />
        )}
        {video && "youtube" in video && !playing && (
          <button
            type="button"
            className="st-youtube"
            style={{ backgroundImage: `url(https://i.ytimg.com/vi/${video.youtube}/hqdefault.jpg)` }}
            onClick={() => setPlaying(true)}
          >
            <span className="st-play" aria-hidden="true" />
            <span className="sr-only">Lire la vidéo</span>
          </button>
        )}
        {video && "youtube" in video && playing && (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.youtube}?autoplay=1&playsinline=1&rel=0`}
            title={`${entry.title} : ${entry.videoTitle}`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        )}
      </div>
    </section>
  );
}
