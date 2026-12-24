import type { Metadata } from "next";
import { Suspense } from "react";
import { getCatalog } from "@/lib/properties/server";
import { routes, site } from "@/lib/site";
import { CatalogClient } from "./_components/CatalogClient";
import { CatalogSkeleton } from "./_components/CatalogSkeleton";

const title = "Catálogo de Propiedades de Lujo en Chile — The Living Co.";
const description =
  "Explora casas y departamentos de lujo en venta y arriendo en Las Condes, Vitacura, Lo Barnechea, Zapallar y más. Filtra por comuna, precio y tipo de propiedad.";

// Se regenera para reflejar los cambios de Asset.
export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: routes.catalogo },
  openGraph: {
    siteName: site.name,
    locale: "es_CL",
    type: "website",
    url: routes.catalogo,
    title,
    description,
    images: [site.ogImage],
  },
  twitter: { card: "summary_large_image", title, description, images: [site.ogImage] },
};

/**
 * /catalogo — la página es estática (ISR): los filtros se leen de la URL en el
 * cliente (useSearchParams dentro de <Suspense>), así `?comuna=vitacura&vista=mapa`
 * y los enlaces del sitio anterior siguen funcionando.
 */
export default async function CatalogoPage() {
  return (
    <main>
      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogClient properties={await getCatalog()} />
      </Suspense>
    </main>
  );
}
