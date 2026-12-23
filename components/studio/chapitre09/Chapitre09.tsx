import Link from "next/link";
import type { StudioEntry } from "@/data/studio";
import { Gesture } from "../Gestures";
import { StudioFooter } from "../StudioFooter";
import { StudioVideo } from "../StudioVideo";
import { anton, archivo } from "../fonts";
import { Argentique } from "./Argentique";
import "../studio.css";
import "../chapitre03/poumpoum.css";
import "./argentique.css";

/** Page 09, « Argentique » : la photo sort noire, puis se révèle. */
export function Chapitre09({ entry }: { entry: StudioEntry }) {
  return (
    <main
      className={`st ${anton.variable} ${archivo.variable}`}
      data-chapter="09"
      style={{ "--bg": entry.background, "--fg": entry.foreground, "--ac": entry.accent } as React.CSSProperties}
    >
      <Link href="/" className="c3-home">
        Kayson
      </Link>
      <h1 className="sr-only">{entry.title}</h1>
      <Argentique />
      <StudioVideo entry={entry} />
      <Gesture id="09" />
      <StudioFooter entry={entry} />
    </main>
  );
}
