import type { Metadata } from "next";

// Pages réservées aux QR codes : jamais indexées par les moteurs de recherche.
export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return children;
}
