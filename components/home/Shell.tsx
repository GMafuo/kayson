import { Instrument_Sans } from "next/font/google";
import { SiteHeader } from "./SiteHeader";
import "./home.css";
import "./pages.css";
import "./intros/intros.css";

const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"] });

/** Cadre commun aux pages publiques : police, couleurs et menu. `dark` : menu blanc sur fond sombre. */
export function Shell({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <main id="top" className={`k ${instrument.variable} ${dark ? "k-page-dark" : ""}`}>
      <SiteHeader />
      {children}
    </main>
  );
}
