import Link from "next/link";
import type { StudioEntry } from "@/data/studio";
import { StudioFooter } from "../StudioFooter";
import { StudioVideo } from "../StudioVideo";
import { anton, archivo } from "../fonts";
import { PasBeau } from "./PasBeau";
import "../studio.css";
import "../chapitre03/poumpoum.css";
import "./pasbeau.css";

/** Page 10, « Pas beau » : une fleur grise et fanée, puis la même, vivante. */
export function Chapitre10({ entry }: { entry: StudioEntry }) {
  return (
    <main
      className={`st ${anton.variable} ${archivo.variable}`}
      data-chapter="10"
      style={{ "--bg": entry.background, "--fg": entry.foreground, "--ac": entry.accent } as React.CSSProperties}
    >
      <Link href="/" className="c3-home">
        Kayson
      </Link>
      <h1 className="sr-only">{entry.title}</h1>
      <PasBeau />
      <StudioVideo entry={entry} />
      <StudioFooter entry={entry} />
    </main>
  );
}
