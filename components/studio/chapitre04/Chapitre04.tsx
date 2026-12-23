import Link from "next/link";
import type { StudioEntry } from "@/data/studio";
import { Gesture } from "../Gestures";
import { StudioFooter } from "../StudioFooter";
import { StudioVideo } from "../StudioVideo";
import { anton, archivo } from "../fonts";
import { Amsterdam } from "./Amsterdam";
import "../studio.css";
import "../chapitre03/poumpoum.css";
import "./amsterdam.css";

/** Page 04, « Amsterdam » : l'horloge, son chaos, et le cœur qui apparaît quand le temps s'arrête. */
export function Chapitre04({ entry }: { entry: StudioEntry }) {
  return (
    <main
      className={`st ${anton.variable} ${archivo.variable}`}
      data-chapter="04"
      style={{ "--bg": entry.background, "--fg": entry.foreground, "--ac": entry.accent } as React.CSSProperties}
    >
      <Link href="/" className="c3-home">
        Kayson
      </Link>
      <h1 className="sr-only">{entry.title}</h1>
      <Amsterdam />
      <StudioVideo entry={entry} />
      <Gesture id="04" />
      <StudioFooter entry={entry} />
    </main>
  );
}
