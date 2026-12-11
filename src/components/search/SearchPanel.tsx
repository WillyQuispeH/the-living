"use client";

import { useEffect, useEffectEvent, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";

/** Ancho de pantalla bajo el cual el panel se abre como hoja inferior (bottom sheet). */
export const SHEET_MAX_WIDTH = 720;

interface SearchPanelProps {
  /** Contenedor del campo que abre el panel (el panel se alinea bajo él). */
  anchorRef: RefObject<HTMLElement | null>;
  /** Ancho mínimo 360px en vez de 320px. */
  wide?: boolean;
  /** Se llama al terminar la animación de cierre. */
  onClose: () => void;
  /** Nombre accesible del panel. */
  label: string;
  children: ReactNode;
}

interface Pos {
  top: number;
  left: number;
  width: number;
}

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Panel desplegable del buscador (legacy `Panel`): se monta en <body> con
 * posición absoluta bajo su campo; en pantallas ≤720px es una hoja inferior
 * con fondo. Se cierra con clic fuera, Escape o el fondo, con animación.
 */
export function SearchPanel({ anchorRef, wide = false, onClose, label, children }: SearchPanelProps) {
  const [pos, setPos] = useState<Pos | null>(null);
  const [isSheet, setIsSheet] = useState(false);
  const [closing, setClosing] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const focused = useRef(false);

  // Posición: bajo el campo, sin salirse por la derecha; se recalcula con scroll/resize.
  useEffect(() => {
    const compute = () => {
      const sheet = window.innerWidth <= SHEET_MAX_WIDTH;
      setIsSheet(sheet);
      const anchor = anchorRef.current;
      if (sheet || !anchor) {
        setPos(sheet ? { top: 0, left: 0, width: 0 } : null);
        return;
      }
      const r = anchor.getBoundingClientRect();
      const width = Math.max(wide ? 360 : 320, r.width);
      let left = r.left + window.scrollX;
      if (left + width > window.innerWidth - 16) left = Math.max(16, r.right + window.scrollX - width);
      setPos({ top: r.bottom + window.scrollY + 10, left, width });
    };
    const raf = requestAnimationFrame(compute);
    window.addEventListener("resize", compute);
    window.addEventListener("scroll", compute, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", compute);
      window.removeEventListener("scroll", compute, true);
    };
  }, [anchorRef, wide]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const close = (restoreFocus: boolean) => {
    if (closing) return;
    setClosing(true);
    if (restoreFocus) anchorRef.current?.querySelector<HTMLElement>("button")?.focus();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = reduced ? 100 : isSheet ? 220 : 160;
    closeTimer.current = setTimeout(onClose, dur);
  };
  const requestClose = useEffectEvent(close);

  // Clic fuera (que no sea en el propio campo) y Escape.
  useEffect(() => {
    const out = (e: MouseEvent) => {
      const t = e.target as Node | null;
      if (t && (panelRef.current?.contains(t) || anchorRef.current?.contains(t))) return;
      requestClose(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") requestClose(true);
    };
    document.addEventListener("mousedown", out);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", out);
      document.removeEventListener("keydown", esc);
    };
  }, [anchorRef]);

  // Al aparecer, lleva el foco al panel (vive al final de <body>) para que se pueda usar con teclado.
  useEffect(() => {
    if (!pos || focused.current || !panelRef.current) return;
    focused.current = true;
    if (panelRef.current.contains(document.activeElement)) return;
    panelRef.current.querySelector<HTMLElement>(FOCUSABLE)?.focus({ preventScroll: true });
  }, [pos]);

  if (!pos) return null;

  const anim = isSheet
    ? closing
      ? "animate-sheet-out origin-bottom"
      : "animate-sheet-in origin-bottom"
    : closing
      ? "animate-panel-out origin-top"
      : "animate-panel-in origin-top";

  return createPortal(
    <>
      {isSheet ? (
        <div
          aria-hidden="true"
          onClick={() => close(true)}
          className="fixed inset-0 z-[9998] animate-[fade-in_200ms_cubic-bezier(0.16,1,0.3,1)_both] bg-black/45"
        />
      ) : null}
      <div
        ref={panelRef}
        role="dialog"
        aria-label={label}
        data-state={closing ? "closing" : "open"}
        className={`z-[9999] font-sans backdrop-blur-[24px] ${anim} ${
          isSheet
            ? "fixed inset-x-0 bottom-0 max-h-[70vh] overflow-y-auto rounded-t-[12px] border-t border-white/10 bg-[rgba(15,14,16,0.98)] px-[22px] pt-6 pb-[calc(28px+env(safe-area-inset-bottom))] shadow-[0_-24px_60px_-10px_rgba(0,0,0,0.7)]"
            : "absolute rounded-[2px] border border-white/10 bg-[rgba(15,14,16,0.96)] p-[22px] shadow-[0_24px_60px_-10px_rgba(0,0,0,0.7),0_0_0_1px_rgba(212,175,122,0.05)]"
        }`}
        style={isSheet ? undefined : { top: pos.top, left: pos.left, width: pos.width }}
      >
        {isSheet ? <div aria-hidden="true" className="mx-auto mb-[18px] h-1 w-9 rounded-[2px] bg-white/18" /> : null}
        {children}
      </div>
    </>,
    document.body,
  );
}
