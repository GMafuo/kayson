import Link from "next/link";
import type { StudioEntry } from "@/data/studio";
import { Gesture } from "../Gestures";
import { StudioFooter } from "../StudioFooter";
import { StudioVideo } from "../StudioVideo";
import { anton, archivo } from "../fonts";
import { Aie } from "./Aie";
import "../studio.css";
import "./aie.css";

/** Page 02, « Pansement » : la patate douce, le couteau et l'annulaire gauche. */
export function Chapitre02({ entry }: { entry: StudioEntry }) {
  return (
    <main
      className={`st c2-aie ${anton.variable} ${archivo.variable}`}
      data-chapter="02"
      style={{ "--bg": "#fbf7f0", "--fg": "#c8500f", "--ac": entry.accent } as React.CSSProperties}
    >
      <Link href="/" className="c2-home">
        Kayson
      </Link>
      <h1 className="sr-only">{entry.title}</h1>
      <Aie />
      <StudioVideo entry={entry} />
      <Gesture id="02" />
      <StudioFooter entry={entry} />
    </main>
  );
}
