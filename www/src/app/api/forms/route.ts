// POST /api/forms — recibe los formularios del sitio (contacto, ofrece-propiedad, newsletter, academy).
// Cuerpo JSON: { form: "<nombre>", ...campos }. Ver los esquemas en src/lib/forms.ts.
import { z } from "zod";
import { HONEYPOT_FIELD, formRequestSchema, type FormResult } from "@/lib/forms";
import { deliverSubmission } from "./deliver";
import { clientIp, rateLimit } from "./rate-limit";

const MAX_BODY_BYTES = 32 * 1024;

const reply = (body: FormResult, status: number, headers?: HeadersInit) => Response.json(body, { status, headers });

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return reply({ ok: false, error: "invalid_json" }, 415);
  }
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return reply({ ok: false, error: "too_large" }, 413);
  }

  const ip = clientIp(request.headers);
  const retryAfter = rateLimit(ip);
  if (retryAfter > 0) {
    return reply({ ok: false, error: "rate_limited" }, 429, { "Retry-After": String(retryAfter) });
  }

  let raw: string;
  let json: unknown;
  try {
    raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return reply({ ok: false, error: "too_large" }, 413);
    json = JSON.parse(raw);
  } catch {
    return reply({ ok: false, error: "invalid_json" }, 400);
  }

  // Honeypot: los humanos nunca ven ni llenan este campo.
  if (json && typeof json === "object" && HONEYPOT_FIELD in json) {
    const trap = (json as Record<string, unknown>)[HONEYPOT_FIELD];
    if (typeof trap !== "string" || trap.trim() !== "") return reply({ ok: false, error: "spam" }, 400);
  }

  const parsed = formRequestSchema.safeParse(json);
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return reply(
      { ok: false, error: "validation", fieldErrors: fieldErrors as Record<string, string[]> },
      422,
    );
  }

  try {
    await deliverSubmission({
      data: parsed.data,
      receivedAt: new Date().toISOString(),
      ip,
      userAgent: request.headers.get("user-agent") ?? "",
    });
  } catch (err) {
    console.error(`[forms] Error al entregar el formulario "${parsed.data.form}":`, err);
    return reply({ ok: false, error: "delivery_failed" }, 502);
  }

  return reply({ ok: true }, 200);
}
