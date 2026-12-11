"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import Image from "next/image";

const ROUND_BTN =
  "flex cursor-pointer items-center justify-center rounded-full border border-white/18 bg-white/8 text-white transition-colors duration-200 hover:bg-white/18 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";
const ARROW = `${ROUND_BTN} absolute top-1/2 z-[2] size-[54px] -translate-y-1/2 text-[22px] max-[760px]:size-[42px] max-[760px]:text-[18px]`;

/**
 * Visor de fotos a pantalla completa (Lightbox). Diálogo modal: Esc cierra,
 * ← → cambian de foto, el foco queda atrapado dentro y vuelve al cerrar.
 */
export function Lightbox({ images, startIdx, onClose }: { images: string[]; startIdx: number; onClose: () => void }) {
  const [idx, setIdx] = useState(startIdx);
  const total = images.length;
  const touchStart = useRef<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const go = (d: number) => setIdx((i) => (i + d + total) % total);

  // Bloqueo de scroll + foco inicial / devolución del foco.
  useEffect(() => {
    const prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus();
    };
  }, []);

  // Miniatura activa siempre visible.
  useEffect(() => {
    const el = thumbsRef.current?.children[idx];
    if (el instanceof HTMLElement) {
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: smooth ? "smooth" : "auto" });
    }
  }, [idx]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
    } else if (e.key === "ArrowLeft") go(-1);
    else if (e.key === "ArrowRight") go(1);
    else if (e.key === "Tab") {
      const nodes = dialogRef.current?.querySelectorAll<HTMLElement>("button:not([disabled])");
      if (!nodes || !nodes.length) return;
      const first = nodes[0],
        last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const onTouchStart = (e: TouchEvent) => {
    touchStart.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (touchStart.current == null) return;
    const dx = e.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    touchStart.current = null;
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Galería de fotos de la propiedad"
      onKeyDown={onKeyDown}
      onClick={onClose}
      className="fixed inset-0 z-[3000] flex animate-[fade-in_0.25s_both] flex-col bg-[rgba(8,8,6,0.96)] backdrop-blur-[6px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex items-center justify-between px-8 py-5 text-[12.5px] tracking-[0.16em] text-white uppercase max-[760px]:px-5 max-[760px]:py-3.5"
      >
        <span className="text-white/77">The Living Co. — Galería</span>
        <span aria-live="polite">
          {idx + 1} / {total}
        </span>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Cerrar galería" className={`${ROUND_BTN} size-10 text-[22px]`}>
          ×
        </button>
      </div>
      <div
        onClick={(e) => e.stopPropagation()}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="relative flex min-h-0 flex-1 items-center justify-center px-20 max-[760px]:px-3"
      >
        <button type="button" onClick={() => go(-1)} aria-label="Foto anterior" className={`${ARROW} left-6 max-[760px]:left-1.5`}>
          ‹
        </button>
        <div className="relative size-full">
          <Image
            key={idx}
            src={images[idx]}
            alt={`Foto ${idx + 1} de ${total} — galería de la propiedad, The Living Co.`}
            fill
            quality={85}
            sizes="100vw"
            className="animate-[fade-in_0.3s_both] object-contain"
          />
        </div>
        <button type="button" onClick={() => go(1)} aria-label="Foto siguiente" className={`${ARROW} right-6 max-[760px]:right-1.5`}>
          ›
        </button>
      </div>
      <div
        ref={thumbsRef}
        onClick={(e) => e.stopPropagation()}
        className="flex gap-2 overflow-x-auto px-8 pt-[18px] pb-[26px] [justify-content:safe_center] [&::-webkit-scrollbar]:h-1"
      >
        {images.map((src, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setIdx(i)}
            aria-label={`Ver foto ${i + 1}`}
            aria-current={i === idx ? "true" : undefined}
            className={`relative h-[60px] flex-[0_0_86px] cursor-pointer border-2 p-0 transition-[opacity,transform] duration-200 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white max-[760px]:h-11 max-[760px]:flex-[0_0_60px] ${
              i === idx ? "border-gold opacity-100" : "border-transparent opacity-45 hover:opacity-80"
            }`}
          >
            <Image src={src} alt="" fill sizes="86px" quality={60} className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
