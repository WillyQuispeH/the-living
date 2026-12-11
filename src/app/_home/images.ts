// Hosts que next/image puede optimizar (deben coincidir con images.remotePatterns de next.config.ts).
// Las fotos que lleguen de otro host (p. ej. por la sincronización en vivo) se sirven sin optimizar
// en vez de romper el render.
const OPTIMIZABLE_HOSTS = new Set(["demoazimg.prop360.cl", "www.theliving.cl", "images.unsplash.com", "img.youtube.com", "i.ytimg.com"]);

export function canOptimize(src: string): boolean {
  if (src.startsWith("/")) return true;
  try {
    const u = new URL(src);
    return u.protocol === "https:" && OPTIMIZABLE_HOSTS.has(u.hostname);
  } catch {
    return false;
  }
}
