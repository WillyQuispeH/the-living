"use client";

import Link from "next/link";
import { Award, Chart, Compass } from "@/components/ui/Icons";
import { routes } from "@/lib/site";
import { useInView, useMagnetic } from "./hooks";
import { FORMULA_ITEMS } from "./content";

const ICONS = { Compass, Chart, Award } as const;

/** "Somos brokers inmobiliarios y tu socio estratégico" (legacy `Formula`, sección #nosotros). */
export function Formula() {
  const [ref, inView] = useInView(0.1);
  const ctaRef = useMagnetic<HTMLAnchorElement>();

  return (
    <section
      id="nosotros"
      aria-labelledby="nosotros-title"
      className="bg-[#1a1a18] px-16 py-32 max-[901px]:px-7 max-[901px]:py-[72px] max-[601px]:px-5 max-[601px]:py-14"
    >
      <div className="mx-auto max-w-site">
        <div className="grid grid-cols-2 items-center gap-20 max-[901px]:grid-cols-1 max-[901px]:gap-10">
          <div ref={ref}>
            <h2
              id="nosotros-title"
              data-parallax-heading=""
              className={`mb-6 font-display text-[clamp(36px,3.5vw,52px)] leading-[1.15] font-medium text-[#e8e5df] transition-all delay-100 duration-[800ms] ${
                inView ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
              }`}
            >
              Somos brokers inmobiliarios
              <br />
              <em>y tu socio estratégico</em>
            </h2>
            <p
              className={`max-w-[480px] font-sans text-[15px] leading-[1.8] text-[#9a9890] transition-opacity delay-200 duration-[800ms] ${
                inView ? "opacity-100" : "opacity-0"
              }`}
            >
              En The Living Co. entendemos que adquirir o vender una propiedad es una de las decisiones más importantes de tu
              vida. Por eso combinamos tecnología, conocimiento profundo del mercado del sector oriente y un trato genuinamente
              personal.
            </p>
            <Link
              ref={ctaRef}
              href={routes.contacto}
              className={`mt-9 inline-block bg-coal px-8 py-[14px] font-sans text-[12px] font-semibold tracking-[0.14em] text-white uppercase will-change-transform [transition:background-color_0.3s,transform_0.35s_cubic-bezier(0.16,1,0.3,1),opacity_0.8s_0.3s] hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                inView ? "opacity-100" : "opacity-0"
              }`}
            >
              Hablar con un Ejecutivo
            </Link>
          </div>
          <div className="flex flex-col gap-1">
            {FORMULA_ITEMS.map((item, i) => {
              const Icon = ICONS[item.icon];
              return (
                <div
                  key={item.title}
                  className={`group flex items-start gap-6 py-6 transition-all duration-[800ms] ${
                    i === 0 ? "" : "border-t border-hairline"
                  } ${inView ? "translate-x-0 opacity-100" : "translate-x-5 opacity-0"}`}
                  style={{ transitionDelay: `${0.2 + i * 0.15}s` }}
                >
                  <div className="flex size-[52px] shrink-0 items-center justify-center rounded-full border border-hairline bg-[#232320] text-gold transition-[background-color,border-color,color] duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:border-gold group-hover:bg-gold group-hover:text-coal motion-reduce:transition-none">
                    <Icon size={22} />
                  </div>
                  <div>
                    <h3 className="mb-2 font-display text-[21px] font-medium tracking-[-0.01em] text-[#e8e5df]">{item.title}</h3>
                    <p className="font-sans text-[14px] leading-[1.75] text-[#9a9890]">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
