import { Gallery } from "./Gallery";
import { ArtistSection, DuskSection, PressSection } from "./HomeSections";

/** Tout l'accueil, sauf l'ouverture. */
export function HomeBody() {
  return (
    <>
      <ArtistSection />
      <Gallery />
      <PressSection />
      <DuskSection />
    </>
  );
}
