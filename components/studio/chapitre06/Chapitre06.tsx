import Link from "next/link";
import type { StudioEntry } from "@/data/studio";
import { Gesture } from "../Gestures";
import { StudioFooter } from "../StudioFooter";
import { StudioVideo } from "../StudioVideo";
import { anton, archivo } from "../fonts";
import { Rooftop } from "./Rooftop";
import "../studio.css";
import "../chapitre03/poumpoum.css";
import "./rooftop.css";

/** Page 06, « Rooftop » : on monte le long des lettres, et la ville dit « je t'aime ». */
export function Chapitre06({ entry }: { entry: StudioEntry }) {
  return (
    <main
      className={`st ${anton.variable} ${archivo.variable}`}
      data-chapter="06"
      style={{ "--bg": entry.background, "--fg": entry.foreground, "--ac": entry.accent } as React.CSSProperties}
    >
      <Link href="/" className="c3-home">
        Kayson
      </Link>
      <h1 className="sr-only">{entry.title}</h1>
      <Rooftop />
      <StudioVideo entry={entry} />
      <Gesture id="06" />
      <StudioFooter entry={entry} />
    </main>
  );
}
