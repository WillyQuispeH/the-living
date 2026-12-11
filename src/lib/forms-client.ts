// Envío de formularios desde el navegador a POST /api/forms.
import type { FormInput, FormName, FormResult } from "./forms";

/**
 * Envía un formulario. Nunca lanza: los errores de red se devuelven como
 * `{ ok: false, error: "network" }`.
 *
 * @example
 *   const res = await submitForm("contacto", { nombre, email, telefono, interes, mensaje });
 *   if (!res.ok && res.error === "validation") showErrors(res.fieldErrors);
 */
export async function submitForm<F extends FormName>(form: F, data: FormInput<F>): Promise<FormResult> {
  try {
    const res = await fetch("/api/forms", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...data, form }),
    });
    const json: unknown = await res.json().catch(() => null);
    if (json && typeof json === "object" && "ok" in json) return json as FormResult;
    return res.ok ? { ok: true } : { ok: false, error: "delivery_failed" };
  } catch {
    return { ok: false, error: "network" };
  }
}
