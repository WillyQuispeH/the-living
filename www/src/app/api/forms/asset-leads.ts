// Formularios → Leads de Asset (POST /contacto, canal «Sitio web»). Sólo servidor.
// Lo que no se pueda enviar queda en leads-pendientes.jsonl y se reintenta solo, también al
// reiniciar el servidor (ver src/instrumentation.ts).
// Documentación: https://api-asset.portalfirma.cl/v1/publico/docs
import { FIELD_LABELS, type FormRequest } from "@/lib/forms";
import { findEntry } from "@/lib/properties/catalog";
import { getCatalog } from "@/lib/properties/server";
import { SITE_URL, routes } from "@/lib/site";
import { appendJsonl, readJsonl, writeJsonl } from "./storage";

const URL_CONTACTO = "https://api-asset.portalfirma.cl/v1/publico/contacto";
const PENDING = "leads-pendientes.jsonl";
/** Asset acepta 5 envíos por minuto, contados para todo el servidor. */
const RETRY_MS = 60_000;
const MAX_MESSAGE = 2000;

/**
 * Asset no tiene ambiente de pruebas: cada envío crea un lead real. Por eso sólo se envía desde el
 * sitio publicado, nunca cuando NEXT_PUBLIC_SITE_URL es local (yarn dev o Docker en tu equipo).
 */
const IS_LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(SITE_URL);

interface Lead {
  nombre: string;
  email?: string;
  telefono?: string;
  mensaje: string;
  pagina: string;
  /** Código de Asset: asocia el lead y avisa por WhatsApp al corredor a cargo. */
  propiedad?: string;
  operacion?: "venta" | "arriendo";
}

type LeadForm = Extract<FormRequest, { form: "contacto" | "propiedad" | "ofrece-propiedad" }>;

const isLeadForm = (d: FormRequest): d is LeadForm =>
  d.form === "contacto" || d.form === "propiedad" || d.form === "ofrece-propiedad";

const clip = (text: string) => (text.length > MAX_MESSAGE ? text.slice(0, MAX_MESSAGE - 1) + "…" : text);

function messageOf(d: Exclude<LeadForm, { form: "propiedad" }>): string {
  const line = (key: string, value: string) => (value ? `${FIELD_LABELS[key] ?? key}: ${value}` : "");
  const lines =
    d.form === "contacto"
      ? [line("interes", d.interes), d.mensaje]
      : [
          `Ofrece su propiedad (${d.operacion})`,
          ...(
            [
              "tipo",
              "comuna",
              "superficie_m2",
              "dormitorios",
              "banos",
              "precio_uf",
              "caracteristicas",
              "plazo",
              "canal_contacto",
              "notas",
            ] as const
          ).map((k) => line(k, d[k])),
        ];
  return clip(lines.filter(Boolean).join("\n"));
}

async function toLead(d: LeadForm): Promise<Lead> {
  const person = { nombre: d.nombre, email: d.email, ...(d.telefono ? { telefono: d.telefono } : {}) };
  if (d.form !== "propiedad") {
    return { ...person, mensaje: messageOf(d), pagina: SITE_URL + (d.form === "contacto" ? routes.home : routes.ofrece) };
  }
  const p = findEntry(await getCatalog(), d.propiedad);
  const about = p ? `${p.title} (${p.price})` : `la propiedad ${d.propiedad}`;
  return {
    ...person,
    mensaje: clip([`Solicita información de ${about}`, d.mensaje].filter(Boolean).join("\n")),
    pagina: SITE_URL + routes.propiedad(p?.id ?? d.propiedad),
    // El catálogo de respaldo no trae código: todas sus propiedades son "CV-<id>".
    ...(p ? { propiedad: p.code ?? `CV-${p.id}` } : {}),
    // Si está en venta y en arriendo, no se sabe cuál le interesa.
    ...(p?.ops.length === 1 ? { operacion: p.ops[0] === "Arriendo" ? "arriendo" : "venta" } : {}),
  };
}

