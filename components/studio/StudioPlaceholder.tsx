import type { PlaceholderEntry } from "@/data/studio";

export function StudioPlaceholder({ entry }: { entry: PlaceholderEntry }) {
  return (
    <main
      className="flex min-h-screen flex-col items-center justify-center px-6 text-center"
      style={{ backgroundColor: entry.background, color: entry.foreground }}
    >
      <p className="text-[12px] font-semibold uppercase tracking-[0.3em] opacity-70">
        Kayson
      </p>
      <h1 className="mt-6 font-serif text-[56px] leading-[0.95] md:text-[96px]">
        {entry.label}
      </h1>
      <p className="mt-8 max-w-[420px] text-[15px] leading-[1.7] opacity-80">
        Bientôt disponible.
      </p>
    </main>
  );
}
