"use client";

import { usePathname } from "next/navigation";
import { routes } from "@/lib/site";
import { WhatsAppFloat } from "@/components/ui/WhatsAppFloat";

/** Páginas que en el sitio anterior tenían el botón flotante de WhatsApp. */
const WHATSAPP_FLOAT_PAGES: string[] = [routes.home, routes.comoFunciona, routes.ejecutivos, routes.ofrece];

/**
 * Capa global de elementos flotantes / ajustes móviles.
 *
 * Lo que hacía legacy/mobile-shell.js quedó repartido así:
 * - Drawer lateral + Esc + bloqueo de scroll → SiteHeaderClient.
 * - Footer en acordeón (≤760px) → FooterColumn.
 * - Inputs a 16px en móvil (sin zoom en iOS) y reducción de movimiento → globals.css.
 * - Ocultar efectos de cursor en pantallas táctiles → CursorAura.
 * Aquí sólo queda el botón flotante de WhatsApp de las páginas que lo tenían.
 */
export function MobileShell() {
  const pathname = usePathname();
  if (!pathname || !WHATSAPP_FLOAT_PAGES.includes(pathname)) return null;
  // En Equipo el botón va junto a la barra lateral de 300px (escritorio), como en legacy.
  return <WhatsAppFloat className={pathname === routes.ejecutivos ? "min-[1001px]:left-[328px]" : ""} />;
}
