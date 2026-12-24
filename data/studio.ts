// Pages "Studio" accessibles uniquement via les QR codes du livre.
// Elles ne sont liées nulle part sur le site et ne sont pas indexées (noindex).
// Ne jamais renommer ces identifiants : ils sont imprimés dans les QR codes.

export type StudioVideo =
  // Vidéo YouTube (publique ou non répertoriée) : l'identifiant après "v=".
  | { youtube: string; vertical?: boolean }
  // Fichier vidéo hébergé : adresse du .mp4 et image d'attente.
  | { src: string; poster?: string; vertical?: boolean };

export type StudioEntry = {
  id: string;
  /** Adresse imprimée dans le QR code. */
  path: string;
  label: string;
  title: string;
  /** Page du livre où se trouve le QR code. */
  bookPage: number;
  /** Couleurs du chapitre : fond, texte, accent. */
  background: string;
  foreground: string;
  accent: string;
  lyric?: string;
  videoTitle: string;
  /** Laisser à null tant que la vidéo n'est pas prête. */
  video: StudioVideo | null;
  /** Lien d'écoute, seulement si le titre est déjà sorti. */
  listen?: string;
};

export const chapitre03: StudioEntry = {
  id: "03",
  path: "/studio/03",
  label: "Studio 03",
  title: "Poum Poum",
  bookPage: 27,
  background: "#bd2953",
  foreground: "#fff5f5",
  accent: "#2f2b7c",
  videoTitle: "Comment j'ai créé le son",
  video: null,
  // À la sortie du titre, ajouter ici `listen: "https://open.spotify.com/…"` : le bouton « Écouter Poum Poum » apparaît alors.
};

export const chapitre04: StudioEntry = {
  id: "04",
  path: "/studio/04",
  label: "Studio 04",
  title: "Amsterdam",
  bookPage: 32,
  background: "#4f4d22",
  foreground: "#f4f3ea",
  accent: "#ec9050",
  videoTitle: "Comment j'ai créé le son",
  video: null,
  listen: "https://open.spotify.com/album/1gvxbyeFkbMMIVofPSYzag",
};

export const chapitre05: StudioEntry = {
  id: "05",
  path: "/studio/05",
  label: "Studio 05",
  title: "Dis-moi tout",
  bookPage: 39,
  background: "#2d2770",
  foreground: "#f3f1fb",
  accent: "#bdb7ee",
  videoTitle: "Comment j'ai créé le son",
  video: null,
  // À la sortie du titre, ajouter ici `listen: "https://open.spotify.com/…"` : le bouton « Écouter Dis-moi tout » apparaît alors.
};

export const chapitre06: StudioEntry = {
  id: "06",
  path: "/studio/06",
  label: "Studio 06",
  title: "Rooftop",
  bookPage: 45,
  background: "#0b0a0a",
  foreground: "#f2efeb",
  accent: "#b3263a",
  videoTitle: "Comment j'ai créé le son",
  video: null,
};

export const chapitre07: StudioEntry = {
  id: "07",
  path: "/studio/07",
  label: "Studio 07",
  title: "Atterrissage",
  bookPage: 51,
  background: "#2d4796",
  foreground: "#f4f5ff",
  accent: "#f3f4b0",
  videoTitle: "Comment j'ai créé le son",
  video: null,
  listen: "https://open.spotify.com/album/7g6AVJgxwQW3cdAbotto85",
};

export const chapitre08: StudioEntry = {
  id: "08",
  path: "/studio/08",
  label: "Studio 08",
  title: "Rouge",
  bookPage: 57,
  background: "#8c1c18",
  foreground: "#fbf1ee",
  accent: "#f0b7ad",
  videoTitle: "Comment j'ai créé le son",
  video: null,
};

export const chapitre09: StudioEntry = {
  id: "09",
  path: "/studio/09",
  label: "Studio 09",
  title: "Argentique",
  bookPage: 63,
  background: "#dfa3c5",
  foreground: "#2a1420",
  accent: "#fff7fa",
  videoTitle: "Comment j'ai créé le son",
  video: null,
};

export const chapitre10: StudioEntry = {
  id: "10",
  path: "/studio/10",
  label: "Studio 10",
  title: "Pas beau",
  bookPage: 66,
  background: "#ba9c47",
  foreground: "#1c1a08",
  accent: "#ffffff",
  videoTitle: "Comment j'ai créé le son",
  video: null,
  listen: "https://open.spotify.com/album/2u2uSMawqcAQEr6URVDRS9",
};

export const chapitre12: StudioEntry = {
  id: "12",
  path: "/studio/12",
  label: "Studio 12",
  title: "Mosaïque",
  bookPage: 72,
  background: "#fffaf0",
  foreground: "#15120e",
  accent: "#e2511b",
  videoTitle: "Les coulisses du livre",
  video: null,
};

/** Page en attente : « Bientôt disponible ». */
export type PlaceholderEntry = {
  id: string;
  label: string;
  background: string;
  foreground: string;
};

export const studioEntries: PlaceholderEntry[] = [
  { id: "01", label: "Studio 01", background: "#582A1A", foreground: "#FFFCF4" },
  { id: "02", label: "Studio 02", background: "#CE510E", foreground: "#FFFCF4" },
  { id: "03", label: "Studio 03", background: "#C82959", foreground: "#FFFCF4" },
  { id: "04", label: "Studio 04", background: "#555228", foreground: "#FFFCF4" },
  { id: "05", label: "Studio 05", background: "#312A74", foreground: "#FFFCF4" },
  { id: "06", label: "Studio 06", background: "#181617", foreground: "#FFFCF4" },
  { id: "07", label: "Studio 07", background: "#1E3CFF", foreground: "#FFFCF4" },
  { id: "08", label: "Studio 08", background: "#A31B19", foreground: "#FFFCF4" },
  { id: "09", label: "Studio 09", background: "#FEBBD9", foreground: "#2A1A20" },
  { id: "10", label: "Studio 10", background: "#E5E000", foreground: "#1A1A1A" },
  { id: "12", label: "Studio 12", background: "#FFFCF4", foreground: "#1A1A1A" },
];

export const coverEntry: StudioEntry = {
  id: "cover",
  path: "/cover",
  label: "Coulisses",
  title: "Cover",
  bookPage: 68,
  background: "#c94f17",
  foreground: "#140a05",
  accent: "#fff6ec",
  videoTitle: "Comment j'ai créé la cover",
  video: null,
};

export function getStudioEntry(id: string) {
  return studioEntries.find((entry) => entry.id === id);
}

/** Chapitres ouverts aux lecteurs. */
export const chapitre01: StudioEntry = {
  id: "01",
  path: "/studio/01",
  label: "Studio 01",
  title: "Ne t'inquiète pas",
  bookPage: 15,
  background: "#3a170d",
  foreground: "#f3efe9",
  accent: "#c9c3bc",
  videoTitle: "Comment j'ai créé le son",
  video: null,
};

export const chapitre02: StudioEntry = {
  id: "02",
  path: "/studio/02",
  label: "Studio 02",
  title: "Pansement",
  bookPage: 21,
  background: "#c8500f",
  foreground: "#fffaf2",
  accent: "#1c0f08",
  videoTitle: "Comment j'ai créé le son",
  video: null,
  listen: "https://open.spotify.com/album/3s41wroQd7xkpxlE0PX31V",
};
