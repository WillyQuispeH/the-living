"use client";

import { useId, type FormEvent } from "react";
import { REVEAL_GLOW, WIPE, delay } from "./motion";
import type { TeamMember } from "./team";

const FIELD =
  "border border-gold/15 bg-coal px-[14px] py-3 font-sans text-[14.5px] text-white outline-none transition-[border-color] duration-200 placeholder:text-white/45 focus:border-gold";

/** "Conversemos sobre tu propiedad": abre el correo del ejecutivo con el mensaje armado. */
export function ContactCard({ member, number }: { member: TeamMember; number: string }) {
  const id = useId();
  const titleId = `${id}-title`;

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "");
    const body = `${get("mensaje")}\n\n— ${get("nombre")}\n${get("email")}`;
    window.location.href = `mailto:${member.email}?subject=${encodeURIComponent("Consulta desde sitio web")}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div
      data-reveal
      style={delay(0.08)}
      className={`max-w-[760px] min-w-0 border border-gold/15 bg-[#1e1e1c] p-[clamp(22px,2vw,28px)] ${REVEAL_GLOW}`}
    >
      <p className="eyebrow tracking-[0.2em]">{number} — Contacto</p>
      <h2
        id={titleId}
        data-reveal
        className={`mt-3 mb-2.5 font-display text-[clamp(22px,2.2vw,30px)] font-medium tracking-[-0.01em] text-white ${WIPE}`}
      >
        Conversemos sobre tu propiedad
      </h2>
      <p className="mb-[22px] font-display text-[15px] leading-[1.55] font-medium text-pretty text-white/55 italic">
        Escríbenos para coordinar una conversación inicial sobre tu propiedad o tu búsqueda.
      </p>
      <form onSubmit={onSubmit} aria-labelledby={titleId} className="flex flex-col gap-3">
        <label htmlFor={`${id}-nombre`} className="sr-only">
          Nombre
        </label>
        <input id={`${id}-nombre`} name="nombre" required autoComplete="name" placeholder="Nombre" className={FIELD} />
        <label htmlFor={`${id}-email`} className="sr-only">
          Email
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Email"
          className={FIELD}
        />
        <label htmlFor={`${id}-mensaje`} className="sr-only">
          Mensaje
        </label>
        <textarea
          id={`${id}-mensaje`}
          name="mensaje"
          required
          rows={4}
          placeholder="Cuéntanos sobre tu propiedad o búsqueda"
          className={`${FIELD} resize-y`}
        />
        <button
          type="submit"
          className="mt-1.5 bg-gold px-6 py-3.5 text-[12.5px] font-semibold tracking-[0.18em] text-coal uppercase transition-[background-color] duration-200 hover:bg-[#b59358] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          Enviar Consulta →
        </button>
      </form>
      <div className="mt-6 flex flex-col gap-2.5 border-t border-gold/15 pt-[22px]">
        <a
          href={`https://wa.me/${member.whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 text-[13.5px] text-[#e8e6e0] hover:text-white"
        >
          <span aria-hidden className="text-[15.5px] text-whatsapp">
            ✆
          </span>{" "}
          WhatsApp directo
        </a>
        <a
          href={`mailto:${member.email}`}
          className="flex items-center gap-2.5 text-[13.5px] text-[#e8e6e0] hover:text-white"
        >
          <span aria-hidden className="text-[15.5px] text-gold">
            ✉
          </span>{" "}
          {member.email}
        </a>
      </div>
    </div>
  );
}
