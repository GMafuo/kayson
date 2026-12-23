import type { StudioEntry } from "@/data/studio";
import { artistLinks } from "@/lib/seo";

export function StudioFooter({ entry }: { entry: StudioEntry }) {
  return (
    <footer className="st-footer">
      {entry.listen && (
        <a className="st-button" href={entry.listen}>
          Écouter {entry.title}
        </a>
      )}
      <nav aria-label="Suivre Kayson">
        <a href={artistLinks.spotify}>Spotify</a>
        <a href={artistLinks.instagram}>Instagram</a>
        <a href={artistLinks.tiktok}>TikTok</a>
        <a href={artistLinks.youtube}>YouTube</a>
      </nav>
    </footer>
  );
}
