import type { MetadataRoute } from "next";
import { SITE_URL, routes } from "@/lib/site";

// Igual que legacy/robots.txt, con las rutas nuevas. Academy y Match siguen ocultas
// (noindex en sus páginas y fuera del sitemap), pero no se bloquean para que Google vea el noindex.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [routes.favoritos, "/api/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
