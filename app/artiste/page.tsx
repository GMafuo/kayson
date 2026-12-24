import type { Metadata } from "next";
import Image from "next/image";
import { ContactFooter } from "@/components/home/HomeSections";
import { Shell } from "@/components/home/Shell";
import { Statement } from "@/components/home/Statement";

export const metadata: Metadata = {
  title: "L'artiste",
  description: "L'histoire de Kayson, musicien pop et R&B originaire de Chartres : une guitare achetée à 15 ans, le cirque, les premiers titres et la suite.",
  alternates: { canonical: "/artiste" },
};

// Faits tirés des entretiens donnés à Radio Intensité et à L'Écho Républicain, et des dates de sortie Deezer.
const story = [
  { year: "2023", text: "Je me forme beaucoup grâce à YouTube et je publie mes premiers titres, puis Omnisa et Quoi de neuf. En parallèle, je suis au lycée à Châtellerault, en spécialité cirque, où je fais surtout de la bascule." },
  { year: "2024", text: "C'est toi sort en juin. Des vidéos sur les réseaux le font voyager, et beaucoup de gens me découvrent avec cette chanson." },
  { year: "2025", text: "Une année de chansons, de Perdre la raison à Larmes, réunies en décembre sur Nova." },
  { year: "2026", text: "Après un an de BTS audiovisuel à Paris, j'arrête mes études pour la musique. Prémices sort en mars. Depuis juin, je sors au moins un single par mois." },
  { year: "2027", text: "J'aimerais monter sur scène et rencontrer ceux qui m'écoutent, dans plusieurs villes." },
];

export default function ArtistePage() {
  return (
    <Shell>
      <section className="k-contre-jour">
        <Image src="/accueil/contre-jour-hd.jpg" alt="Kayson de profil, à contre-jour, le regard levé, en noir et blanc" fill preload quality={90} sizes="(min-width: 800px) 58vw, 130vw" />
        <h1>Au début, une guitare.</h1>
      </section>

      <section className="k-story">
        <Statement>
          Je l&apos;ai achetée à 15 ans, avec mes économies. Je ne savais pas en jouer, alors j&apos;ai appris seul.
        </Statement>
        <ol>
          {story.map(({ year, text }) => (
            <li key={year}>
              <h2>{year}</h2>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="k-manteau">
        <Image src="/accueil/manteau-hd.jpg" alt="Kayson en manteau de fourrure noir, chemise et cravate, la tête baissée" width={2400} height={3600} quality={90} sizes="(min-width: 800px) 50vw, 100vw" />
        <div>
          <h2>Dans ma chambre</h2>
          <p>
            C&apos;est là que j&apos;écris, que je compose et que je mixe. Je joue de la guitare et de la
            clarinette, et j&apos;aimerais progresser au piano. Je tourne aussi mes clips.
          </p>
          <p>
            Je ne raconte pas forcément ma vie. Je pars souvent des histoires et des rencontres des
            gens qui m&apos;entourent.
          </p>
        </div>
      </section>
      <ContactFooter />
    </Shell>
  );
}
