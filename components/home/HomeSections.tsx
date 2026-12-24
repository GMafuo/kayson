import Image from "next/image";
import Link from "next/link";
import { longDate, releases } from "@/data/releases";
import { artistLinks, pressArticles } from "@/lib/seo";
import { Statement } from "./Statement";

const email = "Kayson.management@gmail.com";

const [latest] = releases;

const socials = [
  ["Instagram", artistLinks.instagram],
  ["TikTok", artistLinks.tiktok],
  ["YouTube", artistLinks.youtube],
  ["Spotify", artistLinks.spotify],
  ["Deezer", artistLinks.deezer],
];

function ContactDetails() {
  return (
    <div>
      <h2>Contact</h2>
      <a className="k-mail" href={`mailto:${email}`}>{email}</a>
      <ul>
        {socials.map(([label, href]) => (
          <li key={label}>
            <a href={href} target="_blank" rel="noreferrer">{label}</a>
          </li>
        ))}
      </ul>
      <p>© Kayson. Tous droits réservés. <Link href="/mentions-legales">Mentions légales</Link></p>
    </div>
  );
}

/** Pied de page des pages intérieures. */
export function ContactFooter() {
  return (
    <footer id="contact" className="k-dusk k-dusk-short">
      <div className="k-dusk-text">
        <ContactDetails />
      </div>
    </footer>
  );
}

export function ArtistSection() {
  return (
    <section id="artiste" className="k-artist">
      <div>
        <h2 className="sr-only">L&apos;artiste</h2>
        <Statement>
          Je suis originaire de Chartres et je fais des chansons pop et R&B. Elles parlent d&apos;amour, de rencontres et du temps qui passe.
        </Statement>
        <p className="k-facts">
          J&apos;ai commencé en 2023, à 15 ans, avec une guitare. Mon dernier single, {latest.title}, est
          sorti le {longDate(latest.date)}.
        </p>
        <Link className="k-button k-button-dark k-more" href="/artiste">Lire mon histoire</Link>
      </div>
      <Image
        className="k-portrait"
        src="/accueil/portrait-jour.webp"
        alt="Portrait de Kayson en blouson de cuir vert"
        width={900}
        height={1240}
        sizes="(min-width: 800px) 42vw, 80vw"
      />
    </section>
  );
}

export function PressSection() {
  return (
    <section id="presse" className="k-press">
      <h2>Dans la presse</h2>
      <ul>
        {pressArticles.map((article) => (
          <li key={article.url}>
            <a href={article.url} target="_blank" rel="noreferrer">
              <span>{article.outlet}</span>
              <strong>{article.title.replace(/« /g, "«\u00a0").replace(/ »/g, "\u00a0»")}</strong>
              <time dateTime={article.date}>{article.label}</time>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function DuskSection() {
  return (
    <footer id="contact" className="k-dusk">
      <div className="k-dusk-photo">
        <Image src="/kayson-figma/quote-image.jpg" alt="Kayson de profil, tête baissée, à la tombée de la nuit" fill sizes="(min-width: 800px) 62vw, 100vw" />
      </div>
      <div className="k-dusk-text">
        <blockquote>
          « La musique, c&apos;est l&apos;endroit où je me sens le plus libre. »
        </blockquote>
        <ContactDetails />
      </div>
    </footer>
  );
}
