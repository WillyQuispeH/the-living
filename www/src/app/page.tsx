import type { Metadata } from "next";
import { preload } from "react-dom";
import { getCatalog } from "@/lib/properties/server";
import { SITE_URL, routes, site } from "@/lib/site";
import { CursorAura } from "@/components/layout/CursorAura";
import { ScrollRail } from "@/components/layout/ScrollRail";
import { HomeCatalogProvider } from "./_home/HomeCatalog";
import { Hero } from "./_home/Hero";
import { Locations } from "./_home/Locations";
import { FeaturedProperties } from "./_home/FeaturedProperties";
import { Formula } from "./_home/Formula";
import { Team } from "./_home/Team";
import { Contact } from "./_home/Contact";
import { HomeFx } from "./_home/HomeFx";
import { HERO_VIDEO } from "./_home/content";

const title = "The Living Co. — Propiedades Exclusivas en el Sector Oriente de Santiago";
const description = site.description;

// Se regenera para reflejar los cambios de Asset.
export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: routes.home },
  openGraph: {
    siteName: site.name,
    locale: "es_CL",
    type: "website",
    url: routes.home,
    title,
    description,
    images: [site.ogImage],
  },
  twitter: { card: "summary_large_image", title, description, images: [site.ogImage] },
};

const HOME_URL = `${SITE_URL}/`;

const realEstateAgentLd = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  name: site.name,
  legalName: site.legalName,
  description:
    "Corretaje boutique de propiedades en el sector oriente de Santiago. Compra, venta y arriendo de casas y departamentos exclusivos.",
  url: HOME_URL,
  image: `${SITE_URL}${site.ogImage}`,
  telephone: site.phone,
  email: site.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    addressLocality: site.address.locality,
    addressRegion: site.address.region,
    addressCountry: site.address.country,
  },
  areaServed: ["Las Condes", "Vitacura", "Lo Barnechea", "Providencia", "Zapallar", "Chile"],
  priceRange: "$$$",
};

const webSiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: site.name,
  url: HOME_URL,
  inLanguage: "es-CL",
};

const jsonLd = (data: object) => JSON.stringify(data).replace(/</g, "\\u003c");

export default async function HomePage() {
  // Póster del hero: la descarga parte con el HTML (versión móvil ≤768px).
  preload(HERO_VIDEO.posterMobile, { as: "image", media: "(max-width: 768px)", fetchPriority: "high" });
  preload(HERO_VIDEO.poster, { as: "image", media: "(min-width: 769px)", fetchPriority: "high" });

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(realEstateAgentLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(webSiteLd) }} />
      <HomeCatalogProvider list={await getCatalog()}>
        <Hero />
        <Locations />
        <FeaturedProperties />
        <Formula />
        <Team />
        <Contact />
      </HomeCatalogProvider>
      <CursorAura targetId="inicio" />
      <ScrollRail />
      <HomeFx />
    </main>
  );
}
