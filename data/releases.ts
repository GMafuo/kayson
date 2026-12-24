export type Release = {
  title: string;
  kind: "Single" | "EP" | "Album";
  /** Date de sortie, AAAA-MM-JJ */
  date: string;
  image: string;
  href: string;
  /** Artiste invité */
  guest?: string;
};

const deezer = (id: string) =>
  `https://cdn-images.dzcdn.net/images/cover/${id}/1000x1000-000000-80-0-0.jpg`;
const album = (id: string) => `https://open.spotify.com/album/${id}`;
const track = (id: string) => `https://open.spotify.com/track/${id}`;

export const yearOf = (release: Release) => release.date.slice(0, 4);

/** « 11 décembre 2026 » */
export const longDate = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// De la plus récente à la plus ancienne. Une nouvelle sortie s'ajoute en haut.
export const releases: Release[] = [
  { title: "Pas beau", kind: "Single", date: "2026-12-11", image: deezer("fd7f5102b3b75edce61703bd174dacf7"), href: album("2u2uSMawqcAQEr6URVDRS9") },
  { title: "Atterrissage", kind: "Single", date: "2026-11-18", image: deezer("846e0097916851884a99fd1f6ee5f39d"), href: album("7g6AVJgxwQW3cdAbotto85") },
  { title: "Pansement", kind: "Single", date: "2026-10-14", image: deezer("b11a4d02bee9483b6fa390c8f4825959"), href: album("3s41wroQd7xkpxlE0PX31V") },
  { title: "Amsterdam", kind: "Single", date: "2026-09-09", image: deezer("3eff0b5798b25ffcd2e9ae6834429ec0"), href: album("1gvxbyeFkbMMIVofPSYzag") },
  { title: "Phénomène", kind: "Single", date: "2026-08-13", image: deezer("82fd7f0271d14e752a3376f443e516e2"), href: album("1mtW5VtQWPS3RCse31ZlwO") },
  { title: "Pleine lune", kind: "Single", date: "2026-07-08", image: "/kayson-figma/cover-01.jpg", href: album("7aUwZPIjbAuB82uxwgApvf") },
  { title: "Minuit 22", kind: "Single", date: "2026-06-24", image: "/kayson-figma/cover-02.jpg", href: album("0UvGuCQXywa02WbKSF75Bf") },
  { title: "Bébé n'est plus là", kind: "Single", date: "2026-06-03", image: "/kayson-figma/cover-03.jpg", href: album("4JOSOSHeTQp7ATJexOQjqN") },
  { title: "Prémices", kind: "Album", date: "2026-03-27", image: "/kayson-figma/cover-04.jpg", href: album("6hwS0ctMsYZq5qQBCQdurq") },
  { title: "Nova", kind: "Album", date: "2025-12-05", image: "/kayson-figma/cover-05.jpg", href: album("7qJifpjjhoJP0MQHLv2Xig") },
  { title: "Larmes", kind: "Single", date: "2025-09-23", image: deezer("c767b55f16770194ebdb198db9ea6c10"), href: album("1BaRsxauV9Er0NxqZuaNHl") },
  { title: "Roméo", kind: "Single", date: "2025-07-23", image: "/kayson-figma/cover-07.jpg", href: track("2Vhh2lvAF58n4fEyDAO2SJ") },
  { title: "Perdre la raison", kind: "Single", date: "2025-06-04", image: "/kayson-figma/cover-08.jpg", href: track("4WxlIblWsCcsj62LJhk61X") },
  { title: "Que Du Love", kind: "Album", date: "2024-11-29", image: "/kayson-figma/cover-09.jpg", href: album("2eHM9T9rqHFySLVxXsX0MW") },
  { title: "Solo", kind: "Single", date: "2024-09-05", image: "/kayson-figma/cover-10.jpg", href: track("28MjhAwmQVluwRu4DyMqdC") },
  { title: "J'avoue", kind: "Single", date: "2024-07-26", image: "/kayson-figma/cover-11.jpg", href: track("3hwZd2WwGIz282FQNTTH7R") },
  { title: "C'est toi", kind: "Single", date: "2024-06-28", image: "/kayson-figma/cover-12.jpg", href: track("2IAI1251PvCRoilVJrjfUQ") },
];

// Les débuts : affichés seulement sur la page Musique, avec un lien vers Deezer.
export const firstReleases: Release[] = [
  { title: "Ça ira", kind: "Single", date: "2024-05-17", image: deezer("e1fa04f5fcb807d777e9fe2650eff0f4"), href: "https://www.deezer.com/album/579520871", guest: "Flora" },
  { title: "Pyar", kind: "Album", date: "2024-04-05", image: deezer("8dfbfdd91f7e1d6854c5e7495d8cffec"), href: "https://www.deezer.com/album/558714082" },
  { title: "Juste pour une vie", kind: "Single", date: "2024-01-05", image: deezer("d5ef13c3eba3b948ce495f7f36185a1d"), href: "https://www.deezer.com/album/527830682" },
  { title: "Quoi de neuf", kind: "EP", date: "2023-11-17", image: deezer("6e925762d4428571c45645b20058ce45"), href: "https://www.deezer.com/album/507568521" },
  { title: "Promesses", kind: "Single", date: "2023-10-13", image: deezer("2fcca97c6b9f99d5c3e81fd21768b248"), href: "https://www.deezer.com/album/495161341" },
  { title: "Omnisa", kind: "Album", date: "2023-09-15", image: deezer("1764c76cab71a70ac44074e9415bbc6a"), href: "https://www.deezer.com/album/481793165" },
  { title: "L'avenir", kind: "Single", date: "2023-06-17", image: deezer("685957498a1fc613a5619a69113f0da0"), href: "https://www.deezer.com/album/448952105", guest: "Flora" },
  { title: "I Just Wanna Fly", kind: "Single", date: "2023-05-19", image: deezer("f70ca80fd35e068d15680c18094b4d72"), href: "https://www.deezer.com/album/437439567" },
  { title: "La rive", kind: "Single", date: "2023-04-19", image: deezer("d3f7001b7f01be215cbdd9d9fbb8e876"), href: "https://www.deezer.com/album/428954537" },
  { title: "Alors voilà", kind: "Single", date: "2023-02-26", image: deezer("f82b7c1aeeb176166ddeb8720c6e42e3"), href: "https://www.deezer.com/album/407820387", guest: "Flora" },
];
