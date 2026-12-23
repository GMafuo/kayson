"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";

const img = (name: string) => `/mosaique/${name}.webp`;

/** Suit un appui prolongé, au doigt, à la souris ou au clavier. */
function useHold(onTick: (seconds: number) => void) {
  const [holding, setHolding] = useState(false);
  const tick = useRef(onTick);
  useEffect(() => {
    tick.current = onTick;
  });
  useEffect(() => {
    if (!holding) return;
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      tick.current((now - last) / 1000);
      last = now;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    const stop = () => setHolding(false);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    window.addEventListener("blur", stop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      window.removeEventListener("blur", stop);
    };
  }, [holding]);
  return {
    holding,
    bind: {
      onPointerDown: () => setHolding(true),
      onContextMenu: (event: { preventDefault: () => void }) => event.preventDefault(),
      onKeyDown: (event: { key: string; preventDefault: () => void }) => {
        if (event.key === " " || event.key === "Enter") {
          event.preventDefault();
          setHolding(true);
        }
      },
      onKeyUp: () => setHolding(false),
    },
  };
}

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

function Heart03() {
  const [taps, setTaps] = useState<number[]>([]);
  const recent = taps.slice(-8);
  const bpm =
    recent.length > 3
      ? Math.round((60000 * (recent.length - 1)) / (recent[recent.length - 1] - recent[0]))
      : 0;
  function tap(now: number) {
    // Après deux secondes de silence, on repart d'un nouveau rythme.
    const next = taps.length && now - taps[taps.length - 1] > 2000 ? [now] : [...taps, now];
    setTaps(next);
  }
  return (
    <div className="g-heart">
      <button type="button" onClick={(event) => tap(event.timeStamp)}>
        <span key={taps.length} className={taps.length ? "g-ring is-on" : "g-ring"} aria-hidden="true" />
        {/* Un coup sur deux part de l'autre côté : changer de nom d'animation la relance à chaque tape. */}
        <Image
          src={img("poumpoum/gant")}
          alt=""
          width={480}
          height={914}
          sizes="200px"
          className={taps.length ? (taps.length % 2 ? "is-gauche" : "is-droite") : undefined}
        />
        {taps.length ? (
          <span className="g-heart-word">Poum</span>
        ) : (
          <span className="g-heart-word is-idle">
            <span>Tape</span> <span>ici</span>
          </span>
        )}
      </button>
      <p className="g-status">
        {bpm
          ? `${bpm} battements par minute`
          : taps.length
            ? "Continue, je compte."
            : "Pose deux doigts sur ton cou, et tape au même rythme."}
      </p>
    </div>
  );
}

function Clock04() {
  const [angle, setAngle] = useState(48);
  const [stopped, setStopped] = useState(0);
  const [holding, setHolding] = useState(false);
  const hold = useHold((delta) => {
    setStopped((value) => value + delta);
  });
  const held = hold.holding;
  if (held !== holding) {
    setHolding(held);
    if (held) setStopped(0);
  }
  useEffect(() => {
    if (held) return;
    const timer = setInterval(() => setAngle((value) => value + 6), 1000);
    return () => clearInterval(timer);
  }, [held]);
  return (
    <div className="g-clock">
      <button type="button" {...hold.bind} aria-label="Maintenir pour arrêter le temps" data-held={held}>
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <rect x="2" y="2" width="196" height="196" rx="16" fill="#12110a" />
          <circle cx="100" cy="100" r="86" fill="#f4f3ea" />
          {Array.from({ length: 60 }, (_, i) => (
            <line
              key={i}
              x1="100"
              x2="100"
              y1="19"
              y2={i % 5 ? 25 : 37}
              stroke="#12110a"
              strokeWidth={i % 5 ? 1.6 : 5}
              transform={`rotate(${i * 6} 100 100)`}
            />
          ))}
          <line x1="100" y1="112" x2="100" y2="56" stroke="#12110a" strokeWidth="8" transform="rotate(34 100 100)" />
          <line x1="100" y1="114" x2="100" y2="34" stroke="#12110a" strokeWidth="6" transform="rotate(48 100 100)" />
          <g transform={`rotate(${angle} 100 100)`}>
            <line x1="100" y1="122" x2="100" y2="42" stroke="#ec9050" strokeWidth="3" />
            <circle cx="100" cy="42" r="6" fill="#ec9050" />
          </g>
          <circle cx="100" cy="100" r="5" fill="#ec9050" />
        </svg>
      </button>
      <p className="g-status">
        {held
          ? `${stopped.toFixed(1).replace(".", ",")} s`
          : stopped >= 5
            ? `Tu as arrêté le temps ${stopped.toFixed(1).replace(".", ",")} secondes.`
            : stopped > 0
              ? "Encore un peu. Rien ne presse ici."
              : "Garde le doigt sur l'horloge."}
      </p>
    </div>
  );
}

