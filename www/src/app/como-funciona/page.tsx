import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { routes, site, whatsappUrl } from "@/lib/site";
import { WhatsApp } from "@/components/ui/Icons";
import { FaqAccordion } from "./_components/FaqAccordion";
import { ProcessTabs } from "./_components/ProcessTabs";
import { FAQS } from "./_components/content";
import { PhoneIcon } from "./_components/icons";

const title = "¿Cómo Funciona? — Compra, Arrienda o Vende tu Propiedad";
const description =
  "Te explicamos paso a paso cómo comprar, arrendar o vender tu propiedad con The Living Co.: visitas sin compromiso, evaluación gratuita de precio y mercado, y cierre seguro.";

export const metadata: Metadata = {
  // El título original usaba " — The Living Co." en vez del separador " · ".
  title: { absolute: `${title} — ${site.name}` },
  description,
  alternates: { canonical: routes.comoFunciona },
  openGraph: {
    siteName: site.name,
    locale: "es_CL",
    type: "website",
    url: routes.comoFunciona,
    title: `${title} — ${site.name}`,
    description,
    images: [site.ogImage],
  },
  twitter: { card: "summary_large_image", title: `${title} — ${site.name}`, description, images: [site.ogImage] },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.flatMap((c) => c.items).map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

/** Ruido dorado sutil (mismo SVG del sitio anterior). */
const noise = (freq: number, alpha: number, size: number) =>
  `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'><filter id='n'><feTurbulence baseFrequency='${freq}' numOctaves='2'/><feColorMatrix values='0 0 0 0 0.79 0 0 0 0 0.66 0 0 0 0 0.43 0 0 0 ${alpha} 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>")`;

const btn =
  "inline-flex items-center justify-center gap-2.5 border px-[34px] py-[17px] text-[12.5px] font-semibold tracking-[0.14em] uppercase transition-all duration-250 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]";

export default function ComoFuncionaPage() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
      />

      {/* HERO */}
      <section className="relative flex min-h-[600px] items-center justify-center overflow-hidden bg-coal px-8 pt-[150px] pb-[90px] text-center max-[900px]:min-h-0 max-[900px]:px-[22px] max-[900px]:pt-[130px] max-[900px]:pb-[70px]">
        <Image
          src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1920&q=80"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,20,18,0.55)_0%,rgba(20,20,18,0.82)_100%),radial-gradient(ellipse_at_50%_0%,rgba(201,169,110,0.25),transparent_60%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-[96px_28px_28px] border border-gold/55 max-[700px]:inset-[84px_12px_12px]"
        />
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-50" style={{ backgroundImage: noise(0.85, 0.04, 200) }} />

        <div className="relative z-2 max-w-[880px] animate-fade-up">
          <p className="eyebrow mb-2 inline-block rounded-[30px] border border-gold/60 bg-coal/45 px-5 py-[9px] tracking-[0.2em]">
            Transparencia total
          </p>
          <h1 className="mt-[18px] mb-5 font-display text-[clamp(38px,5vw,64px)] leading-[1.05] font-medium tracking-[-0.01em] text-balance text-white [text-shadow:0_2px_24px_rgba(0,0,0,0.35)]">
            Todo lo que necesitas saber
            <br />
            antes de comenzar
          </h1>
          <p className="mx-auto mb-9 max-w-[580px] text-[clamp(16px,1.6vw,18px)] leading-[1.65] text-white/88">
            Sin letra chica, sin sorpresas. Así trabajamos en The Living.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="#proceso"
              className="border-[1.5px] border-gold bg-gold px-8 py-[17px] text-[13px] font-bold tracking-[0.14em] text-coal uppercase shadow-[0_12px_30px_rgba(0,0,0,0.35)] transition-all duration-250 hover:-translate-y-0.5 hover:border-[#dab87f] hover:bg-[#dab87f] max-[700px]:w-full max-[700px]:max-w-[340px]"
            >
              Ver el proceso →
            </a>
            <a
              href="#faq"
              className="border-[1.5px] border-white/70 bg-coal/45 px-8 py-[17px] text-[13px] font-bold tracking-[0.14em] text-white uppercase shadow-[0_12px_30px_rgba(0,0,0,0.35)] backdrop-blur-[6px] transition-all duration-250 hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-coal max-[700px]:w-full max-[700px]:max-w-[340px]"
            >
              Ver preguntas frecuentes →
            </a>
          </div>
        </div>
      </section>

      {/* PROCESO */}
      <section
        id="proceso"
        className="scroll-mt-20 bg-[linear-gradient(180deg,var(--color-ivory)_0%,var(--color-ivory-2)_100%)] px-8 py-24 text-coal max-[900px]:px-6 max-[900px]:py-16"
      >
        <div className="mx-auto max-w-[1280px]">
          <div className="mx-auto max-w-[680px] text-center">
            <p className="eyebrow mb-[18px] tracking-[0.2em] text-[#8a6a2f]">Cómo funciona</p>
            <h2 className="mb-4 font-display text-[clamp(36px,4.6vw,56px)] leading-[1.1] font-medium tracking-[-0.01em] text-coal">
              El proceso, paso a paso
            </h2>
            <p className="text-[17px] leading-[1.65] text-[#3a3a36]">
              Elige si quieres comprar, arrendar o publicar tu propiedad.
            </p>
          </div>
          <ProcessTabs />
        </div>
      </section>

      {/* PREGUNTAS FRECUENTES */}
      <section id="faq" className="relative scroll-mt-20 bg-coal px-8 py-24 max-[900px]:px-6 max-[900px]:py-16">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,169,110,0.14),transparent_60%)]"
        />
        <div className="relative mx-auto max-w-[1280px]">
          <div className="mx-auto max-w-[680px] text-center">
            <p className="eyebrow mb-[18px] tracking-[0.2em]">Resolvemos dudas</p>
            <h2 className="mb-4 font-display text-[clamp(34px,4.4vw,52px)] leading-[1.1] font-medium tracking-[-0.01em] text-white">
              Preguntas frecuentes
            </h2>
            <p className="text-[17px] leading-[1.65] text-white/72">
              Si tienes una duda que no está aquí, escríbenos directamente.
            </p>
          </div>
          <FaqAccordion />
        </div>
      </section>

      {/* CONTACTO */}
      <section className="bg-ivory px-8 py-24 max-[900px]:px-6 max-[900px]:py-16">
        <div className="mx-auto max-w-[1280px]">
          <div className="mx-auto max-w-[640px] text-center">
            <p className="eyebrow mb-[18px] tracking-[0.2em]">Hablemos</p>
            <h2 className="mb-3.5 font-display text-[clamp(30px,3.8vw,44px)] leading-[1.1] font-medium tracking-[-0.01em] text-coal">
              ¿Todavía tienes dudas?
            </h2>
            <p className="text-[17px] leading-[1.65] text-muted">
              Escríbenos o llámanos. Una persona real responde, no un bot.
            </p>
          </div>
          <div className="mx-auto mt-12 grid max-w-[980px] grid-cols-2 gap-6 max-[900px]:grid-cols-1">
            <ContactCard
              icon={
                <div className="mx-auto mb-[22px] flex size-16 items-center justify-center rounded-full bg-whatsapp text-white">
                  <WhatsApp size={28} />
                </div>
              }
              title="Escríbenos ahora"
              lines={["Respuesta en menos de 1 hora", "en horario hábil"]}
            >
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener"
                className={`${btn} border-whatsapp bg-whatsapp text-white hover:border-[#1da851] hover:bg-[#1da851]`}
              >
                <WhatsApp size={16} /> Abrir WhatsApp
              </a>
            </ContactCard>
            <ContactCard
              icon={
                <div className="mx-auto mb-[22px] flex size-16 items-center justify-center rounded-full border-[1.5px] border-gold text-gold">
                  <PhoneIcon size={26} />
                </div>
              }
              title="Prefiero hablar"
              lines={["Lunes a viernes 9:00 – 19:00", "Sábados 10:00 – 14:00"]}
            >
              <a
                href={`tel:${site.phone}`}
                className={`${btn} border-coal/35 text-coal hover:border-coal hover:bg-coal hover:text-white`}
              >
                {site.phoneDisplay}
              </a>
            </ContactCard>
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="relative overflow-hidden bg-ivory px-8 pt-10 pb-[110px] text-center max-[700px]:px-4 max-[700px]:pt-6 max-[700px]:pb-[72px]">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-50" style={{ backgroundImage: noise(0.7, 0.05, 240) }} />
        <div className="relative z-1 mx-auto max-w-[1080px] border border-gold/45 bg-coal bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,169,110,0.2),transparent_65%)] px-10 py-20 shadow-[0_30px_80px_rgba(20,20,18,0.22)] max-[700px]:px-[22px] max-[700px]:py-14">
          <p className="eyebrow mb-[18px] tracking-[0.2em]">Da el siguiente paso</p>
          <h2 className="mb-[38px] font-display text-[clamp(36px,5vw,64px)] leading-[1.1] font-medium tracking-[-0.01em] text-balance text-white">
            ¿Listo para comenzar?
          </h2>
          <div className="flex flex-wrap justify-center gap-3.5">
            <Link
              href={routes.catalogo}
              className={`${btn} border-gold bg-gold text-coal hover:bg-transparent hover:text-gold hover:shadow-[inset_0_0_0_1px_var(--color-gold)]`}
            >
              Ver propiedades →
            </Link>
            <Link
              href={routes.ofrece}
              className={`${btn} border-white/45 text-white hover:border-white hover:bg-white hover:text-coal`}
            >
              Publicar la mía →
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function ContactCard({
  icon,
  title,
  lines,
  children,
}: {
  icon: ReactNode;
  title: string;
  lines: [string, string];
  children: ReactNode;
}) {
  return (
    <div className="border border-t-[3px] border-coal/8 border-t-gold bg-white px-10 py-12 text-center shadow-[0_16px_44px_rgba(20,20,18,0.08)] transition-all duration-300 hover:-translate-y-[3px] hover:border-gold/30">
      {icon}
      <h3 className="mb-3 font-display text-[28px] leading-[1.2] font-normal text-coal">{title}</h3>
      <p className="mb-7 text-[15px] leading-[1.65] text-ink">
        {lines[0]}
        <br />
        {lines[1]}
      </p>
      {children}
    </div>
  );
}
