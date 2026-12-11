import { SiteHeaderClient } from "./SiteHeaderClient";

/**
 * Header fijo de 72px (legacy/site-header.js + el <Nav/> propio de Inicio).
 * En "/" es transparente sobre el hero hasta bajar 60px; en el resto, sólido.
 * Las páginas deben dejar 72px de espacio arriba (salvo el hero de Inicio).
 */
export function SiteHeader() {
  return <SiteHeaderClient />;
}
