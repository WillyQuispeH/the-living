import type { Metadata } from "next";
import type { ReactNode } from "react";
import { routes, site } from "@/lib/site";

const title = "Legal — Privacidad, Términos y Cookies";
const description = "Política de privacidad, términos de uso y política de cookies de The Living Propiedades SpA.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: routes.legal },
  openGraph: {
    siteName: site.name,
    locale: "es_CL",
    type: "website",
    url: routes.legal,
    title: `${title} · ${site.name}`,
    description,
    images: [site.ogImage],
  },
};

const UPDATED = "Última actualización: junio de 2026";

function LegalSection({
  id,
  title,
  children,
  last = false,
}: {
  id: string;
  title: string;
  children: ReactNode;
  last?: boolean;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="mb-16 scroll-mt-24 pt-6 [&_a]:text-coal [&_a]:underline [&_a]:decoration-gold [&_a]:underline-offset-[3px] [&_li]:max-w-[65ch] [&_li]:text-ink [&_p]:max-w-[65ch] [&_p]:text-ink"
    >
      <h2 id={`${id}-title`} className="mb-2 font-display text-[clamp(28px,3.5vw,38px)] leading-[1.2] font-medium text-coal">
        {title}
      </h2>
      <p className="mb-7 text-[12.5px] tracking-[0.06em] text-muted!">{UPDATED}</p>
      {children}
      {!last && <div aria-hidden className="mt-14 h-px bg-ivory-2" />}
    </section>
  );
}

function H3({ children }: { children: ReactNode }) {
  return <h3 className="mt-8 mb-2.5 text-[14.5px] font-semibold tracking-[0.08em] text-coal uppercase">{children}</h3>;
}

export default function LegalPage() {
  return (
    <main className="leading-[1.75]">
      <div className="bg-coal px-6 pt-40 pb-[72px] text-center text-white">
        <p className="mb-4 text-xs font-semibold tracking-[0.22em] text-gold uppercase">Información legal</p>
        <h1 className="font-display text-[clamp(36px,5vw,56px)] leading-[1.1] font-medium">Transparencia ante todo</h1>
        <p className="mt-[18px] text-[15.5px] text-white/87">
          Cómo tratamos tus datos y las condiciones de uso de este sitio.
        </p>
      </div>

      <div className="mx-auto max-w-[820px] px-6 pt-16 pb-24">
        <nav aria-label="Secciones legales" className="mb-14 flex flex-wrap gap-2.5">
          {[
            ["#privacidad", "Política de privacidad"],
            ["#terminos", "Términos de uso"],
            ["#cookies", "Cookies"],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="border border-ivory-2 px-[18px] py-2.5 text-xs font-semibold tracking-[0.14em] text-muted uppercase transition-all duration-250 hover:border-gold hover:text-ink"
            >
              {label}
            </a>
          ))}
        </nav>

        <LegalSection id="privacidad" title="Política de privacidad">
          <p>
            The Living Propiedades SpA («The Living Co.») recopila únicamente los datos personales que tú nos entregas de
            forma voluntaria a través de los formularios de este sitio: nombre, correo electrónico, teléfono y la
            información de la propiedad que deseas comprar, arrendar o publicar.
          </p>
          <H3>Para qué usamos tus datos</H3>
          <ul className="my-2.5 list-disc pl-[22px]">
            <li>Contactarte respecto de una propiedad o consulta específica.</li>
            <li>Coordinar visitas, evaluaciones de precio y procesos de corretaje.</li>
            <li>Enviarte nuestra revista y novedades, solo si te suscribes.</li>
          </ul>
          <H3>Lo que no hacemos</H3>
          <p>
            No vendemos ni cedemos tus datos a terceros. Solo compartimos información con los ejecutivos de The Living Co.
            que gestionan tu solicitud y, cuando es necesario para una operación, con notarías o entidades que tú
            autorices.
          </p>
          <H3>Tus derechos</H3>
          <p>
            Conforme a la Ley N° 19.628 sobre protección de la vida privada, puedes solicitar en cualquier momento el
            acceso, rectificación o eliminación de tus datos escribiendo a{" "}
            <a href={`mailto:${site.email}`}>{site.email}</a>.
          </p>
        </LegalSection>

        <LegalSection id="terminos" title="Términos de uso">
          <H3>Información referencial</H3>
          <p>
            Los precios, superficies y características publicados provienen de la información entregada por los
            propietarios y se actualizan periódicamente. Pueden variar sin previo aviso y no constituyen oferta
            contractual; toda operación se confirma por escrito durante el proceso de corretaje.
          </p>
          <H3>Uso del sitio</H3>
          <p>
            Este sitio es de uso personal e informativo. No está permitido extraer su contenido de forma masiva, ni
            utilizar las fotografías o textos con fines comerciales sin autorización escrita de The Living Co.
          </p>
          <H3>Responsabilidad</H3>
          <p>
            The Living Co. actúa como corredor de propiedades. La decisión final de compra, venta o arriendo corresponde
            siempre a las partes, con la asesoría legal y financiera que cada una estime conveniente.
          </p>
        </LegalSection>

        <LegalSection id="cookies" title="Política de cookies" last>
          <p>
            Este sitio utiliza almacenamiento local de tu navegador para una sola cosa: recordar las propiedades que
            marcas como favoritas. Esa información queda en tu dispositivo y no se envía a nuestros servidores.
          </p>
          <p>
            No utilizamos cookies publicitarias ni de seguimiento de terceros. Si prefieres eliminar los datos guardados,
            basta con limpiar el almacenamiento del navegador para este sitio.
          </p>
        </LegalSection>
      </div>
    </main>
  );
}
