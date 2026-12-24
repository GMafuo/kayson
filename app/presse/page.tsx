import type { Metadata } from "next";
import Image from "next/image";
import { CopyBio } from "@/components/home/CopyBio";
import { ContactFooter, PressSection } from "@/components/home/HomeSections";
import { Shell } from "@/components/home/Shell";
import { longDate, releases } from "@/data/releases";

export const metadata: Metadata = {
  title: "Espace presse",
  description: "Biographie, photos et articles sur Kayson, artiste pop et R&B originaire de Chartres.",
  alternates: { canonical: "/presse" },
};

const bio =
  "Kayson est un auteur-compositeur-interprète pop et R&B originaire de Chartres. Il commence la musique en 2023, à 15 ans, avec une guitare achetée grâce à ses économies, et apprend en autodidacte à produire et à mixer. Il se forme en parallèle aux arts du cirque, au lycée à Châtellerault. En 2024, son titre «\u00a0C'est toi\u00a0» le fait connaître au-delà de ses premiers auditeurs. Suivent les projets «\u00a0Que Du Love\u00a0», «\u00a0Nova\u00a0» et «\u00a0Prémices\u00a0». Indépendant, il écrit et enregistre chez lui, et réalise ses clips. Ses chansons parlent surtout d'amour et de rencontres. Son prochain objectif : la scène, en 2027.";

const facts = [
  ["Originaire de", "Chartres"],
  ["Style", "Pop et R&B"],
  ["Instruments", "Guitare et clarinette"],
  ["Dernière sortie", `${releases[0].title}, le ${longDate(releases[0].date)}`],
  ["Écoutes sur Spotify", "Plus de 10 millions"],
  ["Abonnés sur TikTok, Instagram et YouTube", "Plus de 120\u00a0000"],
];

const photos = [
  { src: "/accueil/manteau-hd.jpg", name: "Le manteau", alt: "Kayson en manteau de fourrure noir et cravate" },
  { src: "/accueil/contre-jour-hd.jpg", name: "À contre-jour", alt: "Kayson de profil à contre-jour" },
  { src: "/kayson-figma/quote-image.jpg", name: "Le crépuscule", alt: "Kayson en blouson vert à la tombée de la nuit" },
];

export default function PressePage() {
  return (
    <Shell>
      <section className="k-kit">
        <h1>Espace presse</h1>
        <CopyBio text={bio} />
      </section>
      <dl className="k-reperes">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <div className="k-note">
          <dt className="sr-only">Date des chiffres</dt>
          <dd className="k-note-text">Chiffres de décembre 2026.</dd>
        </div>
      </dl>
      <section className="k-photos">
        <h2>Photos</h2>
        <p>Photos : Kayson</p>
        <ul>
          {photos.map((photo) => (
            <li key={photo.src}>
              <a href={photo.src} download={`kayson-${photo.src.split("/").pop()}`}>
                <Image src={photo.src} alt={photo.alt} width={800} height={1200} sizes="(min-width: 800px) 31vw, 90vw" />
                <strong>{photo.name}</strong>
                <span>Télécharger</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <PressSection />
      <ContactFooter />
    </Shell>
  );
}
