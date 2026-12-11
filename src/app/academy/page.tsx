import type { Metadata } from "next";
import { routes, site } from "@/lib/site";
import { AcademyLanding } from "./_components/AcademyLanding";

// Página oculta: fuera del menú y del sitemap, y con noindex (igual que legacy/Academy.html).
const title = "The Living Academy — Academia de Corretaje de Propiedades High Ticket";
const description =
  "The Living Academy: aprende a vender propiedades de alto valor en Chile con la metodología The Living. Primera tanda de solo 10 cupos. Postula a la lista previa.";
const ogImage = "/uploads/academy/hero-casa-lujo.jpg";

export const metadata: Metadata = {
  title: { absolute: `${title} — ${site.name}` },
  description,
  robots: { index: false, follow: false },
  alternates: { canonical: routes.academy },
  openGraph: {
    siteName: site.name,
    locale: "es_CL",
    type: "website",
    url: routes.academy,
    title,
    description:
      "Aprende a vender propiedades de alto valor en Chile con la metodología The Living. Postula a la lista previa.",
    images: [ogImage],
  },
  twitter: { card: "summary_large_image", title, images: [ogImage] },
};

/** Animaciones propias de la landing (no existen en el tema global). */
const keyframes = `
@keyframes academy-pulse{0%{box-shadow:0 0 0 0 rgba(201,169,110,.6)}70%{box-shadow:0 0 0 10px rgba(201,169,110,0)}100%{box-shadow:0 0 0 0 rgba(201,169,110,0)}}
@keyframes academy-pick-glow{0%,100%{box-shadow:0 12px 34px rgba(0,0,0,.35),0 0 0 0 rgba(201,169,110,0)}50%{box-shadow:0 12px 34px rgba(0,0,0,.35),0 0 0 7px rgba(201,169,110,.28)}}
@keyframes academy-bajar{0%,100%{transform:translateY(0)}50%{transform:translateY(6px)}}
@keyframes academy-fade-x{from{opacity:0;transform:translateX(12px)}to{opacity:1;transform:none}}
@keyframes academy-spark{0%{opacity:0;transform:translate(0,0) scale(.4)}20%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1)}}
@keyframes academy-draw{to{stroke-dashoffset:0}}
@keyframes academy-nudge{0%,80%,100%{transform:none}86%{transform:translateY(-3px)}92%{transform:translateY(0)}}
`;

export default function AcademyPage() {
  return (
    <main>
      <style>{keyframes}</style>
      <AcademyLanding />
    </main>
  );
}
