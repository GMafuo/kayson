import Link from "next/link";
import type { StudioEntry } from "@/data/studio";
import { anton, archivo } from "../fonts";
import { Gesture } from "../Gestures";
import { StudioFooter } from "../StudioFooter";
import { StudioVideo } from "../StudioVideo";
import { Chute } from "./Chute";
import "../studio.css";
import "./chapitre01.css";

export function Chapitre01({ entry }: { entry: StudioEntry }) {
  return (
    <main
      className={`st c1 c1-chute ${anton.variable} ${archivo.variable}`}
      data-chapter="01"
      style={{ "--bg": "#c9c3bc", "--fg": "#3a170d", "--ac": "#3a170d" } as React.CSSProperties}
    >
      <Link href="/" className="c1-home">
        Kayson
      </Link>
      <h1 className="sr-only">{entry.title}</h1>
      <Chute />
      <StudioVideo entry={entry} />
      <Gesture id="01" />
      <StudioFooter entry={entry} />
    </main>
  );
}
