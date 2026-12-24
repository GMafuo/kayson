import Link from "next/link";
import type { StudioEntry } from "@/data/studio";
import { StudioFooter } from "../StudioFooter";
import { StudioVideo } from "../StudioVideo";
import { anton, archivo } from "../fonts";
import { LeLivre } from "./LeLivre";
import "../studio.css";
import "../chapitre03/poumpoum.css";
import "./livre.css";

/** Page 12, dernier QR code du livre : toute sa création, en vidéo. */
export function Chapitre12({ entry }: { entry: StudioEntry }) {
  return (
    <main
      className={`st ${anton.variable} ${archivo.variable}`}
      data-chapter="12"
      style={{ "--bg": entry.background, "--fg": entry.foreground, "--ac": entry.accent } as React.CSSProperties}
    >
      <Link href="/" className="c3-home">
        Kayson
      </Link>
      <h1 className="sr-only">{entry.title}</h1>
      <LeLivre />
      <StudioVideo entry={entry} />
      <StudioFooter entry={entry} />
    </main>
  );
}
