import type { Metadata } from "next";
import { getCatalog } from "@/lib/properties/server";
import { routes, site } from "@/lib/site";
import { EjecutivosClient } from "./_components/EjecutivosClient";
import { portfolioFor, type Portfolio } from "./_components/portfolio";
import { TEAM } from "./_components/team";

const title = `Nuestros Ejecutivos — Especialistas en Propiedades de Lujo — ${site.name}`;
const description =
  "Conoce al equipo de ejecutivos de The Living Co.: especialistas en propiedades de lujo que te acompañan en todo el proceso de compra, venta o arriendo.";

// Se regenera para reflejar los cambios de Asset.
export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: routes.ejecutivos },
  openGraph: {
    siteName: site.name,
    locale: "es_CL",
    type: "website",
    url: routes.ejecutivos,
    title,
    description,
    images: [site.ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [site.ogImage],
  },
};

export default async function EjecutivosPage() {
  // Cartera de cada broker a partir del catálogo (sólo las tarjetas que se muestran).
  const all = await getCatalog();
  const portfolios: Record<string, Portfolio> = Object.fromEntries(
    TEAM.filter((m) => m.portfolio).map((m) => [m.id, portfolioFor(m, all)]),
  );
  return <EjecutivosClient portfolios={portfolios} />;
}
