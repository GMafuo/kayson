import Link from "next/link";
import type { StudioEntry } from "@/data/studio";
import { StudioFooter } from "../StudioFooter";
import { StudioVideo } from "../StudioVideo";
import { anton, archivo } from "../fonts";
import "../studio.css";
import "../chapitre03/poumpoum.css";
import { Mains } from "./Rouge";
import "./rouge.css";

/** Page 08, « Rouge ». */
export function Chapitre08({ entry }: { entry: StudioEntry }) {
  return (
    <main
      className={`st ${anton.variable} ${archivo.variable}`}
      data-chapter="08"
      style={{ "--bg": entry.background, "--fg": entry.foreground, "--ac": entry.accent } as React.CSSProperties}
    >
      <Link href="/" className="c3-home">
        Kayson
      </Link>
      <h1 className="sr-only">{entry.title}</h1>
      <Mains />
      <StudioVideo entry={entry} />
      <StudioFooter entry={entry} />
    </main>
  );
}
