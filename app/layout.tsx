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
    "Site officiel de Kayson, artiste indépendant originaire de Chartres, entre pop moderne, émotions sincères et influences R&B contemporaines.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Kayson | Artiste pop & R&B - Site officiel",
    description:
      "Découvrez l'univers de Kayson, sa discographie et ses liens officiels.",
    url: siteUrl,
    siteName: "Kayson",
    images: [
      {
        url: "/kayson-figma/hero-image.jpg",
        width: 1200,
        height: 820,
        alt: "Kayson portfolio",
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
  image: `${siteUrl}/kayson-figma/hero-image.jpg`,
  jobTitle: "Auteur-compositeur-interprète",
  description:
    "Kayson est un auteur-compositeur-interprète pop et R&B indépendant originaire de Chartres.",
  nationality: { "@type": "Country", name: "France" },
  homeLocation: { "@type": "Place", name: "Chartres, France" },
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