function Stairs06() {
  const [steps, setSteps] = useState(0);
  const climbed = useRef(0);
  const hold = useHold((delta) => {
    climbed.current = Math.min(72, climbed.current + delta * 11);
    setSteps(Math.floor(climbed.current));
  });
  const top = steps >= 72;
  return (
    <div className="g-stairs" style={{ "--p": steps / 72 } as React.CSSProperties}>
      <div className="g-city" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => (
          <i key={i} style={{ height: `${28 + ((i * 37) % 52)}%` }} />
        ))}
      </div>
      {top ? (
        <div className="g-invite" aria-live="polite">
          <p className="g-invite-title">Ce soir</p>
          <dl>
            <dt>Lieu</dt>
            <dd>Dernier étage</dd>
            <dt>Heure</dt>
            <dd>23h</dd>
            <dt>Tenue exigée</dt>
            <dd>Quelque chose qui brille</dd>
            <dt>Fin</dt>
            <dd>Non prévue</dd>
          </dl>
        </div>
      ) : (
        <div className="g-climb">
          <p className="g-count">{steps}</p>
          <p>marches sur 72</p>
          <button type="button" className="st-button" {...hold.bind}>
            Maintenir pour monter
          </button>
        </div>
      )}
    </div>
  );
}

function Boarding07() {
  const [name, setName] = useState("");
  const [passenger, setPassenger] = useState("");
  return (
    <div className="g-boarding">
      {passenger ? (
        <div className="g-pass" aria-live="polite">
          <p className="g-pass-head">
            Carte d&apos;embarquement <span>ATT-07</span>
          </p>
          <dl>
            <div className="is-wide">
              <dt>Passager</dt>
              <dd>{passenger}</dd>
            </div>
            <div>
              <dt>Départ</dt>
              <dd>Ici</dd>
            </div>
            <div>
              <dt>Arrivée</dt>
              <dd>Inconnue</dd>
            </div>
            <div>
              <dt>Siège</dt>
              <dd>À côté</dd>
            </div>
            <div>
              <dt>Statut</dt>
              <dd className="g-blink">En vol</dd>
            </div>
          </dl>
          <span className="g-bars" aria-hidden="true" />
          <button type="button" className="st-quiet" onClick={() => setPassenger("")}>
            Changer de passager
          </button>
        </div>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!name.trim()) return;
            setPassenger(name.trim());
          }}
        >
          <label htmlFor="passenger">Nom du passager</label>
          <input
            id="passenger"
            maxLength={24}
            autoComplete="given-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
          <button type="submit" className="st-button">
            Embarquer
          </button>
        </form>
      )}
    </div>
  );
}

function Polaroid09() {
  const [progress, setProgress] = useState(0);
  const last = useRef<{ x: number; y: number } | null>(null);
  function add(amount: number) {
    const next = Math.min(100, progress + amount);
    setProgress(next);
  }
  function move(event: PointerEvent) {
    if (last.current) {
      const distance = Math.hypot(event.clientX - last.current.x, event.clientY - last.current.y);
      add(distance / 28);
    }
    last.current = { x: event.clientX, y: event.clientY };
  }
  const done = progress >= 100;
  return (
    <div className="g-polaroid">
      <div
        className="g-print"
        onPointerMove={move}
        onPointerLeave={() => (last.current = null)}
        onPointerUp={() => (last.current = null)}
        style={{ rotate: done ? "-2deg" : `${Math.sin(progress * 1.3) * 4}deg` }}
      >
        <div className="g-print-photo">
          <Image src={img("09-planche")} alt="Planche de polaroids de Kayson" fill sizes="340px" />
          <span className="g-chem" style={{ opacity: 1 - progress / 100 }} />
        </div>
        <p>{done ? "comme une photo argentique" : "J'attends pour te voir"}</p>
      </div>
      {!done && (
        <button type="button" className="st-button" onClick={() => add(13)}>
          Secouer
        </button>
      )}
      <p className="g-status" aria-live="polite">
        {done ? "La voilà." : "Frotte la photo ou secoue-la. Doucement, elle arrive."}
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
  "03": {
    title: "À quel rythme bat ton cœur ?",
    text: "Huit coups suffisent pour le savoir.",
    node: <Heart03 />,
  },
  "04": {
    title: "Arrête le temps",
    text: "Au Street Art Museum, tout débordait autour de cette horloge. Tiens-la cinq secondes.",
    node: <Clock04 />,
  },
  "06": {
    title: "Monte jusqu'au toit",
    text: "Pas d'ascenseur. Quelqu'un t'attend en haut.",
    node: <Stairs06 />,
  },
  "07": {
    title: "Embarque",
    text: "Le vol ATT-07 est déjà en l'air, mais il reste une place.",
    node: <Boarding07 />,
  },
  "09": {
    title: "Développe la photo",
    text: "Une photo argentique, on ne la voit pas tout de suite.",
    node: <Polaroid09 />,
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
