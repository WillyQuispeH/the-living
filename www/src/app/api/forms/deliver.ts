// Entrega de formularios. Cada envío se guarda en disco (forms.jsonl) y además:
//  - contacto, propiedad y ofrece-propiedad: lead en Asset (ver asset-leads.ts)
//  - academy: planilla de Google
//  - todos: correo, si hay SMTP configurado
// Sólo servidor (usa nodemailer y fs).
import nodemailer, { type Transporter } from "nodemailer";
import { FIELD_LABELS, FORM_TITLES, HONEYPOT_FIELD, type FormRequest } from "@/lib/forms";
import { deliverLead } from "./asset-leads";
import { appendJsonl } from "./storage";

export interface Submission {
  data: FormRequest;
  receivedAt: string;
  ip: string;
  userAgent: string;
}

/** Campos a mostrar (sin `form` ni el honeypot), en el orden del esquema. */
function fieldEntries(data: FormRequest): [string, string][] {
  return Object.entries(data)
    .filter(([k]) => k !== "form" && k !== HONEYPOT_FIELD)
    .map(([k, v]) => [k, String(v ?? "")]);
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function replyTo(data: FormRequest): string | undefined {
  if ("email" in data) return data.email;
  if ("correo" in data) return data.correo;
  return undefined;
}

function subject(data: FormRequest): string {
  const who = "nombre" in data && data.nombre ? ` — ${data.nombre}` : "email" in data ? ` — ${data.email}` : "";
  return `[The Living] ${FORM_TITLES[data.form]}${who}`;
}

let transporter: Transporter | null = null;
function getTransporter(): Transporter {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT ?? 587);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS ?? "" } : undefined,
    });
  }
  return transporter;
}

async function sendEmail(s: Submission) {
  const entries = fieldEntries(s.data);
  const to = process.env.FORMS_TO ?? "contacto@theliving.cl";
  const from = process.env.FORMS_FROM ?? `The Living Co. <${process.env.SMTP_USER ?? "no-reply@theliving.cl"}>`;
  const title = FORM_TITLES[s.data.form];
  const textBody = [
    title,
    "",
    ...entries.map(([k, v]) => `${FIELD_LABELS[k] ?? k}: ${v || "—"}`),
    "",
    `Recibido: ${s.receivedAt} · IP: ${s.ip}`,
  ].join("\n");
  const htmlBody = `<h2 style="font-family:sans-serif">${escapeHtml(title)}</h2><table style="font-family:sans-serif;font-size:14px;border-collapse:collapse">${entries
    .map(
      ([k, v]) =>
        `<tr><th style="text-align:left;padding:6px 12px 6px 0;vertical-align:top;color:#7a7870">${escapeHtml(
          FIELD_LABELS[k] ?? k,
        )}</th><td style="padding:6px 0;white-space:pre-wrap">${escapeHtml(v || "—")}</td></tr>`,
    )
    .join("")}</table><p style="font-family:sans-serif;font-size:12px;color:#7a7870">Recibido: ${escapeHtml(
    s.receivedAt,
  )} · IP: ${escapeHtml(s.ip)}</p>`;

  await getTransporter().sendMail({
    to,
    from,
    replyTo: replyTo(s.data),
    subject: subject(s.data),
    text: textBody,
    html: htmlBody,
  });
}

async function saveToDisk(s: Submission) {
  const { [HONEYPOT_FIELD]: _hp, ...data } = s.data as FormRequest & Record<string, unknown>;
  void _hp;
  await appendJsonl("forms.jsonl", { ...s, data });
}

/**
 * Postulaciones de Academy: el sitio anterior las enviaba a una planilla de Google (Apps Script).
 * El navegador ya no puede hacerlo (CSP `connect-src 'self'`), así que el servidor las reenvía.
 * URL configurable con `ACADEMY_SHEETS_URL` (por defecto, la del sitio anterior; vacía = desactivado).
 * Los errores se registran pero no bloquean la entrega principal.
 */
const LEGACY_ACADEMY_SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbwZ9bNEjVAG1eJfAzXWyixIblNKTgKqscMb2BVAVK3Q-mGNeTtEDHnfKyRrNx6yGP2TDA/exec";

async function forwardAcademyToSheets(s: Submission) {
  const url = process.env.ACADEMY_SHEETS_URL ?? LEGACY_ACADEMY_SHEETS_URL;
  if (!url || s.data.form !== "academy") return;
  const { form: _form, [HONEYPOT_FIELD]: _hp, ...rest } = s.data as FormRequest & Record<string, unknown>;
  void _form;
  void _hp;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ ...rest, fecha: s.receivedAt, origen: "web-theliving-academy" }),
      signal: AbortSignal.timeout(8000),
    });
  } catch (err) {
    console.error("[forms] No se pudo reenviar la postulación a Google Sheets:", err);
  }
}

/** Entrega el formulario. Lanza sólo si no quedó en ninguna parte (disco, Asset o correo). */
export async function deliverSubmission(s: Submission): Promise<void> {
  const attempt = async (channel: string, fn: () => Promise<unknown>) => {
    try {
      await fn();
      return true;
    } catch (err) {
      console.error(`[forms] Falló la entrega por ${channel}:`, err);
      return false;
    }
  };
  // Primero el respaldo: lo demás puede fallar o tardar.
  const saved = await attempt("disco", () => saveToDisk(s));
  const [lead, emailed] = await Promise.all([
    deliverLead(s.data),
    process.env.SMTP_HOST ? attempt("correo", () => sendEmail(s)) : false,
    forwardAcademyToSheets(s),
  ]);
  if (!saved && !lead && !emailed) throw new Error("El formulario no se pudo guardar ni enviar");
}
