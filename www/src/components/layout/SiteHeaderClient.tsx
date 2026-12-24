"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { NAV_LINKS, routes, site, whatsappUrl } from "@/lib/site";
import { useFavorites, useFavoritesCount } from "@/stores/favorites";
import { useUi } from "@/stores/ui";
import { Heart, MapIcon, WhatsApp } from "@/components/ui/Icons";

/* ── Helpers ───────────────────────────────────────────────── */

function isActive(pathname: string, match: string[]) {
  return match.some((m) => (m === "/" ? pathname === "/" : pathname === m || pathname.startsWith(`${m}/`)));
}

const SCROLL_THRESHOLD = 60;

function subscribeScroll(cb: () => void) {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
}

/** true cuando la página bajó más de 60px (Nav de Inicio). En el servidor: false. */
function useScrolled() {
  return useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > SCROLL_THRESHOLD,
    () => false,
  );
}

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold";

/* ── Logo (imagen externa con texto de respaldo) ───────────── */

function Logo() {
  const [failed, setFailed] = useState(false);
  return (
    <Link href={routes.home} className={`flex items-center gap-[10px] ${focusRing}`} aria-label="The Living Co. — Inicio">
      {failed ? (
        <span className="font-display text-[20px] font-normal tracking-[0.04em] text-white">The Living Co.</span>
      ) : (
        <Image
          src={site.logo}
          alt="The Living Co."
          width={180}
          height={60}
          preload
          onError={() => setFailed(true)}
          className="h-[60px] w-auto brightness-0 invert"
        />
      )}
    </Link>
  );
}

/* ── Favoritos con contador animado ────────────────────────── */

function FavoritesLink() {
  const count = useFavoritesCount();
  const [bounce, setBounce] = useState(0);

  // Rebote sólo cuando el usuario agrega (no al hidratar desde localStorage).
  useEffect(
    () =>
      useFavorites.subscribe((s, prev) => {
        if (useFavorites.persist.hasHydrated() && s.items.length > prev.items.length) setBounce((n) => n + 1);
      }),
    [],
  );

  return (
    <Link
      href={routes.favoritos}
      aria-label={count > 0 ? `Mis favoritos (${count})` : "Mis favoritos"}
      title="Mis favoritos"
      className={`relative inline-flex items-center justify-center px-[2px] py-1 text-gold transition-opacity duration-200 hover:opacity-75 ${focusRing}`}
    >
      <Heart size={20} />
      {count > 0 ? (
        <span
          key={bounce}
          aria-hidden="true"
          className={`absolute -top-1 -right-2 flex h-4 min-w-4 items-center justify-center rounded-lg bg-gold px-1 text-[9px] leading-none font-bold text-coal ${
            bounce > 0 ? "animate-fav-bounce" : ""
          }`}
        >
          {count}
        </span>
      ) : null}
    </Link>
  );
}

/* ── Header + drawer ───────────────────────────────────────── */

