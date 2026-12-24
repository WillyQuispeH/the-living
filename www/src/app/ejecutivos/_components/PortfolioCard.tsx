"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { routes } from "@/lib/site";
import { REVEAL_GLOW, delay } from "./motion";
import type { PortfolioCard as Card } from "./portfolio";

/** Tarjeta compacta del portafolio del ejecutivo (propia de esta página). */
export function PortfolioCard({ card, index, brokerName }: { card: Card; index: number; brokerName: string }) {
  const [broken, setBroken] = useState(false);
  const specs = [card.beds && `${card.beds}D`, card.baths && `${card.baths}B`].filter(Boolean).join(" · ");
  return (
    <Link
      href={routes.propiedad(card.id)}
      data-reveal
      style={delay(0.06 + index * 0.1)}
      className={`block min-w-0 cursor-pointer overflow-hidden border border-transparent bg-[#1e1e1c] hover:[transform:translateY(-3px)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${REVEAL_GLOW}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-coal-2">
        <Image
          src={card.img}
          alt={`${card.title} — ${card.type} en ${card.op ? card.op.toLowerCase() : "venta"}, gestionada por ${brokerName} de The Living Co.`}
          fill
          sizes="(max-width: 560px) 100vw, (max-width: 900px) 50vw, (max-width: 1000px) 33vw, 30vw"
          className={`object-cover ${broken ? "opacity-20" : ""}`}
          onError={() => setBroken(true)}
        />
        {card.tag && (
          <div className="absolute top-2.5 left-2.5 bg-[rgba(201,169,110,0.95)] px-2.5 py-1 text-[11px] font-semibold tracking-[0.15em] text-coal uppercase">
            {card.tag}
          </div>
        )}
      </div>
      <div className="p-3.5">
        <p className="mb-1.5 text-[11px] font-semibold tracking-[0.14em] text-gold uppercase">
          {card.type} · {card.op}
        </p>
        <p className="mb-1 truncate font-display text-base leading-[1.2] font-medium text-white">{card.title}</p>
        <p className="mb-3 truncate text-[12.5px] text-white/55">{card.subtitle}</p>
        <div className="flex items-baseline justify-between gap-2 border-t border-white/6 pt-2.5">
          <span className="font-display text-[15px] font-medium whitespace-nowrap text-gold">{card.price}</span>
          <span className="text-xs tracking-[0.05em] whitespace-nowrap text-white/35">{specs}</span>
        </div>
      </div>
    </Link>
  );
}
