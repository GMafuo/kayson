"use client";

import Image from "next/image";
import { useState } from "react";

const img = (name: string) => `/mosaique/${name}.webp`;

function Promise01() {
  const [text, setText] = useState("");
  const [kept, setKept] = useState(false);
  const [shared, setShared] = useState("");

  async function share() {
    const message = `Je te promets ${text.trim()}`;
    try {
      if (navigator.share) await navigator.share({ text: message });
      else {
        await navigator.clipboard.writeText(message);
        setShared("Promesse copiée. Il ne reste qu'à l'envoyer.");
      }
    } catch {
      // Partage annulé par le lecteur.
    }
  }

  return (
    <div className="g-promise">
      <Image
        className={kept ? "is-up" : ""}
        src="/mosaique/chute/silhouette.webp"
        alt=""
        width={615}
        height={458}
        sizes="300px"
      />
      {kept ? (
        <div className="g-promise-card" aria-live="polite">
          <p>Je te promets</p>
          <p className="g-promise-text">{text.trim()}</p>
          <div className="st-actions">
            <button type="button" className="st-button" onClick={share}>
              L&apos;envoyer à quelqu&apos;un
            </button>
            <button type="button" className="st-quiet" onClick={() => setKept(false)}>
              La changer
            </button>
          </div>
          {shared && <p>{shared}</p>}
        </div>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!text.trim()) return;
            setKept(true);
          }}
        >
          <label htmlFor="promise">Je te promets</label>
          <textarea
            id="promise"
            rows={3}
            maxLength={120}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="qu'un jour, tout ira bien."
            required
          />
          <button type="submit" className="st-button">
            Promettre
          </button>
        </form>
      )}
    </div>
  );
}

function Bandage02() {
  const [count, setCount] = useState(0);
  const done = count >= 3;
  function add() {
    if (done) return;
    setCount(count + 1);
  }
  return (
    <div className="g-bandage" data-count={count}>
      <button type="button" className="g-torn" onClick={add} aria-label="Poser un pansement sur la photo">
        <span className="g-half is-left" style={{ backgroundImage: `url(${img("02-etreinte")})` }} />
        <span className="g-half is-right" style={{ backgroundImage: `url(${img("02-etreinte")})` }} />
        {[0, 1, 2].map((i) => (
          <span key={i} className={`g-strip s${i}${i < count ? " is-on" : ""}`} />
        ))}
      </button>
      <p className="g-status" aria-live="polite">
        {done
          ? "Ça ne guérit pas tout. Mais ça tient."
          : count === 0
            ? "Trois pansements dans la poche."
            : `Encore ${3 - count}.`}
      </p>
    </div>
  );
}

const gestures: Record<string, { title: string; text: string; node: React.ReactNode }> = {
  "01": {
    title: "Fais une promesse",
    text: "J'en ai fait une à ma mère, et le morceau est né. À toi.",
    node: <Promise01 />,
  },
  "02": {
    title: "Répare la photo",
    text: "Touche-la pour poser un pansement là où ça s'est déchiré.",
    node: <Bandage02 />,
  },
};

export function Gesture({ id }: { id: string }) {
  const gesture = gestures[id];
  if (!gesture) return null;
  return (
    <section className="st-gesture" aria-labelledby="st-gesture-title">
      <div className="st-gesture-head">
        <h2 id="st-gesture-title">{gesture.title}</h2>
        <p>{gesture.text}</p>
      </div>
      {gesture.node}
    </section>
  );
}
