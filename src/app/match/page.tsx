import type { Metadata } from "next";
import { routes } from "@/lib/site";
import { MatchClient } from "./_components/MatchClient";

export const metadata: Metadata = {
  title: { absolute: "Match — Encuentra tu propiedad ideal | The Living Co." },
  description:
    "Responde un breve cuestionario y descubre, tipo match, las propiedades de lujo de The Living Co. que mejor se ajustan a ti. Guarda tus favoritas o pásalas.",
  alternates: { canonical: routes.match },
  // Oculta como en el sitio anterior (fuera del menú y del sitemap).
  robots: { index: false, follow: true },
};

/** /match — cuestionario + mazo para deslizar. El catálogo se carga sólo al terminar el cuestionario. */
export default function MatchPage() {
  return (
    <main className="bg-coal">
      <MatchClient />
    </main>
  );
}
