"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { routes } from "@/lib/site";
import { useCookieConsent } from "@/stores/ui";

const subscribeHydration = (cb: () => void) => useCookieConsent.persist.onFinishHydration(cb);
const getHydrated = () => useCookieConsent.persist.hasHydrated();
const getServerHydrated = () => false;

/**
 * Barra de cookies (legacy/site-shell.js). Igual que antes, sólo en Inicio y
 * sólo si aún no hay una decisión guardada en `theliving_cookies_accepted`.
 */
export function CookieBanner() {
  const pathname = usePathname();
  const hydrated = useSyncExternalStore(subscribeHydration, getHydrated, getServerHydrated);
  const choice = useCookieConsent((s) => s.choice);
  const setChoice = useCookieConsent((s) => s.setChoice);
  const [closing, setClosing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  if (pathname !== routes.home || !hydrated || choice) return null;

  const dismiss = (value: "accepted" | "rejected") => {
    setClosing(true);
    timer.current = setTimeout(() => setChoice(value), 450);
  };

  return (
    <div
      role="region"
      aria-label="Aviso de cookies"
      className={`fixed inset-x-0 bottom-0 z-[9999] flex flex-wrap items-center justify-between gap-6 border-t border-gold/30 bg-[#1A1612] px-[clamp(20px,4vw,40px)] py-[18px] font-sans shadow-[0_-8px_32px_rgba(0,0,0,0.4)] transition-[transform,opacity] duration-[400ms] ease-[cubic-bezier(0.4,0,0.2,1)] max-[681px]:flex-col max-[681px]:items-stretch ${
        closing ? "pointer-events-none translate-y-full opacity-0" : "translate-y-0 opacity-100"
      }`}
    >
      <p className="min-w-[280px] flex-1 text-[14.5px] leading-[1.6] font-normal text-cream/78 max-[681px]:min-w-0">
        Utilizamos cookies para mejorar tu experiencia. Al continuar navegando, aceptas nuestra{" "}
        <Link
          href={`${routes.legal}#cookies`}
          className="text-gold underline decoration-1 underline-offset-[3px] hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          Política de cookies
        </Link>
        .
      </p>
      <div className="flex flex-wrap gap-[10px]">
        <button
          type="button"
          onClick={() => dismiss("rejected")}
          className="cursor-pointer border border-white/25 bg-transparent px-[22px] py-3 font-sans text-[12.5px] font-semibold tracking-[0.16em] text-white/85 uppercase transition-all duration-200 hover:border-white hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold max-[681px]:flex-1"
        >
          Solo esenciales
        </button>
        <button
          type="button"
          onClick={() => dismiss("accepted")}
          className="cursor-pointer border border-gold bg-gold px-[22px] py-3 font-sans text-[12.5px] font-semibold tracking-[0.16em] text-[#09080A] uppercase transition-all duration-200 hover:border-[#dab87f] hover:bg-[#dab87f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white max-[681px]:flex-1"
        >
          Aceptar
        </button>
      </div>
    </div>
  );
}
