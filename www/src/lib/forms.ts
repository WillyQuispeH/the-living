// Esquemas compartidos (cliente y servidor) de los formularios del sitio.
// Reemplazan a Netlify Forms: los nombres de campos son los mismos que enviaba el sitio
// anterior (legacy/index.html y legacy/OfreceTuPropiedad.html, `fetch("/")` en sus bundles).
// Este módulo no importa nada de servidor: se puede usar en componentes cliente.
import { z } from "zod";

export const FORM_NAMES = ["contacto", "propiedad", "ofrece-propiedad", "newsletter", "academy"] as const;
export type FormName = (typeof FORM_NAMES)[number];

/** Nombre del campo trampa (honeypot) que debe llegar vacío. */
export const HONEYPOT_FIELD = "bot-field";

const text = (max: number) => z.string().trim().max(max);
const required = (max: number, message = "Requerido") => text(max).min(1, message);
const optionalText = (max: number) => text(max).optional().default("");
const email = z.string().trim().max(254).pipe(z.email("Email inválido"));
const phone = text(40).refine((v) => v.replace(/\D/g, "").length >= 8, "Ingresa un teléfono válido");
const honeypot = { [HONEYPOT_FIELD]: z.string().max(500).optional() };

/** Portada → "Contacto" (Netlify form "contacto"). */
export const contactoSchema = z.object({
  form: z.literal("contacto"),
  ...honeypot,
  nombre: required(120),
  email,
  telefono: optionalText(40),
  /** "¿Qué te interesa?": Comprar una propiedad, Arrendar, Vender mi propiedad… */
  interes: optionalText(80),
  mensaje: required(5000),
});

/** Ficha de propiedad → "Solicitar información". */
export const propiedadSchema = z.object({
  form: z.literal("propiedad"),
  ...honeypot,
  /** Id de la ficha (/propiedad/:id). El código de Asset lo busca el servidor. */
  propiedad: z.string().regex(/^-?\d{1,12}$/),
  nombre: required(120),
  telefono: phone,
  email,
  mensaje: optionalText(5000),
});

/** "Ofrece tu propiedad" (Netlify form "ofrece-propiedad"). */
export const ofrecePropiedadSchema = z.object({
  form: z.literal("ofrece-propiedad"),
  ...honeypot,
  /** "Vender" | "Arrendar". */
  operacion: required(40, "Selecciona si quieres vender o arrendar"),
  tipo: required(60, "Selecciona el tipo de propiedad"),
  comuna: required(80, "Selecciona la comuna"),
  superficie_m2: required(40, "Indica la superficie aproximada"),
  dormitorios: optionalText(20),
  banos: optionalText(20),
  precio_uf: optionalText(40),
  /** Lista separada por comas (también se acepta un arreglo). */
  caracteristicas: z
    .union([z.array(text(80)).max(40), text(2000)])
    .optional()
    .transform((v) => (Array.isArray(v) ? v.join(", ") : (v ?? ""))),
  nombre: required(120, "Ingresa tu nombre"),
  telefono: phone,
  email,
  plazo: optionalText(80),
  canal_contacto: optionalText(80),
  notas: optionalText(5000),
  /** Debe aceptar ser contactado ("Sí" o `true`). */
  acepta_contacto: z
    .union([z.boolean(), z.string()])
    .refine((v) => v === true || v === "Sí" || v === "Si" || v === "true", "Debes aceptar los términos para continuar")
    .transform(() => "Sí" as const),
});

/** Suscripción a la revista / newsletter. */
export const newsletterSchema = z.object({
  form: z.literal("newsletter"),
  ...honeypot,
  email,
  nombre: optionalText(120),
  /** Desde dónde se suscribió (p. ej. "footer", "revista"). */
  origen: optionalText(60),
});

/** Postulación a la lista previa de The Living Academy. */
export const academySchema = z.object({
  form: z.literal("academy"),
  ...honeypot,
  nombre: required(80, "Ingresa tu nombre").refine((v) => v.length > 1, "Ingresa tu nombre"),
  apellido: required(80, "Ingresa tu apellido").refine((v) => v.length > 1, "Ingresa tu apellido"),
  correo: email,
  whatsapp: phone,
  instagram: required(60, "Ingresa tu usuario de Instagram"),
  motivacion: required(120, "Selecciona una opción"),
  experiencia: required(120, "Selecciona una opción"),
  ciudad: required(120, "Selecciona una opción"),
  inversion: required(120, "Selecciona una opción"),
  presupuesto: required(120, "Selecciona una opción"),
  canal: required(120, "Selecciona una opción"),
  /** Camino elegido en la portada: "cero" | "corredor". */
  ruta: optionalText(20),
});

export const formSchemas = {
  contacto: contactoSchema,
  propiedad: propiedadSchema,
  "ofrece-propiedad": ofrecePropiedadSchema,
  newsletter: newsletterSchema,
  academy: academySchema,
} as const;

/** Cuerpo del POST /api/forms. */
export const formRequestSchema = z.discriminatedUnion("form", [
  contactoSchema,
  propiedadSchema,
  ofrecePropiedadSchema,
  newsletterSchema,
  academySchema,
]);

export type FormRequest = z.output<typeof formRequestSchema>;
export type ContactoForm = z.output<typeof contactoSchema>;
export type PropiedadForm = z.output<typeof propiedadSchema>;
export type OfrecePropiedadForm = z.output<typeof ofrecePropiedadSchema>;
export type NewsletterForm = z.output<typeof newsletterSchema>;
export type AcademyForm = z.output<typeof academySchema>;

/** Datos que el cliente envía para un formulario (sin el discriminante `form`). */
export type FormInput<F extends FormName> = Omit<z.input<(typeof formSchemas)[F]>, "form">;

/** Respuesta de POST /api/forms. */
export type FormResult =
  | { ok: true }
  | {
      ok: false;
      error: "invalid_json" | "validation" | "spam" | "rate_limited" | "too_large" | "delivery_failed" | "network";
      /** Errores por campo cuando `error === "validation"`. */
      fieldErrors?: Record<string, string[]>;
    };

/** Etiquetas legibles para el correo / registro. */
export const FIELD_LABELS: Record<string, string> = {
  nombre: "Nombre",
  apellido: "Apellido",
  email: "Email",
  correo: "Correo",
  telefono: "Teléfono",
  whatsapp: "WhatsApp",
  instagram: "Instagram",
  interes: "Interés",
  propiedad: "Propiedad",
  mensaje: "Mensaje",
  operacion: "Operación",
  tipo: "Tipo de propiedad",
  comuna: "Comuna",
  superficie_m2: "Superficie (m²)",
  dormitorios: "Dormitorios",
  banos: "Baños",
  precio_uf: "Precio esperado (UF)",
  caracteristicas: "Características",
  plazo: "Plazo",
  canal_contacto: "Canal de contacto preferido",
  notas: "Notas",
  acepta_contacto: "Acepta ser contactado",
  origen: "Origen",
  motivacion: "Motivación",
  experiencia: "Experiencia",
  ciudad: "Ciudad / región",
  inversion: "¿Invertiría en su formación?",
  presupuesto: "Presupuesto",
  canal: "Cómo nos encontró",
  ruta: "Camino elegido",
};

export const FORM_TITLES: Record<FormName, string> = {
  contacto: "Nuevo mensaje de contacto",
  propiedad: "Nueva consulta por una propiedad",
  "ofrece-propiedad": "Nueva propiedad ofrecida",
  newsletter: "Nueva suscripción a la revista",
  academy: "Nueva postulación a The Living Academy",
};
