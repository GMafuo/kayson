import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StudioPlaceholder } from "@/components/studio/StudioPlaceholder";
import { getStudioEntry, studioEntries } from "@/data/studio";

// Seules les pages 01 à 10 existent ; toute autre adresse renvoie une 404.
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
  const entry = getStudioEntry(id);
  return { title: entry ? entry.label : "Studio" };
}

export default async function StudioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const entry = getStudioEntry(id);
  if (!entry) notFound();
  return <StudioPlaceholder entry={entry} />;
}
