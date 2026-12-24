import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Chapitre01 } from "@/components/studio/chapitre01/Chapitre01";
import { Chapitre02 } from "@/components/studio/chapitre02/Chapitre02";
import { Chapitre03 } from "@/components/studio/chapitre03/Chapitre03";
import { Chapitre04 } from "@/components/studio/chapitre04/Chapitre04";
import { Chapitre05 } from "@/components/studio/chapitre05/Chapitre05";
import { Chapitre06 } from "@/components/studio/chapitre06/Chapitre06";
import { Chapitre07 } from "@/components/studio/chapitre07/Chapitre07";
import { Chapitre08 } from "@/components/studio/chapitre08/Chapitre08";
import { Chapitre09 } from "@/components/studio/chapitre09/Chapitre09";
import { Chapitre10 } from "@/components/studio/chapitre10/Chapitre10";
import { Chapitre12 } from "@/components/studio/chapitre12/Chapitre12";
import { StudioPlaceholder } from "@/components/studio/StudioPlaceholder";
import { chapitre01, chapitre02, chapitre03, chapitre04, chapitre05, chapitre06, chapitre07, chapitre08, chapitre09, chapitre10, chapitre12, getStudioEntry, studioEntries } from "@/data/studio";

// Seules les pages 01 à 10 et 12 existent ; toute autre adresse renvoie une 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return studioEntries.map((entry) => ({ id: entry.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const open = [chapitre01, chapitre02, chapitre03, chapitre04, chapitre05, chapitre06, chapitre07, chapitre08, chapitre09, chapitre10, chapitre12].find((entry) => entry.id === id);
  if (open) return { title: `${open.title} (${open.label})` };
  const entry = getStudioEntry(id);
  return { title: entry ? entry.label : "Studio" };
}

export default async function StudioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (id === chapitre01.id) return <Chapitre01 entry={chapitre01} />;
  if (id === chapitre02.id) return <Chapitre02 entry={chapitre02} />;
  if (id === chapitre03.id) return <Chapitre03 entry={chapitre03} />;
  if (id === chapitre04.id) return <Chapitre04 entry={chapitre04} />;
  if (id === chapitre05.id) return <Chapitre05 entry={chapitre05} />;
  if (id === chapitre06.id) return <Chapitre06 entry={chapitre06} />;
  if (id === chapitre07.id) return <Chapitre07 entry={chapitre07} />;
  if (id === chapitre08.id) return <Chapitre08 entry={chapitre08} />;
  if (id === chapitre09.id) return <Chapitre09 entry={chapitre09} />;
  if (id === chapitre10.id) return <Chapitre10 entry={chapitre10} />;
  if (id === chapitre12.id) return <Chapitre12 entry={chapitre12} />;
  const entry = getStudioEntry(id);
  if (!entry) notFound();
  return <StudioPlaceholder entry={entry} />;
}
