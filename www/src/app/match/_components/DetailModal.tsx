"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { routes, whatsappUrl } from "@/lib/site";
import { WhatsApp } from "@/components/ui/Icons";
import { detailRows, propDescription, regionShort, type Scored } from "./match-data";
import {
  ActionBtn,
  Badge,
  LIKE,
  LikeIcon,
  MAYBE,
  MaybeIcon,
  NOPE,
  NopeIcon,
  Spec,
  type Decision,
} from "./parts";

const H3 = "mb-3 text-[12px] tracking-[0.16em] text-gold uppercase";
const NAV =
  "absolute top-1/2 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-coal/55 text-[20px] text-white backdrop-blur-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

/** Ficha rápida de la carta (DetailModal). Diálogo modal con foco atrapado. */
export function DetailModal({ p, onClose, onAct }: { p: Scored; onClose: () => void; onAct: (d: Decision) => void }) {
  const [imgIdx, setImgIdx] = useState(0);
  const imgs = p.imgs;
  const boxRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const where = p.comuna && !p.title.includes(p.comuna) ? ", " + p.comuna : "";

  useEffect(() => {
    const prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      prevFocus?.focus();
    };
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab") return;
    const nodes = boxRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
    if (!nodes?.length) return;
    const first = nodes[0],
      last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      onClick={onClose}
      onKeyDown={onKeyDown}
      className="fixed inset-0 z-[1500] flex animate-[fade-in_.25s_cubic-bezier(0.16,1,0.3,1)_both] items-start justify-center overflow-y-auto bg-[rgba(10,10,9,0.78)] px-4 py-10 backdrop-blur-[6px]"
    >
      <div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="match-detail-title"
        onClick={(e) => e.stopPropagation()}
        className="mb-5 w-full max-w-[560px] animate-modal-in overflow-hidden rounded-2xl border border-gold/18 bg-coal shadow-[0_40px_90px_rgba(0,0,0,0.6)]"
      >
        <div className="relative bg-coal-2 pt-[66%]">
          <Image
            src={imgs[imgIdx]}
            alt={`${p.title}${where} — The Living Co.`}
            fill
            sizes="(max-width: 600px) 100vw, 560px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(14,13,11,0.5),transparent_40%)]" />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="absolute top-3.5 right-3.5 flex size-[38px] cursor-pointer items-center justify-center rounded-full border border-white/20 bg-coal/70 text-[20px] text-white backdrop-blur-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            ✕
          </button>
          <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 rounded-[40px] border border-gold/50 bg-coal/78 px-[13px] py-1.5">
            <Badge score={p.score} />
          </div>
          {imgs.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setImgIdx((x) => (x - 1 + imgs.length) % imgs.length)}
                aria-label="Foto anterior"
                className={`${NAV} left-3`}
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => setImgIdx((x) => (x + 1) % imgs.length)}
                aria-label="Foto siguiente"
                className={`${NAV} right-3`}
              >
                ›
              </button>
              <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
                {imgs.map((_, k) => (
                  <button
                    key={k}
                    type="button"
                    tabIndex={-1}
                    aria-label={`Foto ${k + 1}`}
                    onClick={() => setImgIdx(k)}
                    className={`h-[7px] cursor-pointer rounded border-0 p-0 transition-all duration-250 ${
                      k === imgIdx ? "w-[22px] bg-gold" : "w-[7px] bg-white/50"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="px-6 pt-6">
          <span className="mb-3 inline-block rounded-[2px] bg-gold px-[11px] py-[5px] text-[12px] font-bold tracking-[0.12em] text-coal uppercase">
            {p.op === "Venta" ? "En venta" : "Arriendo"}
          </span>
          <p className="mb-1.5 text-[12px] font-semibold tracking-[0.16em] text-gold-light uppercase">
            {p.comuna} · {regionShort(p.region)}
          </p>
          <h2 id="match-detail-title" className="mb-1.5 font-display text-[32px] leading-[1.08] font-medium text-ivory">
            {p.title}
          </h2>
          <p className="mb-5 font-display text-[26px] font-medium text-gold-light">{p.price}</p>
          <div className="mb-[22px] flex flex-wrap gap-[22px]">
            {p.beds != null && <Spec icon="bed">{p.beds} dormitorios</Spec>}
            {p.baths != null && <Spec icon="bath">{p.baths} baños</Spec>}
            {p.areaCons ? <Spec icon="area">{p.areaCons} m² const.</Spec> : null}
          </div>

          <h3 className={H3}>Por qué hace match contigo</h3>
          <div className="mb-6 flex flex-wrap gap-[7px]">
            {p.reasons.map((r, k) => (
              <span key={k} className="rounded-[30px] border border-gold/30 bg-gold/14 px-[13px] py-1.5 text-[13px] text-ivory/85">
                ✦ {r}
              </span>
            ))}
          </div>

          <h3 className={H3}>Descripción</h3>
          <p className="mb-[26px] text-[15px] leading-[1.75] whitespace-pre-line text-ivory/72">{propDescription(p)}</p>

          <h3 className={H3}>Detalles</h3>
          <dl className="m-0 mb-[26px] grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-ivory/8 bg-ivory/8">
            {detailRows(p).map(([k, v]) => (
              <div key={k} className="bg-coal px-[15px] py-[13px]">
                <dt className="mb-1 block text-[12px] tracking-[0.08em] text-ivory/45 uppercase">{k}</dt>
                <dd className="m-0 text-[15px] font-medium text-ivory">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mb-[22px] flex flex-wrap gap-4">
            <Link
              href={routes.propiedad(p.id)}
              target="_blank"
              className="border-b border-gold pb-0.5 text-[13px] font-semibold tracking-[0.1em] text-gold-light uppercase"
            >
              Ver ficha completa →
            </Link>
            <a
              href={whatsappUrl(`Hola, me interesa la propiedad "${p.title}" (${p.price}) que vi en el Match de la web.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-[7px] text-[13px] text-whatsapp"
            >
              <WhatsApp size={16} />
              Consultar por WhatsApp
            </a>
          </div>
        </div>

        <div className="sticky bottom-0 flex items-center justify-center gap-4 border-t border-ivory/8 bg-[linear-gradient(to_top,var(--color-coal)_70%,rgba(20,20,18,0))] px-6 py-4">
          <ActionBtn onClick={() => onAct("nope")} title="Pasar" size={54} color={NOPE} border="rgba(194,96,79,0.5)">
            <NopeIcon size={20} />
          </ActionBtn>
          <ActionBtn onClick={() => onAct("maybe")} title="Tal vez" size={46} color={MAYBE} border="rgba(201,169,110,0.5)">
            <MaybeIcon size={18} />
          </ActionBtn>
          <ActionBtn onClick={() => onAct("like")} title="Me gusta" size={60} color={LIKE} border="rgba(79,157,107,0.5)">
            <LikeIcon size={26} />
          </ActionBtn>
        </div>
      </div>
    </div>
  );
}
