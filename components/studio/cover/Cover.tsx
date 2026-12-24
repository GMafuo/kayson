import Link from "next/link";
import type { StudioEntry } from "@/data/studio";
import { StudioFooter } from "../StudioFooter";
import { StudioVideo } from "../StudioVideo";
import { anton, archivo } from "../fonts";
import { LeMur } from "./LeMur";
import "../studio.css";
import "../chapitre03/poumpoum.css";
import "./cover.css";

/** Page « Cover » : comment 60 briques de verre transparentes sont devenues la photo du livre. */
export function Cover({ entry }: { entry: StudioEntry }) {
  return (
    <main
      className={`st ${anton.variable} ${archivo.variable}`}
      data-chapter="cover"
      style={{ "--bg": entry.background, "--fg": entry.foreground, "--ac": entry.accent } as React.CSSProperties}
    >
      <Link href="/" className="c3-home">
        Kayson
      </Link>
      <h1 className="sr-only">{entry.title}</h1>
      <LeMur />
      <StudioVideo entry={entry} />
      <StudioFooter entry={entry} />
    </main>
  );
}
