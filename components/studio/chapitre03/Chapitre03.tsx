import Link from "next/link";
import type { StudioEntry } from "@/data/studio";
import { Gesture } from "../Gestures";
import { StudioFooter } from "../StudioFooter";
import { StudioVideo } from "../StudioVideo";
import { anton, archivo } from "../fonts";
import { Ring } from "./Ring";
import "../studio.css";
import "./poumpoum.css";

/** Page 03, « Poum Poum » : le ring, et la garde qui tombe. Le bouton d'écoute vient avec `listen`. */
export function Chapitre03({ entry }: { entry: StudioEntry }) {
  return (
    <main
      className={`st c3-ring ${anton.variable} ${archivo.variable}`}
      data-chapter="03"
      style={{ "--bg": entry.background, "--fg": entry.foreground, "--ac": entry.accent } as React.CSSProperties}
    >
      <Link href="/" className="c3-home">
        Kayson
      </Link>
      <h1 className="sr-only">{entry.title}</h1>
      <Ring />
      <StudioVideo entry={entry} />
      <Gesture id="03" />
      <StudioFooter entry={entry} />
    </main>
  );
}
