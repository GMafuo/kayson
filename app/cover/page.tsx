import type { Metadata } from "next";
import { StudioPlaceholder } from "@/components/studio/StudioPlaceholder";
import { coverEntry } from "@/data/studio";

// Page réservée au QR code du livre : jamais indexée par les moteurs de recherche.
export const metadata: Metadata = {
  title: "Making-of",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function CoverPage() {
  return <StudioPlaceholder entry={coverEntry} />;
}
