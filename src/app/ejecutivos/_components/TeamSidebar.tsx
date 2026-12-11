"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { routes, site } from "@/lib/site";
import { useFavoritesCount } from "@/stores/favorites";
import type { TeamMember } from "./team";

interface TeamSidebarProps {
  id: string;
  team: readonly TeamMember[];
  active: string;
  onSelect: (id: string) => void;
  /** Panel abierto (sólo cuenta en móvil, ≤1000px). */
  open: boolean;
  /** true en móvil con el panel cerrado: el panel queda fuera de pantalla e inerte. */
  hidden: boolean;
  onClose: () => void;
}

const LINK =
  "px-1 py-2.5 text-left text-xs tracking-[0.15em] text-white/77 uppercase transition-colors duration-200 hover:text-white";

function Avatar({ member, active }: { member: TeamMember; active: boolean }) {
  const [failed, setFailed] = useState(!member.img);
  return (
    <div
      className={`relative size-11 shrink-0 overflow-hidden rounded-full border-2 bg-white/8 transition-[border-color] duration-200 ${active ? "border-gold" : "border-transparent"}`}
    >
      {!failed ? (
        <Image
          src={member.img}
          alt=""
          fill
          sizes="44px"
          className="object-cover object-top"
          onError={() => setFailed(true)}
        />
      ) : (
        <span aria-hidden className="flex size-full items-center justify-center font-display text-xl text-gold">
          {member.name.charAt(0)}
        </span>
      )}
    </div>
  );
}

/** Lista lateral del equipo (cajón en móvil). */
export function TeamSidebar({ id, team, active, onSelect, open, hidden, onClose }: TeamSidebarProps) {
  const favCount = useFavoritesCount();
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <>
      <div
        aria-hidden
        onClick={onClose}
        className={`fixed inset-0 z-[1059] bg-black/70 transition-opacity duration-300 min-[1000px]:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        id={id}
        aria-label="Nuestro equipo"
        inert={hidden}
        className={`z-[100] flex w-[300px] shrink-0 flex-col overflow-y-auto overscroll-contain border-r border-gold/15 bg-[#1e1e1c] min-[1000px]:sticky min-[1000px]:top-[72px] min-[1000px]:h-[calc(100vh-72px)] min-[1000px]:self-start max-[1000px]:fixed max-[1000px]:top-0 max-[1000px]:left-0 max-[1000px]:z-[1060] max-[1000px]:h-dvh max-[1000px]:max-w-[85vw] max-[1000px]:transition-transform max-[1000px]:duration-300 ${open ? "" : "max-[1000px]:-translate-x-full"}`}
      >
        <div className="border-b border-gold/15 px-7 pt-7 pb-[22px]">
          <Link href={routes.home} className="mb-[22px] flex items-center gap-2.5" aria-label={`${site.name} — Inicio`}>
            {!logoFailed && (
              <Image
                src={site.logo}
                alt=""
                width={180}
                height={60}
                className="h-[60px] w-auto opacity-92 brightness-0 invert"
                onError={() => setLogoFailed(true)}
              />
            )}
          </Link>
          <p className="text-xs font-semibold tracking-[0.2em] text-gold uppercase">The Living Co.</p>
          <h2 className="mt-2 font-display text-2xl leading-[1.15] font-medium text-white">
            Nuestro
            <br />
            Equipo
          </h2>
        </div>

        <nav aria-label="Ejecutivos" className="flex-1 py-[18px]">
          <ul>
            {team.map((m) => {
              const on = active === m.id;
              return (
                <li key={m.id}>
                  <button
                    type="button"
                    aria-current={on ? "true" : undefined}
                    onClick={() => onSelect(m.id)}
                    className={`flex w-full items-center gap-3.5 border-l-[3px] px-7 py-3.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold ${on ? "border-gold bg-gold/10" : "border-transparent hover:bg-white/4"}`}
                  >
                    <Avatar member={m} active={on} />
                    <span className="min-w-0">
                      <span
                        className={`block font-display text-base leading-[1.2] font-medium ${on ? "text-white" : "text-white/75"}`}
                      >
                        {m.name}
                      </span>
                      <span
                        className={`mt-[3px] block text-[11px] font-medium tracking-[0.12em] uppercase ${on ? "text-gold" : "text-white/35"}`}
                      >
                        {m.role}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <nav
          aria-label="Sitio"
          className="flex flex-col gap-2 border-t border-gold/15 px-7 pt-5 pb-7 min-[1000px]:pb-[92px]"
        >
          <Link href={routes.home} className={LINK}>
            Inicio
          </Link>
          <Link href={routes.catalogo} className={LINK}>
            Catálogo
          </Link>
          <Link href={routes.comoFunciona} className={LINK}>
            ¿Cómo funciona?
          </Link>
          <Link href={routes.blog} className={LINK}>
            Revista
          </Link>
          <Link href={routes.ofrece} className={LINK}>
            Ofrece tu propiedad
          </Link>
          <Link
            href={routes.ejecutivos}
            aria-current="page"
            className="border-l border-gold py-2.5 pr-1 pl-2.5 text-left text-xs font-semibold tracking-[0.15em] text-gold uppercase"
          >
            Ejecutivos
          </Link>
          <Link href={routes.favoritos} className={`relative flex items-center gap-2 ${LINK}`}>
            <span className="relative inline-flex text-gold">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              {favCount > 0 && (
                <span className="absolute -top-1.5 -right-2 flex h-3.5 min-w-3.5 items-center justify-center rounded-[7px] bg-gold px-[3px] text-[10px] leading-none font-bold text-coal">
                  {favCount}
                </span>
              )}
            </span>
            Favoritos
            {favCount > 0 && <span className="sr-only">({favCount} guardadas)</span>}
          </Link>
        </nav>
      </aside>
    </>
  );
}
