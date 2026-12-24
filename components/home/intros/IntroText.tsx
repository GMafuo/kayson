import { artistLinks } from "@/lib/seo";

export function IntroText({ dark = true }: { dark?: boolean }) {
  return (
    <div className="k-intro-text">
      <p>Chansons pop et R&amp;B.</p>
      <a className={dark ? "k-button k-button-dark" : "k-button"} href={artistLinks.spotify} target="_blank" rel="noreferrer">
        Écouter sur Spotify
      </a>
    </div>
  );
}
