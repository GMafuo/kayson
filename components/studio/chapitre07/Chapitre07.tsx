import Link from "next/link";
import type { StudioEntry } from "@/data/studio";
import { Gesture } from "../Gestures";
import { StudioFooter } from "../StudioFooter";
import { StudioVideo } from "../StudioVideo";
import { anton, archivo } from "../fonts";
import { Atterrissage } from "./Atterrissage";
import "../studio.css";
import "../chapitre03/poumpoum.css";
import "./atterrissage.css";

/** Page 07, « Atterrissage » : la piste chavire, et l'avion ne se pose jamais. */
export function Chapitre07({ entry }: { entry: StudioEntry }) {
  return (
    <main
      className={`st ${anton.variable} ${archivo.variable}`}
      data-chapter="07"
      style={{ "--bg": entry.background, "--fg": entry.foreground, "--ac": entry.accent } as React.CSSProperties}
    >
      <Link href="/" className="c3-home">
        Kayson
      </Link>
      <h1 className="sr-only">{entry.title}</h1>
      <Atterrissage />
      <StudioVideo entry={entry} />
      <Gesture id="07" />
      <StudioFooter entry={entry} />
    </main>
  );
}
