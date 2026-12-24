import type { Metadata } from "next";
import Image from "next/image";
import { ContactFooter } from "@/components/home/HomeSections";
import { Shell } from "@/components/home/Shell";
import { firstReleases, longDate, releases, yearOf } from "@/data/releases";
import { artistLinks } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Musique",
  description: "Toutes les sorties de Kayson depuis 2023, de la plus récente à la plus ancienne, à écouter en ligne.",
  alternates: { canonical: "/musique" },
};

const [latest] = releases;
const everything = [...releases, ...firstReleases];
const years = [...new Set(everything.map(yearOf))];

export default function MusiquePage() {
  return (
    <Shell>
      <section className="k-latest">
        <Image src={latest.image} alt={`Pochette de ${latest.title}`} width={1000} height={1000} preload sizes="(min-width: 800px) 44vw, 90vw" />
        <div>
          <p>Sorti le {longDate(latest.date)}</p>
          <h1>{latest.title}</h1>
          <a className="k-button k-button-dark" href={latest.href} target="_blank" rel="noreferrer">Écouter {latest.title}</a>
        </div>
      </section>

      <section className="k-releases">
        {years.map((year) => (
          <div key={year}>
            <h2>{year}</h2>
            <ul>
              {everything.filter((release) => yearOf(release) === year).map((release) => (
                <li key={release.title}>
                  <a href={release.href} target="_blank" rel="noreferrer" aria-label={`Écouter ${release.title} sur ${release.href.includes("deezer") ? "Deezer" : "Spotify"}`}>
                    <Image src={release.image} alt="" width={400} height={400} sizes="(min-width: 800px) 20vw, 44vw" />
                    <strong>{release.title}</strong>
                    <span>{release.kind}{release.guest && ` avec ${release.guest}`}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="k-ecouter">
        <h2>Écouter partout</h2>
        <div>
          <a className="k-button" href={artistLinks.spotify} target="_blank" rel="noreferrer">Spotify</a>
          <a className="k-button" href={artistLinks.deezer} target="_blank" rel="noreferrer">Deezer</a>
          <a className="k-button" href={artistLinks.youtube} target="_blank" rel="noreferrer">YouTube</a>
        </div>
      </section>
      <ContactFooter />
    </Shell>
  );
}
