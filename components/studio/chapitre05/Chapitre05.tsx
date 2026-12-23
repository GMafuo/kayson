import Link from "next/link";
import type { StudioEntry } from "@/data/studio";
import { StudioFooter } from "../StudioFooter";
import { StudioVideo } from "../StudioVideo";
import { anton, archivo } from "../fonts";
import { DisMoiTout } from "./DisMoiTout";
import "../studio.css";
import "../chapitre03/poumpoum.css";
import "./dismoitout.css";

/** Page 05, « Dis-moi tout » : le bandage se déroule, il ne reste que la voix. */
export function Chapitre05({ entry }: { entry: StudioEntry }) {
  return (
    <main
      className={`st ${anton.variable} ${archivo.variable}`}
      data-chapter="05"
      style={{ "--bg": entry.background, "--fg": entry.foreground, "--ac": entry.accent } as React.CSSProperties}
    >
      <Link href="/" className="c3-home">
        Kayson
      </Link>
      <h1 className="sr-only">{entry.title}</h1>
      <DisMoiTout />
      <StudioVideo entry={entry} />
      <StudioFooter entry={entry} />
    </main>
  );
}