/** "rejected": Asset no lo acepta tal como está; reintentar no sirve. */
async function post(lead: Lead): Promise<"sent" | "rejected"> {
  const res = await fetch(URL_CONTACTO, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Api-Key": process.env.ASSET_SECRET_KEY ?? "" },
    body: JSON.stringify(lead),
    signal: AbortSignal.timeout(8000),
  });
  if (res.ok) return "sent";
  const detail = `${res.status} ${(await res.text().catch(() => "")).slice(0, 300)}`;
  if (res.status === 400 || res.status === 404 || res.status === 422) {
    if (lead.propiedad) {
      // P. ej. la propiedad se retiró: el contacto vale igual, sin asociarla (el mensaje la nombra).
      console.warn(`[forms] Asset no aceptó la propiedad ${lead.propiedad} (${detail}): se envía sin asociarla.`);
      const { propiedad: _p, operacion: _o, ...rest } = lead;
      void _p;
      void _o;
      return post(rest);
    }
    console.error(`[forms] Asset rechazó un lead (${detail}). Queda sólo en forms.jsonl.`);
    return "rejected";
  }
  throw new Error(`Asset respondió ${detail}`);
}

// En globalThis: Next carga este módulo por separado en la ruta y en instrumentation.ts,
// y ambos usan la misma cola.
const state = ((globalThis as { __assetLeads?: { lock: Promise<unknown>; timer: NodeJS.Timeout | null } }).__assetLeads ??= {
  lock: Promise.resolve(),
  timer: null,
});

/** Las lecturas y escrituras de la cola van de a una. */
function exclusive<T>(fn: () => Promise<T>): Promise<T> {
  const run = state.lock.then(fn);
  state.lock = run.catch(() => {});
  return run;
}

function scheduleRetry() {
  if (state.timer) return;
  state.timer = setTimeout(() => {
    state.timer = null;
    void retryPendingLeads();
  }, RETRY_MS);
  state.timer.unref();
}

/** Envía los pendientes, del más antiguo al más nuevo, hasta el primer fallo. Nunca lanza. */
export async function retryPendingLeads(): Promise<void> {
  if (IS_LOCAL || !process.env.ASSET_SECRET_KEY) return;
  try {
    await exclusive(async () => {
      const queue = await readJsonl<Lead>(PENDING);
      const total = queue.length;
      while (queue.length) {
        try {
          await post(queue[0]);
        } catch (err) {
          console.error(`[forms] ${queue.length} leads pendientes de enviar a Asset:`, err);
          scheduleRetry();
          break;
        }
        queue.shift();
        await writeJsonl(PENDING, queue);
      }
      if (total > queue.length) console.info(`[forms] Leads pendientes procesados: ${total - queue.length}.`);
    });
  } catch (err) {
    console.error("[forms] No se pudo leer la cola de leads:", err);
    scheduleRetry();
  }
}

/**
 * Crea el lead en Asset si el formulario corresponde. Devuelve `true` si quedó enviado o en la cola;
 * `false` si no aplica o no se pudo. Nunca lanza.
 */
export async function deliverLead(data: FormRequest): Promise<boolean> {
  if (!process.env.ASSET_SECRET_KEY || !isLeadForm(data)) return false;
  const lead = await toLead(data);
  if (IS_LOCAL) {
    console.info("[forms] Sitio local: este lead NO se envió a Asset:", lead);
    return false;
  }
  try {
    return (await post(lead)) === "sent";
  } catch (err) {
    console.error("[forms] No se pudo enviar el lead a Asset; se reintentará:", err);
  }
  try {
    await exclusive(() => appendJsonl(PENDING, lead));
    scheduleRetry();
    return true;
  } catch (err) {
    console.error("[forms] No se pudo guardar el lead pendiente:", err);
    return false;
  }
}
