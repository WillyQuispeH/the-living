import type { MetadataRoute } from "next";
import { SITE_URL, routes } from "@/lib/site";
import { getArticles } from "@/lib/blog";
import { getCatalog } from "@/lib/properties/server";

// Port de legacy/sitemap.xml a las rutas nuevas, más cada propiedad y cada artículo.
// Fuera del sitemap: /academy y /match (ocultas), /favoritos (privada) y /api.

const url = (path: string) => `${SITE_URL}${path}`;

// Se regenera para incluir los artículos nuevos de Sanity y las propiedades de Asset.
export const revalidate = 300;

// Fuera de la función: si no, cada regeneración marcaría todas las páginas como modificadas.
const now = new Date();

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const published = (await getArticles()).filter((a) => !a.noIndex);

  const pages: MetadataRoute.Sitemap = [
    { url: url(routes.home), lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: url(routes.catalogo), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: url(routes.ofrece), lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: url(routes.comoFunciona), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: url(routes.ejecutivos), lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: url(routes.blog), lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: url(routes.legal), lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];

  const articles: MetadataRoute.Sitemap = published.map((a) => ({
    url: url(routes.articulo(a.slug)),
    lastModified: new Date(a.isoDate),
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  const properties: MetadataRoute.Sitemap = (await getCatalog()).map((p) => ({
    url: url(routes.propiedad(p.id)),
    lastModified: p.updated ? new Date(p.updated) : now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...pages, ...properties, ...articles];
}
