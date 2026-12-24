import type { Metadata } from "next";
import { Cover } from "@/components/studio/cover/Cover";
import { coverEntry } from "@/data/studio";

// Page réservée au QR code du livre : jamais indexée par les moteurs de recherche.
export const metadata: Metadata = {
  title: "Les coulisses de la cover",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function CoverPage() {
  return <Cover entry={coverEntry} />;
}
