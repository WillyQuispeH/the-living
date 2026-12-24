import Link from "next/link";
import type { ReactNode } from "react";
import { routes, site, whatsappUrl } from "@/lib/site";
import { Facebook, Instagram, LinkedIn, TikTok, WhatsApp, YouTube } from "@/components/ui/Icons";
import { FooterColumn } from "./FooterColumn";

const SOCIAL = [
  { label: "Instagram", href: "https://instagram.com", Icon: Instagram },
  { label: "Facebook", href: "https://facebook.com", Icon: Facebook },
  { label: "LinkedIn", href: "https://linkedin.com", Icon: LinkedIn },
  { label: "YouTube", href: "https://www.youtube.com/@TheLivingPropiedades", Icon: YouTube },
  { label: "TikTok", href: "https://tiktok.com", Icon: TikTok },
];

const PROPIEDADES = [
  { label: "Venta", href: `${routes.catalogo}?operacion=venta` },
  { label: "Arriendo", href: `${routes.catalogo}?operacion=arriendo` },
  { label: "Casas", href: `${routes.catalogo}?tipo=casa` },
  { label: "Departamentos", href: `${routes.catalogo}?tipo=departamento` },
  { label: "Oficinas", href: `${routes.catalogo}?tipo=oficina` },
];

const THE_LIVING = [
  { label: "Quiénes somos", href: "/#nosotros" },
  { label: "Nuestro equipo", href: routes.ejecutivos },
  // Academy oculta por ahora (2026-12-10): { label: "The Living Academy", href: routes.academy },
  { label: "Cómo funciona", href: routes.comoFunciona },
  { label: "Ofrece tu propiedad", href: routes.ofrece },
  { label: "Blog & Revista", href: routes.blog },
];

const LEGAL = [
  { label: "Política de privacidad", href: `${routes.legal}#privacidad` },
  { label: "Términos de uso", href: `${routes.legal}#terminos` },
  { label: "Cookies", href: `${routes.legal}#cookies` },
];

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";
const linkCls = `text-[14.5px] font-normal tracking-[0.02em] text-[#888] transition-colors duration-200 hover:text-cream ${focusRing}`;

function ContactBlock({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mb-[14px] text-[14px] leading-[1.7] font-normal text-[#888] max-[761px]:mb-0 max-[761px]:pb-3">
      <strong className="mb-1 block text-[12.5px] font-medium tracking-[0.06em] text-white/82 uppercase">{label}</strong>
      {children}
    </div>
  );
}

/** Footer global (legacy/site-shell.js) con acordeón en móvil (legacy/mobile-shell.js). */
export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden border-t border-gold/50 bg-[#09080A] bg-[radial-gradient(circle,rgba(201,169,110,0.04)_1px,transparent_1px)] bg-[length:32px_32px] px-[clamp(24px,5vw,48px)] pt-[88px] pb-9 font-sans text-cream max-[761px]:px-5 max-[761px]:pt-16 max-[761px]:pb-7">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-6 right-12 font-display text-[200px] leading-[0.7] font-medium text-gold/4 select-none max-[761px]:top-[30px] max-[761px]:right-5 max-[761px]:text-[120px]"
      >
        ™
      </div>

      <div className="relative z-[1] mx-auto max-w-[1380px]">
        <div className="grid grid-cols-[2.6fr_1fr_1fr_1.3fr] gap-14 max-[1101px]:grid-cols-[1.6fr_1fr_1fr] max-[1101px]:gap-12 max-[761px]:grid-cols-1 max-[761px]:gap-0">
          {/* Marca */}
          <div className="max-[1101px]:col-span-full max-[761px]:mb-2 max-[761px]:border-b max-[761px]:border-gold/15 max-[761px]:pb-6 max-[761px]:text-center">
            <div className="mb-2 font-display text-[30px] font-medium tracking-[0.04em] text-gold">THE LIVING</div>
            <div className="mb-[18px] font-display text-[16px] font-medium text-white/70 italic">
              Real estate de excepción
            </div>
            <p className="mb-6 max-w-[36ch] text-[14.5px] leading-[1.7] font-normal text-[#888] max-[761px]:mx-auto">
              Especialistas en propiedades exclusivas en Las Condes, Vitacura, Providencia y Lo Barnechea.
            </p>
            <div className="mb-[22px] flex gap-[14px] max-[761px]:justify-center">
              {SOCIAL.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className={`flex size-[34px] items-center justify-center border border-white/10 text-[#888] transition-all duration-200 hover:border-gold hover:bg-gold/4 hover:text-gold max-[761px]:size-11 ${focusRing}`}
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 text-[14.5px] tracking-[0.04em] text-[#888] transition-colors duration-200 hover:text-gold ${focusRing}`}
            >
              <WhatsApp size={14} className="text-whatsapp" />
              {site.phoneDisplay}
            </a>
          </div>

          {/* Propiedades */}
          <FooterColumn title="Propiedades">
            <ul className="m-0 flex list-none flex-col gap-[11px] p-0">
              {PROPIEDADES.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className={linkCls}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </FooterColumn>

          {/* The Living */}
          <FooterColumn title="The Living">
            <ul className="m-0 flex list-none flex-col gap-[11px] p-0">
              {THE_LIVING.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className={linkCls}>
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <a href={`mailto:${site.email}?subject=Únete%20al%20equipo`} className={linkCls}>
                  Únete al equipo
                </a>
              </li>
            </ul>
          </FooterColumn>

          {/* Contacto */}
          <FooterColumn title="Contacto" className="max-[1101px]:col-span-full">
            <ContactBlock label="Oficina">
              Av. Presidente Kennedy 7600,
              <br />
              Piso 7, Vitacura, Santiago
            </ContactBlock>
            <ContactBlock label="Email">
              <a
                href={`mailto:${site.email}`}
                className={`text-[#888] transition-colors duration-200 hover:text-gold ${focusRing}`}
              >
                {site.email}
              </a>
            </ContactBlock>
            <ContactBlock label="Teléfono">
              <a
                href={`tel:${site.phone}`}
                className={`text-[#888] transition-colors duration-200 hover:text-gold ${focusRing}`}
              >
                {site.phoneDisplay}
              </a>
            </ContactBlock>
            <ContactBlock label="Horario">Lun–Dom 9:00–21:00</ContactBlock>
          </FooterColumn>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-[18px] border-t border-gold/15 pt-7 max-[761px]:flex-col max-[761px]:gap-4 max-[761px]:text-center">
          <div className="text-[14.5px] font-normal text-[#555]">
            © {year} {site.legalName}. Todos los derechos reservados.
          </div>
          <nav aria-label="Legal" className="flex flex-wrap gap-6 max-[761px]:justify-center">
            {LEGAL.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                className={`text-[14.5px] font-normal text-[#555] transition-colors duration-200 hover:text-gold ${focusRing}`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
