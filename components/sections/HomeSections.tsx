import Image from "next/image";
import {
  ArtworkHover,
  Reveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/animations/MotionPrimitives";
import { pressArticles } from "@/lib/seo";

const listeningUrl =
  "https://open.spotify.com/intl-fr/artist/592Fx192BSIFGTS9ldHXoI?si=sSMbXlYDQ92kZhmZAMjHHw";

const universeItems = [
  {
    icon: "/kayson-figma/icon-01.svg",
    title: "Kayson",
    text: "Kayson écrit, compose, produit, enregistre et mixe l'ensemble de ses morceaux depuis son home studio.",
  },
  {
    icon: "/kayson-figma/icon-02.svg",
    title: "Entre Pop et R&B",
    text: "Son univers musical mêle mélodies modernes, émotions sincères et influences R&B contemporaines.",
  },
  {
    icon: "/kayson-figma/icon-03.svg",
    title: "Une vision artistique complète",
    text: "De la musique aux clips vidéo, en passant par les visuels et les contenus digitaux, chaque détail participe à la construction de son identité artistique.",
  },
  {
    icon: "/kayson-figma/icon-04.svg",
    title: "Une audience en pleine croissance",
    text: "En seulement quelques années, Kayson a réuni une communauté de plus de 115 000 abonnés sur les réseaux sociaux et cumule plus de 10 millions de streams.",
  },
];

const releases = [
  {
    image: "https://cdn-images.dzcdn.net/images/cover/fd7f5102b3b75edce61703bd174dacf7/1000x1000-000000-80-0-0.jpg",
    title: "Pas beau",
    meta: "Single • 2026",
    href: "https://open.spotify.com/album/2u2uSMawqcAQEr6URVDRS9",
  },
  {
    image: "https://cdn-images.dzcdn.net/images/cover/846e0097916851884a99fd1f6ee5f39d/1000x1000-000000-80-0-0.jpg",
    title: "Atterrissage",
    meta: "Single • 2026",
    href: "https://open.spotify.com/album/7g6AVJgxwQW3cdAbotto85",
  },
  {
    image: "https://cdn-images.dzcdn.net/images/cover/b11a4d02bee9483b6fa390c8f4825959/1000x1000-000000-80-0-0.jpg",
    title: "Pansement",
    meta: "Single • 2026",
    href: "https://open.spotify.com/album/3s41wroQd7xkpxlE0PX31V",
  },
  {
    image: "https://cdn-images.dzcdn.net/images/cover/3eff0b5798b25ffcd2e9ae6834429ec0/1000x1000-000000-80-0-0.jpg",
    title: "Amsterdam",
    meta: "Single • 2026",
    href: "https://open.spotify.com/album/1gvxbyeFkbMMIVofPSYzag",
  },
  {
    image: "https://cdn-images.dzcdn.net/images/cover/82fd7f0271d14e752a3376f443e516e2/1000x1000-000000-80-0-0.jpg",
    title: "Phénomène",
    meta: "Single • 2026",
    href: "https://open.spotify.com/album/1mtW5VtQWPS3RCse31ZlwO",
  },
  {
    image: "/kayson-figma/cover-01.jpg",
    title: "Pleine lune",
    meta: "Single • 2026",
    href: "https://open.spotify.com/album/7aUwZPIjbAuB82uxwgApvf",
  },
  {
    image: "/kayson-figma/cover-02.jpg",
    title: "Minuit 22",
    meta: "Single • 2026",
    href: "https://open.spotify.com/intl-fr/album/0UvGuCQXywa02WbKSF75Bf?si=y-MsXJqOSbGA4hzqfmSXGw",
  },
  {
    image: "/kayson-figma/cover-03.jpg",
    title: "Bébé n'est plus là",
    meta: "Single • 2026",
    href: "https://open.spotify.com/album/4JOSOSHeTQp7ATJexOQjqN",
  },
  {
    image: "/kayson-figma/cover-04.jpg",
    title: "Prémices",
    meta: "EP • 2026",
    href: "https://open.spotify.com/album/6hwS0ctMsYZq5qQBCQdurq",
  },
  {
    image: "/kayson-figma/cover-05.jpg",
    title: "Nova",
    meta: "EP • 2025",
    href: "https://open.spotify.com/album/7qJifpjjhoJP0MQHLv2Xig",
  },
  {
    image: "/kayson-figma/cover-06.jpg",
    title: "Larmes",
    meta: "EP • 2025",
    href: "https://open.spotify.com/album/1BaRsxauV9Er0NxqZuaNHl",
  },
  {
    image: "/kayson-figma/cover-07.jpg",
    title: "Roméo",
    meta: "Single • 2025",
    href: "https://open.spotify.com/track/2Vhh2lvAF58n4fEyDAO2SJ",
  },
  {
    image: "/kayson-figma/cover-08.jpg",
    title: "Perdre la raison",
    meta: "Single • 2025",
    href: "https://open.spotify.com/track/4WxlIblWsCcsj62LJhk61X",
  },
  {
    image: "/kayson-figma/cover-09.jpg",
    title: "Que Du Love",
    meta: "EP • 2024",
    href: "https://open.spotify.com/album/2eHM9T9rqHFySLVxXsX0MW",
  },
  {
    image: "/kayson-figma/cover-10.jpg",
    title: "Solo",
    meta: "Single • 2024",
    href: "https://open.spotify.com/track/28MjhAwmQVluwRu4DyMqdC",
  },
  {
    image: "/kayson-figma/cover-11.jpg",
    title: "J'avoue",
    meta: "Single • 2024",
    href: "https://open.spotify.com/track/3hwZd2WwGIz282FQNTTH7R",
  },
  {
    image: "/kayson-figma/cover-12.jpg",
    title: "C'est toi",
    meta: "Single • 2024",
    href: "https://open.spotify.com/track/2IAI1251PvCRoilVJrjfUQ",
  },
];

function ReleaseContent({ release }: { release: (typeof releases)[number] }) {
  return (
    <>
      <ArtworkHover className="group relative aspect-square overflow-hidden rounded-[18px] md:rounded-[30px]">
        <Image
          className="object-cover transition-[filter,transform] duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.025] group-hover:brightness-[1.05]"
          src={release.image}
          alt={`Pochette ${release.title}`}
          fill
          sizes="(min-width: 768px) 205px, 50vw"
        />
      </ArtworkHover>
      <h3 className="mt-4 font-serif text-[25px] leading-[0.9] tracking-[-0.75px] text-black md:text-[32px] md:tracking-[-0.96px]">
        {release.title}
      </h3>
      <p className="font-serif text-[19px] leading-[0.9] tracking-[-0.57px] text-black md:text-[24px] md:tracking-[-0.96px]">
        {release.meta}
      </p>
    </>
  );
}

function ListenButton({
  children,
  variant = "dark",
}: {
  children: string;
  variant?: "dark" | "soft";
}) {
  return (
    <a
      className={`inline-flex items-center justify-center rounded-full px-[22px] py-[14px] text-center text-[14px] font-bold leading-[1.4] tracking-[-0.35px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black ${
        variant === "dark" ? "bg-black text-white" : "bg-[var(--accent-soft)] text-black"
      }`}
      href={listeningUrl}
      target="_blank"
      rel="noreferrer"
    >
      {children}
    </a>
  );
}

function ImageBlock({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  return (
    <ArtworkHover className={`gsap-image-reveal group relative overflow-hidden rounded-[30px] ${className}`}>
      <Image
        className="kayson-large-image object-cover"
        src={src}
        alt={alt}
        fill
        sizes="(min-width: 768px) 50vw, 100vw"
      />
    </ArtworkHover>
  );
}

export function HeroSection() {
  return (
    <section className="site-container pb-[48px] md:pb-[105px]">
      <Reveal y={24}>
        <h1 className="gsap-hero-title text-center font-serif text-[82px] leading-[0.9] tracking-[-3.4px] text-black sm:text-[118px] md:text-[160px] md:tracking-[-6.8px]">
          KAYSON
        </h1>
      </Reveal>
      <div className="mt-[60px]">
        <ImageBlock
          src="/kayson-figma/hero-image.jpg"
          alt="Kayson dans un paysage brumeux"
          className="gsap-hero-image h-[420px] md:h-[620px]"
        />
      </div>
    </section>
  );
}

export function AboutSection() {
  return (
    <section
      id="artiste"
      className="site-container grid gap-5 border-t border-[var(--divider)] pb-[80px] pt-[60px] md:grid-cols-[626px_minmax(0,1fr)] md:pb-4"
    >
      <Reveal className="flex flex-col items-start md:h-full md:pb-20">
        <div className="max-w-[552px] md:pr-20">
          <h2 className="font-serif text-[46px] leading-[0.9] tracking-[-1.38px] text-black md:text-[60px] md:tracking-[-1.8px]">
            Qui est Kayson ?
          </h2>
          <div className="mt-10 max-w-[461px] space-y-0 text-[16px] leading-[1.4] tracking-[-0.08px] text-[#1a1a1a] md:text-[20px] md:tracking-[-0.1px]">
            <p>
              Originaire de Chartres, Kayson est un auteur-compositeur-interprète indépendant
              qui construit son univers de A à Z depuis 2023. Écriture, composition, production, mixage, réalisation
              vidéo : chaque création est imaginée et réalisée depuis son home studio.
            </p>
            <p>
              Entre pop moderne et influences R&B, sa musique raconte les relations, les
              sentiments et les moments qui marquent une vie. Des mélodies sincères, des
              productions actuelles et une identité artistique entièrement façonnée par
              l&apos;artiste lui-même.
            </p>
            <p>
              Après plus de 10 millions de streams cumulés et une communauté sur les réseaux
              sociaux, Kayson poursuit son évolution avec de nouveaux projets et une ambition
              simple : créer une musique authentique qui parle à ceux qui l&apos;écoutent.
            </p>
          </div>
        </div>
        <div className="mt-10 md:mt-auto">
          <ListenButton>ÉCOUTE ICI</ListenButton>
        </div>
      </Reveal>

      <ImageBlock
        src="/kayson-figma/about-image.jpg"
        alt="Portrait de Kayson"
        className="h-[460px] md:h-[711px]"
      />
    </section>
  );
}

export function UniverseSection() {
  return (
    <section id="univers" className="site-container pb-[80px] md:pb-[120px]">
      <Reveal className="border-t border-[var(--divider)] pb-[40px] pt-[17px] md:pb-[86px]">
        <p className="font-mono text-[12px] leading-[1.4] tracking-[-0.12px] text-[var(--caption)]">
          Univers
        </p>
        <h2 className="mt-[50px] font-serif text-[46px] leading-[0.9] tracking-[-1.38px] text-black md:text-[60px] md:tracking-[-1.8px]">
          SON UNIVERS
        </h2>
      </Reveal>

      <StaggerContainer className="grid gap-5 md:grid-cols-4">
        {universeItems.map((item) => (
          <StaggerItem
            as="article"
            className="border-t border-[var(--divider)] py-10 pr-5"
            key={item.title}
          >
            <Image
              className="h-6 w-6"
              src={item.icon}
              width={24}
              height={24}
              alt=""
              aria-hidden="true"
            />
            <h3 className="mt-6 font-serif text-[24px] leading-none tracking-[-0.72px] text-black">
              {item.title}
            </h3>
            <p className="mt-5 text-[15px] leading-[1.4] tracking-[-0.075px] text-[var(--muted)]">
              {item.text}
            </p>
          </StaggerItem>
        ))}
      </StaggerContainer>

      <div className="mt-10 md:mt-20">
        <ImageBlock
          src="/kayson-figma/universe-hero.jpg"
          alt="Kayson en studio, éclairage rouge et bleu"
          className="h-[440px] md:h-[620px]"
        />
      </div>
    </section>
  );
}

export function QuoteSection() {
  return (
    <section className="site-container grid gap-10 pb-[80px] md:grid-cols-2 md:gap-5 md:pb-[120px]">
      <ImageBlock
        src="/kayson-figma/quote-image.jpg"
        alt="Kayson de profil en extérieur"
        className="aspect-[550/624]"
      />
      <Reveal className="flex border-t border-[var(--divider)] md:pl-[50px]" delay={0.1}>
        <blockquote className="flex min-h-[360px] flex-col justify-center gap-[50px] md:min-h-full">
          <p className="font-serif text-[34px] leading-none tracking-[-1.36px] text-black md:text-[40px] md:tracking-[-1.6px]">
            « Je ne cherche pas seulement à faire des chansons. Je veux créer des morceaux
            dans lesquels chacun peut retrouver une partie de son histoire. »
          </p>
          <cite className="not-italic text-[20px] leading-[1.4] tracking-[-0.1px] text-black">
            Kayson
          </cite>
        </blockquote>
      </Reveal>
    </section>
  );
}

export function DiscographySection() {
  return (
    <section id="discographie" className="site-container pb-[80px] md:pb-[120px]">
      <Reveal className="flex flex-col gap-8 border-t border-[var(--divider)] pt-20 md:flex-row md:items-start md:justify-between">
        <h2 className="font-serif text-[46px] leading-[0.9] tracking-[-1.38px] text-black md:text-[60px] md:tracking-[-1.8px]">
          DISCOGRAPHIE :
        </h2>
        <ListenButton>Écoute ici</ListenButton>
      </Reveal>

      <StaggerContainer className="mt-[34px] grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-5 md:gap-x-[43px] md:gap-y-[62px]">
        {releases.map((release) => (
          <StaggerItem key={release.title}>
            {release.href ? (
              <a
                aria-label={`Écouter ${release.title} sur Spotify`}
                className="block text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
                href={release.href}
                target="_blank"
                rel="noreferrer"
              >
                <ReleaseContent release={release} />
              </a>
            ) : (
              <div className="block text-black">
                <ReleaseContent release={release} />
              </div>
            )}
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  );
}

export function PressSection() {
  return (
    <section id="presse" className="site-container pb-[80px] md:pb-[120px]">
      <Reveal className="border-t border-[var(--divider)] pb-[40px] pt-[17px] md:pb-[60px]">
        <p className="font-mono text-[12px] leading-[1.4] tracking-[-0.12px] text-[var(--caption)]">
          Presse
        </p>
        <h2 className="mt-[50px] font-serif text-[46px] leading-[0.9] tracking-[-1.38px] text-black md:text-[60px] md:tracking-[-1.8px]">
          ILS EN PARLENT
        </h2>
      </Reveal>

      <StaggerContainer className="grid gap-5 md:grid-cols-3">
        {pressArticles.map((article) => (
          <StaggerItem
            as="article"
            className="border-t border-[var(--divider)] py-10 pr-5"
            key={article.url}
          >
            <p className="font-mono text-[12px] leading-[1.4] tracking-[-0.12px] text-[var(--caption)]">
              {article.outlet} · <time dateTime={article.date}>{article.label}</time>
            </p>
            <h3 className="mt-6 font-serif text-[24px] leading-none tracking-[-0.72px] text-black">
              <a href={article.url} target="_blank" rel="noreferrer" className="hover:underline">
                {article.title}
              </a>
            </h3>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  );
}

export function ContactSection() {
  return (
    <section
      id="contact"
      className="site-container border-t border-[var(--divider)] px-4 py-[100px] text-center md:px-20 md:py-[120px] lg:px-[300px]"
    >
      <Reveal>
        <h2 className="font-serif text-[46px] leading-[0.9] tracking-[-1.38px] text-black md:text-[60px] md:tracking-[-1.8px]">
          Contact
        </h2>
        <div className="mt-10 text-center text-[15px] leading-[1.4] tracking-[-0.075px] text-[var(--muted)]">
          <p className="text-[16px] tracking-[-0.08px]">Mail :</p>
          <a href="mailto:Kayson.management@gmail.com">Kayson.management@gmail.com</a>
        </div>
        <div className="mt-10 flex items-center justify-center gap-[27px] text-[14px] font-bold tracking-[-0.35px] text-black">
          <a href="https://www.instagram.com/kayson.csx/" target="_blank" rel="noreferrer">
            INSTAGRAM
          </a>
          <a href="https://www.tiktok.com/@kayson_off" target="_blank" rel="noreferrer">
            TIKTOK
          </a>
          <a href="https://www.youtube.com/@Kayson-" target="_blank" rel="noreferrer">
            YOUTUBE
          </a>
        </div>
      </Reveal>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="site-container border-t border-[var(--divider)] pb-5 pt-10">
      <div className="flex items-end justify-between gap-8 font-mono text-[12px] leading-[1.4] tracking-[-0.12px] text-[var(--caption)]">
        <p>© Kayson.</p>
        <p>Tous droits réservés</p>
      </div>
    </footer>
  );
}
