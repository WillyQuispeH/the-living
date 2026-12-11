import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import type { Operation, Property } from "@/types/property";
import { SITE_URL, routes, site } from "@/lib/site";
import { getAllPropertyIds, getPropertyById, isValidPropertyId, similarProperties } from "@/lib/properties";
import { regionFull } from "@/lib/properties/asset-build";
import { sectorOf } from "@/lib/sectores";
import { LiveLookup } from "./_components/LiveLookup";
import { PropertyDetail } from "./_components/PropertyDetail";
import { similarRef, toSimilarItems } from "./_components/view-model";

type Props = { params: Promise<{ id: string }> };

// Las fichas del catálogo base se generan en el build. Un id que no está ahí
// puede existir sólo en vivo (Asset): se renderiza bajo demanda y el navegador
// lo busca (ver LiveLookup), como hacía el sitio anterior con cualquier id.
export const dynamicParams = true;

export function generateStaticParams() {
  return getAllPropertyIds().map((id) => ({ id: String(id) }));
}

// ── SEO ─────────────────────────────────────────────────────

function metaDescription(p: Property): string {
  const where = p.comuna && !p.title.includes(p.comuna) ? " en " + p.comuna : "";
  const head =
    `${p.title}${where}, ${p.op ? p.op.toLowerCase() : "venta"} en ${p.price}. ` +
    `${p.beds ? p.beds + " dormitorios, " : ""}${p.baths ? p.baths + " baños. " : ""}` +
    "Propiedad de lujo de The Living Co.";
  const desc = (p.desc && p.desc !== "no disponible" ? p.desc : "").replace(/\s+/g, " ").trim();
  if (!desc) return head;
  const room = 300 - head.length - 1;
  if (room < 40) return head;
  const cut = desc.length > room ? desc.slice(0, room).replace(/\s+\S*$/, "") + "…" : desc;
  return `${head} ${cut}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  if (!isValidPropertyId(id)) return {};
  const p = getPropertyById(id);
  if (!p) {
    // Sólo en vivo (o inexistente): sin indexar hasta que entre al catálogo.
    return { title: "Propiedad", robots: { index: false, follow: true } };
  }
  const title = `${p.title} — ${p.price}`;
  const description = metaDescription(p);
  const url = routes.propiedad(p.id);
  const images = p.imgs.length ? [{ url: p.imgs[0], alt: `${p.title} — The Living Co.` }] : [site.ogImage];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      siteName: site.name,
      locale: "es_CL",
      type: "website",
      url,
      title: `${title} · ${site.name}`,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title: `${title} · ${site.name}`, description, images },
  };
}

/** Código ISO 4217 (la UF es CLF). */
const iso = (c: string | undefined) => (c === "UF" ? "CLF" : c === "USD" ? "USD" : "CLP");

const SCHEMA_TYPE: Record<string, string> = {
  Casa: "SingleFamilyResidence",
  Departamento: "Apartment",
  Parcela: "Place",
  Sitio: "Place",
  Oficina: "Place",
};

function listingJsonLd(p: Property) {
  const url = `${SITE_URL}${routes.propiedad(p.id)}`;
  const ops: Operation[] = p.ops?.length ? p.ops : [p.op];
  const seller = { "@type": "RealEstateAgent", name: site.name, url: `${SITE_URL}/`, telephone: site.phone };
  const offers = ops
    .map((op) => {
      const rentAlt = op === "Arriendo" && ops.includes("Venta");
      const price = rentAlt ? p.priceRentNum : p.priceNum;
      if (!price || price <= 0) return null;
      return {
        "@type": "Offer",
        price,
        priceCurrency: iso(rentAlt ? p.currencyRent : p.currency),
        businessFunction:
          op === "Arriendo" ? "http://purl.org/goodrelations/v1#LeaseOut" : "http://purl.org/goodrelations/v1#Sell",
        availability: "https://schema.org/InStock",
        url,
        seller,
      };
    })
    .filter(Boolean);
  const area = p.areas?.util ?? p.areas?.cons ?? p.areaCons ?? p.areas?.total ?? null;
  const s = sectorOf(p);
  const desc = (p.desc && p.desc !== "no disponible" ? p.desc : "").replace(/\s+/g, " ").trim();
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: p.title,
    description: desc ? desc.slice(0, 500) : metaDescription(p),
    url,
    inLanguage: "es-CL",
    image: p.imgs.slice(0, 6),
    ...(p.updated ? { dateModified: p.updated } : {}),
    offers: offers.length === 1 ? offers[0] : offers,
    about: {
      "@type": SCHEMA_TYPE[String(p.type)] || "Accommodation",
      name: p.title,
      ...(p.beds != null ? { numberOfBedrooms: p.beds, numberOfRooms: p.beds } : {}),
      ...(p.baths != null ? { numberOfBathroomsTotal: p.baths } : {}),
      ...(area ? { floorSize: { "@type": "QuantitativeValue", value: area, unitCode: "MTK" } } : {}),
      address: {
        "@type": "PostalAddress",
        addressLocality: p.comuna,
        ...(p.region ? { addressRegion: regionFull(p.region) } : {}),
        addressCountry: "CL",
      },
      ...(s ? { containedInPlace: { "@type": "Place", name: `${s.name}, ${p.comuna}` } } : {}),
      // Coordenadas aproximadas (desplazadas 300–500 m): nunca la ubicación exacta.
      ...(p.geoRef && p.lat != null && p.lng != null
        ? { geo: { "@type": "GeoCoordinates", latitude: p.lat, longitude: p.lng } }
        : {}),
    },
  };
}

function breadcrumbJsonLd(p: Property) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Catálogo", item: `${SITE_URL}${routes.catalogo}` },
      { "@type": "ListItem", position: 3, name: p.title, item: `${SITE_URL}${routes.propiedad(p.id)}` },
    ],
  };
}

// ── Página ──────────────────────────────────────────────────

export default async function PropiedadPage({ params }: Props) {
  const { id } = await params;
  if (!isValidPropertyId(id)) notFound();

  const p = getPropertyById(id);
  if (!p) return <LiveLookup id={id} />;
  // Id antiguo de Convecta o código de Asset → URL canónica.
  if (String(p.id) !== id) permanentRedirect(routes.propiedad(p.id));

  const similar = toSimilarItems(similarProperties(p.id, 10, similarRef(p)));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([listingJsonLd(p), breadcrumbJsonLd(p)]).replace(/</g, "\\u003c"),
        }}
      />
      <PropertyDetail initial={p} similar={similar} />
    </>
  );
}