export function SiteHeaderClient() {
  const pathname = usePathname() ?? "/";
  const isHome = pathname === "/";
  const scrolled = useScrolled();
  const solid = !isHome || scrolled;

  const open = useUi((s) => s.drawerOpen);
  const openDrawer = useUi((s) => s.openDrawer);
  const closeDrawer = useUi((s) => s.closeDrawer);

  const burgerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Esc cierra, bloqueo de scroll del body y manejo de foco.
  useEffect(() => {
    if (!open) return;
    const burger = burgerRef.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      burger?.focus();
    };
  }, [open, closeDrawer]);

  // Si se pasa a escritorio con el drawer abierto, cerrarlo.
  useEffect(() => {
    if (!open) return;
    const mq = window.matchMedia("(min-width: 1240px)");
    const onChange = () => {
      if (mq.matches) closeDrawer();
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [open, closeDrawer]);

  const favActive = pathname === routes.favoritos;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[1000] px-[clamp(16px,4vw,40px)] font-sans transition-[background-color,backdrop-filter,border-color] duration-[400ms] ${
          solid
            ? "border-b border-[rgba(201,169,110,0.15)] bg-[rgba(20,20,18,0.96)] backdrop-blur-[12px]"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between">
          <Logo />

          <nav aria-label="Principal" className="hidden items-center gap-8 nav:flex max-[1450px]:gap-3">
            {NAV_LINKS.map((l) => {
              const active = isActive(pathname, l.match);
              return (
                <Link
                  key={l.label}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={`border-b pb-[2px] text-[11px] tracking-[0.1em] whitespace-nowrap uppercase transition-colors duration-200 ${focusRing} ${
                    active
                      ? "border-gold font-semibold text-gold"
                      : "border-transparent font-medium text-white/80 hover:text-white"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
            <Link
              href={routes.mapa}
              aria-label="Ver mapa de propiedades"
              className={`inline-flex items-center gap-[7px] rounded-[22px] border border-gold px-4 py-2 text-[11px] font-semibold tracking-[0.1em] whitespace-nowrap text-gold uppercase transition-colors duration-200 hover:bg-gold hover:text-coal max-[1450px]:px-3 ${focusRing}`}
            >
              <MapIcon size={15} />
              Ver mapa
            </Link>
            <FavoritesLink />
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Escríbenos por WhatsApp"
              className={`flex size-[38px] items-center justify-center rounded-full bg-whatsapp text-white transition-[transform,box-shadow] duration-200 hover:scale-[1.12] hover:shadow-[0_4px_18px_rgba(37,211,102,0.45)] ${focusRing}`}
            >
              <WhatsApp size={20} />
            </a>
          </nav>

          <button
            ref={burgerRef}
            type="button"
            onClick={open ? closeDrawer : openDrawer}
            aria-label="Menú"
            aria-expanded={open}
            aria-controls="site-drawer"
            className={`flex flex-col gap-[5px] border-0 bg-transparent p-2 nav:hidden ${focusRing}`}
          >
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={`block h-[1.5px] w-[22px] bg-white transition-all duration-300 ${
                  open && i === 0 ? "translate-x-1 translate-y-[5px] rotate-45" : ""
                } ${open && i === 1 ? "opacity-0" : ""} ${open && i === 2 ? "translate-x-1 -translate-y-[5px] -rotate-45" : ""}`}
              />
            ))}
          </button>
        </div>
      </header>

      {/* Fuera del <header>: su backdrop-filter crea un containing block y rompería position:fixed. */}
      <MobileDrawer
        variant={isHome ? "side" : "full"}
        open={open}
        pathname={pathname}
        favActive={favActive}
        onClose={closeDrawer}
        closeRef={closeRef}
      />
    </>
  );
}

/* ── Drawer móvil (<1240px) ────────────────────────────────── */

interface DrawerProps {
  /** `full`: pantalla completa (site-header.js). `side`: panel lateral derecho (Inicio + mobile-shell.js). */
  variant: "full" | "side";
  open: boolean;
  pathname: string;
  favActive: boolean;
  onClose: () => void;
  closeRef: RefObject<HTMLButtonElement | null>;
}

function MobileDrawer({ variant, open, pathname, favActive, onClose, closeRef }: DrawerProps) {
  const side = variant === "side";

  const linkCls = side
    ? "block border-b border-white/5 py-4 text-[13px] tracking-[0.14em] uppercase"
    : "border-b border-white/[0.06] py-[18px] text-[14px] tracking-[0.12em] uppercase";
  const ctaCls = side
    ? "mt-5 block rounded-[2px] bg-gold px-5 py-[14px] text-center text-[13px] font-semibold tracking-[0.14em] text-coal-deep uppercase"
    : "mt-[18px] border border-gold py-[18px] text-center text-[14px] tracking-[0.12em] text-gold uppercase";

  const links = (
    <>
      {NAV_LINKS.map((l) => {
        const active = isActive(pathname, l.match);
        return (
          <Link
            key={l.label}
            href={l.href}
            onClick={onClose}
            aria-current={active ? "page" : undefined}
            className={`${linkCls} ${active ? "text-gold" : "text-white/85"} ${focusRing}`}
          >
            {l.label}
          </Link>
        );
      })}
      <Link
        href={routes.favoritos}
        onClick={onClose}
        aria-current={favActive ? "page" : undefined}
        className={`${linkCls} ${favActive ? "text-gold" : "text-white/85"} ${focusRing}`}
      >
        Mis Favoritos
      </Link>
      <Link href={routes.mapa} onClick={onClose} className={`${ctaCls} ${focusRing}`}>
        Ver mapa de propiedades
      </Link>
      <Link href={routes.ofrece} onClick={onClose} className={`${ctaCls} ${focusRing}`}>
        Ofrece tu propiedad
      </Link>
    </>
  );

  const closeBtn = (
    <button
      ref={closeRef}
      type="button"
      onClick={onClose}
      aria-label="Cerrar"
      className={`absolute flex size-9 items-center justify-center border-0 bg-transparent text-[24px] text-white ${
        side ? "top-[18px] right-[18px]" : "top-6 right-8"
      } ${focusRing}`}
    >
      ✕
    </button>
  );

  if (side) {
    return (
      <>
        <div
          aria-hidden="true"
          onClick={onClose}
          className={`fixed inset-0 z-[1099] bg-black/55 backdrop-blur-[4px] transition-opacity duration-[320ms] nav:hidden ${
            open ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        />
        <div
          id="site-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menú"
          inert={!open}
          className={`fixed top-0 right-0 bottom-0 z-[1100] flex w-[85vw] max-w-[320px] flex-col overflow-y-auto overscroll-contain border-l border-gold/20 bg-[#09080A] px-7 pt-20 pb-7 font-sans shadow-[-24px_0_60px_rgba(0,0,0,0.5)] transition-[transform,visibility] duration-[320ms] ease-[cubic-bezier(0.4,0,0.2,1)] nav:hidden ${
            open ? "visible translate-x-0" : "invisible translate-x-full"
          }`}
        >
          {closeBtn}
          {links}
        </div>
      </>
    );
  }

  if (!open) return null;
  return (
    <div
      id="site-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="Menú"
      className="fixed inset-0 z-[3000] flex animate-[fade-in_0.25s_ease_both] flex-col overflow-y-auto overscroll-contain bg-[rgba(10,10,8,0.97)] px-10 pt-20 pb-10 font-sans backdrop-blur-[10px] nav:hidden"
    >
      {closeBtn}
      {links}
    </div>
  );
}
