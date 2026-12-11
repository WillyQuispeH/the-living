"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { routes } from "@/lib/site";
import { useInView } from "./hooks";
import { canOptimize } from "./images";
import { TEAM, type TeamMember } from "./content";

const EASE = "ease-[cubic-bezier(0.16,1,0.3,1)]";

/** "Nuestro Equipo" (legacy `Team` / `TeamCard`). */
export function Team() {
  const [ref, inView] = useInView(0.1);
  return (
    <section
      id="equipo"
      aria-labelledby="equipo-title"
      className="bg-[#232320] px-16 py-32 max-[901px]:px-7 max-[901px]:py-[72px] max-[601px]:px-5 max-[601px]:py-14"
    >
      <div className="mx-auto max-w-site">
        <div ref={ref} className="mb-16 text-center">
          <h2
            id="equipo-title"
            data-parallax-heading=""
            className={`font-display text-[clamp(36px,4vw,52px)] font-medium text-[#e8e5df] transition-all delay-100 duration-[800ms] ${
              inView ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            }`}
          >
            Nuestro Equipo
          </h2>
        </div>
        <ul className="grid grid-cols-5 gap-6 max-[1101px]:grid-cols-3 max-[601px]:grid-cols-2 max-[601px]:gap-4">
          {TEAM.map((m, i) => (
            <TeamCard key={m.id} m={m} i={i} inView={inView} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function TeamCard({ m, i, inView }: { m: TeamMember; i: number; inView: boolean }) {
  const [imgError, setImgError] = useState(!m.img);
  return (
    <li
      className={`group relative transition-all duration-[800ms] ${inView ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"}`}
      style={{ transitionDelay: `${i * 0.1}s` }}
    >
      <div className="relative mb-4 aspect-[3/4] overflow-hidden bg-[#232320]">
        {!imgError ? (
          <>
            <Image
              src={m.img}
              alt={`${m.name}, ${m.role} de The Living Co.`}
              fill
              sizes="(max-width: 600px) 50vw, (max-width: 1100px) 33vw, 280px"
              quality={75}
              unoptimized={!canOptimize(m.img)}
              onError={() => setImgError(true)}
              className={`object-cover object-top transition-transform duration-[600ms] ${EASE} group-hover:scale-[1.05]`}
            />
            <div className="pointer-events-none absolute inset-0 bg-[rgba(201,169,110,0.08)] mix-blend-multiply" />
          </>
        ) : (
          <div
            aria-hidden="true"
            className="flex size-full items-center justify-center bg-[#232320] font-display text-[48px] font-medium text-[#9a9890]"
          >
            {m.name.charAt(0)}
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-transparent transition-[background-color] duration-[400ms] group-hover:bg-[rgba(20,20,18,0.5)] group-focus-within:bg-[rgba(20,20,18,0.5)]" />
      </div>
      {/* Toda la tarjeta lleva al perfil (antes un <div role="link">). */}
      <Link
        href={`${routes.ejecutivos}#${m.id}`}
        aria-label={`Ver perfil de ${m.name}`}
        className="absolute inset-0 z-[1] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
      />
      {/* Tel / Email: aparecen al pasar el mouse (o al enfocarlos con teclado). */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[2] flex aspect-[3/4] items-end justify-center p-4 opacity-0 transition-opacity duration-300 group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:hidden">
        <div className="pointer-events-auto flex gap-[10px]">
          <a
            href={`tel:${m.phone.replace(/\s+/g, "")}`}
            aria-label={`Llamar a ${m.name}`}
            className="bg-gold px-3 py-[7px] font-sans text-[11px] font-bold tracking-[0.1em] text-coal uppercase focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Tel
          </a>
          <a
            href={`mailto:${m.email}`}
            aria-label={`Escribir a ${m.name}`}
            className="border border-white/20 bg-[rgba(20,20,18,0.8)] px-3 py-[7px] font-sans text-[11px] font-semibold tracking-[0.1em] text-white uppercase focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            Email
          </a>
        </div>
      </div>
      <p className="mb-1 font-sans text-[11px] font-semibold tracking-[0.12em] text-gold uppercase">{m.role}</p>
      <h3 className="font-display text-[18px] leading-[1.2] font-medium text-[#e8e5df]">{m.name}</h3>
    </li>
  );
}
