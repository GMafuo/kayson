import type { Metadata } from "next";
import { Crimson_Text, DM_Sans, Roboto_Mono } from "next/font/google";
import { artistLinks, pressArticles, siteUrl } from "@/lib/seo";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const crimson = Crimson_Text({
  variable: "--font-crimson",
  subsets: ["latin"],
  weight: ["400"],
});

const robotoMono = Roboto_Mono({
  variable: "--font-roboto-mono",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Kayson | Artiste pop & R&B - Site officiel",
    template: "%s | Kayson",
  },
  description:
    "Site officiel de Kayson, auteur-compositeur-interprète pop et R&B originaire de Chartres. Musique, histoire, presse et contact.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Kayson | Artiste pop & R&B - Site officiel",
    description:
      "Chansons pop et R&B. Musique, histoire, presse et contact.",
    url: siteUrl,
    siteName: "Kayson",
    images: [
      {
        url: "/accueil/partage.jpg",
        width: 1200,
        height: 630,
        alt: "Kayson en manteau noir et cravate, en noir et blanc",
      },
    ],
    locale: "fr_FR",
    type: "website",
  },
};

const artistJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${siteUrl}/#kayson`,
  name: "Kayson",
  alternateName: "Kayson Cassiaux",
  url: siteUrl,
  image: `${siteUrl}/accueil/manteau-hd.jpg`,
  jobTitle: "Auteur-compositeur-interprète",
  description:
    "Kayson est un auteur-compositeur-interprète pop et R&B indépendant originaire de Chartres.",
  nationality: { "@type": "Country", name: "France" },
  birthPlace: { "@type": "Place", name: "Chartres, France" },
  sameAs: [
    artistLinks.spotify,
    artistLinks.deezer,
    artistLinks.youtube,
    artistLinks.instagram,
    artistLinks.tiktok,
    artistLinks.musicbrainz,
    artistLinks.wikidata,
  ],
  subjectOf: pressArticles.map((article) => ({
    "@type": "NewsArticle",
    headline: article.title,
    url: article.url,
    datePublished: article.date,
    publisher: { "@type": "Organization", name: article.outlet },
  })),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${dmSans.variable} ${crimson.variable} ${robotoMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(artistJsonLd),
          }}
        />
        {children}
      </body>
    </html>
  );
}
