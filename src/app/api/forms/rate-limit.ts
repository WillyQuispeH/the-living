// Límite de envíos por IP en memoria (ventana fija). Suficiente para un único proceso
// (output "standalone" en Docker); con varias réplicas cada una lleva su propia cuenta.

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 8;
const MAX_TRACKED = 5000;

const hits = new Map<string, { count: number; reset: number }>();

function prune(now: number) {
  for (const [key, entry] of hits) if (entry.reset <= now) hits.delete(key);
}

/** Registra un intento. Devuelve los segundos a esperar si se superó el límite, o 0. */
export function rateLimit(key: string, now = Date.now()): number {
  if (hits.size > MAX_TRACKED) prune(now);
  const entry = hits.get(key);
  if (!entry || entry.reset <= now) {
    hits.set(key, { count: 1, reset: now + WINDOW_MS });
    return 0;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW ? Math.ceil((entry.reset - now) / 1000) : 0;
}

/** IP del cliente detrás del proxy (primer valor de X-Forwarded-For). */
export function clientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return headers.get("x-real-ip")?.trim() || "unknown";
}
