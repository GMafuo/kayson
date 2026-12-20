// Pages "Studio" accessibles uniquement via les QR codes du livre.
// Elles ne sont liées nulle part sur le site et ne sont pas indexées (noindex).
// Ne jamais renommer ces identifiants : ils sont imprimés dans les QR codes.

export type StudioEntry = {
  id: string;
  label: string;
  background: string;
  foreground: string;
};

export const studioEntries: StudioEntry[] = [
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
  label: "Making-of",
  background: "#C94E00",
  foreground: "#FFFCF4",
};

export function getStudioEntry(id: string) {
  return studioEntries.find((entry) => entry.id === id);
}
