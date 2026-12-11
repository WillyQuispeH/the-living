import type { Metadata } from "next";
import Image from "next/image";
import { WhatsApp } from "@/components/ui/Icons";
import { routes, site, SITE_URL, whatsappUrl } from "@/lib/site";
import { OfreceZone } from "./_components/OfreceZone";
import { Process } from "./_components/Process";
import { BTN, EYEBROW } from "./_components/theme";

const title = `Publica tu Propiedad — Evaluación Gratuita de Precio y Mercado — ${site.name}`;
const description =
  "Publica tu propiedad gratis con The Living Co. Evaluación de precio y mercado sin costo, fotografía profesional, video con drone y difusión en los principales portales.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: routes.ofrece },
  openGraph: {
    siteName: site.name,
    locale: "es_CL",
    type: "website",
    url: routes.ofrece,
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

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  serviceType: "Publicación y venta de propiedades",
  name: "Publica tu propiedad con The Living Co.",
  description,
  provider: {
    "@type": "RealEstateAgent",
    name: site.name,
    url: `${SITE_URL}/`,
  },
  areaServed: "Chile",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "CLP",
    description: "Publicación y evaluación de precio y mercado gratuitas; comisión solo al cierre exitoso.",
  },
};

export default function OfreceTuPropiedadPage() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(serviceJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <OfreceZone>
        <Process />
      </OfreceZone>

      {/* CTA FINAL */}
      <section className="relative overflow-hidden px-8 py-[120px] text-center">
        <Image
          src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1920&q=80"
          alt=""
          fill
          sizes="100vw"
          className="object-cover brightness-[0.25]"
        />
        <div aria-hidden className="absolute inset-0 bg-[rgba(20,20,18,0.7)]" />
        <div className="relative z-2 mx-auto max-w-[680px]">
          <p className={`${EYEBROW} text-gold`}>Hablemos</p>
          <h2 className="mb-[38px] font-display text-[clamp(34px,4.5vw,56px)] leading-[1.1] font-medium tracking-[-0.01em] text-white">
            ¿Prefieres hablar directamente?
          </h2>
          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className={`${BTN} border-whatsapp bg-whatsapp px-[38px] py-[18px] text-white hover:border-[#1da851] hover:bg-[#1da851] focus-visible:outline-gold`}
          >
            <WhatsApp size={20} /> Conversar por WhatsApp
          </a>
          <div className="mt-9 text-[15px] leading-[1.9] text-white/75">
            <a href={`tel:${site.phone}`} className="text-gold transition-colors duration-200 hover:text-white">
              {site.phoneDisplay}
            </a>
            <span aria-hidden className="mx-3.5 opacity-40">
              ·
            </span>
            <a href={`mailto:${site.email}`} className="text-gold transition-colors duration-200 hover:text-white">
              {site.email}
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
