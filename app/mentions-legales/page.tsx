import type { Metadata } from "next";
import { ContactFooter } from "@/components/home/HomeSections";
import { Shell } from "@/components/home/Shell";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Mentions légales du site Kayson.",
  alternates: { canonical: "/mentions-legales" },
};

export default function MentionsLegalesPage() {
  return (
    <Shell>
      <section className="k-legal">
        <h1>Mentions légales</h1>
        <h2>Éditeur</h2>
        <p>
          Ce site est édité par Kayson, artiste indépendant. Contact :{" "}
          <a href="mailto:Kayson.management@gmail.com">Kayson.management@gmail.com</a>.
        </p>
        <h2>Hébergeur</h2>
        <p>Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis.</p>
        <h2>Droits</h2>
        <p>
          Les musiques, images et textes de ce site sont protégés et ne peuvent pas être réutilisés sans autorisation.
        </p>
      </section>
      <ContactFooter />
    </Shell>
  );
}
