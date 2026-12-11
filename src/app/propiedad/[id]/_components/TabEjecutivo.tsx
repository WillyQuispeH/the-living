import Image from "next/image";
import type { Broker } from "@/types/property";
import { telHref, waLink } from "./view-model";

const BTN =
  "inline-flex items-center gap-2.5 px-[22px] py-3 text-[12.5px] font-semibold tracking-[0.14em] text-white uppercase transition-[opacity,background-color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

/** Pestaña «Ejecutivo»: tarjeta del corredor a cargo. */
export function TabEjecutivo({ broker, propTitle }: { broker: Broker; propTitle: string }) {
  const waMsg = `Hola ${broker.name.split(" ")[0]}, me interesa la propiedad "${propTitle}". ¿Podemos agendar una visita?`;
  return (
    <div className="animate-[fade-in_0.35s_both]">
      <p className="mb-7 font-display text-[17px] font-medium text-muted italic">
        &ldquo;Este ejecutivo gestionará tu consulta de forma personalizada.&rdquo;
      </p>
      <div className="flex flex-wrap items-center gap-7 border border-l-[3px] border-ivory-2 border-l-gold bg-white p-8">
        <div className="relative size-[120px] shrink-0 overflow-hidden rounded-full border-[3px] border-gold/22 bg-coal-2">
          {broker.img ? (
            <Image
              src={broker.img}
              alt={`${broker.name}, ejecutivo de The Living Co.`}
              fill
              sizes="120px"
              className="object-cover"
            />
          ) : (
            <span aria-hidden="true" className="flex size-full items-center justify-center font-display text-[46px] text-gold">
              {broker.name.charAt(0)}
            </span>
          )}
        </div>
        <div className="min-w-[220px] flex-1">
          <p className="mb-1.5 text-[11px] font-bold tracking-[0.2em] text-gold uppercase">{broker.role}</p>
          <h4 className="mb-3.5 font-display text-[28px] font-medium tracking-[-0.01em] text-ink">{broker.name}</h4>
          <div className="mb-5 flex flex-col gap-2">
            <a href={telHref(broker.phone)} className="flex items-center gap-2.5 text-[14.5px] text-ink hover:text-gold">
              <span aria-hidden="true" className="text-gold">
                ☎
              </span>
              {broker.phone}
            </a>
            <a href={`mailto:${broker.email}`} className="flex items-center gap-2.5 text-[14.5px] break-all text-ink hover:text-gold">
              <span aria-hidden="true" className="text-gold">
                ✉
              </span>
              {broker.email}
            </a>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={waLink(broker.whatsapp, waMsg)}
              target="_blank"
              rel="noopener noreferrer"
              className={`${BTN} bg-whatsapp hover:opacity-88`}
            >
              <span aria-hidden="true" className="text-[15px]">
                💬
              </span>
              WhatsApp
            </a>
            <a href={`mailto:${broker.email}`} className={`${BTN} bg-coal hover:bg-coal-2`}>
              Enviar email
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
