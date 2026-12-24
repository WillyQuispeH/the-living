"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Mail, Phone, Pin } from "@/components/ui/Icons";
import { HONEYPOT_FIELD } from "@/lib/forms";
import { submitForm } from "@/lib/forms-client";
import { site, whatsappUrl } from "@/lib/site";
import { useInView, useMagnetic } from "./hooks";
import { CONTACT_INTERESTS } from "./content";

const EASE = "ease-[cubic-bezier(0.16,1,0.3,1)]";

const CONTACT_ROWS = [
  {
    icon: Pin,
    label: "Dirección",
    val: `${site.address.street}, ${site.address.locality}`,
    href: "https://maps.google.com/?q=Av.+Presidente+Kennedy+7600,+Vitacura",
    external: true,
  },
  { icon: Mail, label: "Email", val: site.email, href: `mailto:${site.email}`, external: false },
  { icon: Phone, label: "Teléfono", val: site.phoneDisplay, href: `tel:${site.phone}`, external: false },
] as const;

/** "Conversemos — Encuentra tu propiedad ideal" (legacy `Contact`, sección #contacto). */
export function Contact() {
  const [ref, inView] = useInView(0.1);
  return (
    <section
      id="contacto"
      aria-labelledby="contacto-title"
      className="bg-coal px-16 py-32 max-[901px]:px-7 max-[901px]:py-[72px] max-[601px]:px-5 max-[601px]:py-14"
    >
      <div className="mx-auto max-w-site">
        <div className="grid grid-cols-2 items-start gap-20 max-[901px]:grid-cols-1 max-[901px]:gap-12">
          <div ref={ref}>
            <p
              className={`mb-4 font-sans text-[12px] font-bold tracking-[0.2em] text-gold uppercase transition-opacity duration-700 ${
                inView ? "opacity-100" : "opacity-0"
              }`}
            >
              Conversemos
            </p>
            <h2
              id="contacto-title"
              data-parallax-heading=""
              className={`mb-8 font-display text-[clamp(38px,3.8vw,56px)] leading-[1.15] font-medium text-white transition-all delay-100 duration-[800ms] [&_em]:font-medium [&_em]:text-gold ${
                inView ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
              }`}
            >
              Encuentra tu
              <br />
              <em>propiedad ideal</em>
            </h2>
            <p
              className={`mb-12 max-w-[460px] font-sans text-[17px] leading-[1.7] text-white/85 transition-opacity delay-200 duration-[800ms] ${
                inView ? "opacity-100" : "opacity-0"
              }`}
            >
              Escríbenos y un ejecutivo especializado te contactará para entender tus necesidades y ofrecerte las mejores
              opciones del sector oriente de Santiago.
            </p>
            <div
              className={`flex flex-col gap-1 transition-opacity delay-300 duration-[800ms] ${inView ? "opacity-100" : "opacity-0"}`}
            >
              {CONTACT_ROWS.map((c, i) => {
                const Icon = c.icon;
                return (
                  <a
                    key={c.label}
                    href={c.href}
                    target={c.external ? "_blank" : undefined}
                    rel={c.external ? "noopener noreferrer" : undefined}
                    className={`group flex items-center gap-4 py-[14px] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                      i === 0 ? "" : "border-t border-white/7"
                    }`}
                  >
                    <span
                      className={`flex size-12 shrink-0 items-center justify-center rounded-full border border-[rgba(201,169,110,0.22)] bg-[rgba(201,169,110,0.08)] text-gold transition-[background-color,border-color] duration-[350ms] ${EASE} group-hover:border-gold group-hover:bg-[rgba(201,169,110,0.18)] motion-reduce:transition-none`}
                    >
                      <Icon size={19} />
                    </span>
                    <span>
                      <span className="mb-1 block font-sans text-[12px] font-bold tracking-[0.12em] text-gold uppercase">
                        {c.label}
                      </span>
                      <span className="font-sans text-[16px] font-medium text-white">{c.val}</span>
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
          <div
            className={`transition-all delay-200 duration-[900ms] ${inView ? "translate-x-0 opacity-100" : "translate-x-5 opacity-0"}`}
          >
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}

interface FormValues {
  nombre: string;
  email: string;
  telefono: string;
  interes: string;
  mensaje: string;
}
type FieldErrors = Partial<Record<"nombre" | "email" | "mensaje", string>>;

const EMPTY: FormValues = { nombre: "", email: "", telefono: "", interes: "", mensaje: "" };

function validate(f: FormValues): FieldErrors {
  const e: FieldErrors = {};
  if (!f.nombre.trim()) e.nombre = "Requerido";
  if (!/^[^@]+@[^@]+\.[^@]+$/.test(f.email)) e.email = "Email inválido";
  if (!f.mensaje.trim()) e.mensaje = "Requerido";
  return e;
}

const inputCls = (error?: string) =>
  `w-full border-0 border-b-[1.5px] border-solid bg-white/5 px-[14px] py-[15px] font-sans text-[16px] text-white outline-none transition-[border-color] duration-200 placeholder:text-white/84 focus:border-gold ${
    error ? "border-[#e07070]" : "border-white/35"
  }`;

const SELECT_ARROW =
  // Sin comillas dobles: Tailwind lee los archivos tal cual y una comilla escapada (\") rompe el CSS generado.
  "bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%2710%27%20height=%276%27%3E%3Cpath%20d=%27M0%200l5%206%205-6z%27%20fill=%27%23c9a96e%27/%3E%3C/svg%3E')] bg-[position:right_14px_center] bg-no-repeat";

function FieldError({ id, children }: { id: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <span id={id} className="mt-[6px] block font-sans text-[13px] font-medium text-[#f0a0a0]">
      {children}
    </span>
  );
}

/** Formulario "contacto" (antes Netlify Forms; ahora POST /api/forms). */
function ContactForm() {
  const [form, setForm] = useState<FormValues>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [sendErr, setSendErr] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const submitRef = useMagnetic<HTMLButtonElement>();

  const update = (k: keyof FormValues) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSending(true);
    setSendErr(false);
    const res = await submitForm("contacto", {
      [HONEYPOT_FIELD]: honeypot,
      nombre: form.nombre.trim(),
      email: form.email.trim(),
      telefono: form.telefono.trim(),
      interes: form.interes,
      mensaje: form.mensaje.trim(),
    });
    setSending(false);
    if (res.ok) {
      setSent(true);
      return;
    }
    if (res.error === "validation" && res.fieldErrors) {
      const fe = res.fieldErrors;
      const next: FieldErrors = {};
      if (fe.nombre?.[0]) next.nombre = fe.nombre[0];
      if (fe.email?.[0]) next.email = fe.email[0];
      if (fe.mensaje?.[0]) next.mensaje = fe.mensaje[0];
      if (Object.keys(next).length) {
        setErrors(next);
        return;
      }
    }
    setSendErr(true);
  };

  if (sent) {
    return (
      <div role="status" className="animate-[fade-in_0.5s_both] py-[60px] text-center">
        <div aria-hidden="true" className="mb-5 font-display text-[60px] text-gold">
          ✓
        </div>
        <h3 className="mb-3 font-display text-[32px] font-medium text-white">Mensaje Enviado</h3>
        <p className="font-sans text-[16px] leading-[1.7] text-white/85">
          Gracias por contactarnos. Un ejecutivo se pondrá en contacto contigo a la brevedad.
        </p>
        <button
          type="button"
          onClick={() => {
            setSent(false);
            setForm(EMPTY);
          }}
          className="mt-8 cursor-pointer border-0 bg-gold px-7 py-3 font-sans text-[12.5px] font-semibold tracking-[0.12em] text-coal uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          Nuevo Mensaje
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-7">
      {/* Campo trampa para bots (debe llegar vacío). */}
      <div aria-hidden="true" className="sr-only">
        <label>
          No completar
          <input
            name={HONEYPOT_FIELD}
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-6 max-[601px]:grid-cols-1">
        <div>
          <input
            name="nombre"
            placeholder="Nombre"
            aria-label="Nombre"
            autoComplete="name"
            value={form.nombre}
            onChange={update("nombre")}
            aria-invalid={!!errors.nombre}
            aria-describedby={errors.nombre ? "contacto-nombre-err" : undefined}
            className={inputCls(errors.nombre)}
          />
          <FieldError id="contacto-nombre-err">{errors.nombre}</FieldError>
        </div>
        <div>
          <input
            name="email"
            type="email"
            placeholder="Email"
            aria-label="Email"
            autoComplete="email"
            value={form.email}
            onChange={update("email")}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "contacto-email-err" : undefined}
            className={inputCls(errors.email)}
          />
          <FieldError id="contacto-email-err">{errors.email}</FieldError>
        </div>
      </div>
      <input
        name="telefono"
        type="tel"
        placeholder="Teléfono (opcional)"
        aria-label="Teléfono (opcional)"
        autoComplete="tel"
        value={form.telefono}
        onChange={update("telefono")}
        className={inputCls()}
      />
      <select
        name="interes"
        aria-label="Tipo de consulta"
        value={form.interes}
        onChange={update("interes")}
        className={`${inputCls()} ${SELECT_ARROW} cursor-pointer appearance-none [&_option]:bg-white [&_option]:text-coal`}
      >
        <option value="">¿Qué te interesa?</option>
        {CONTACT_INTERESTS.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <div>
        <textarea
          name="mensaje"
          placeholder="Cuéntanos sobre la propiedad que buscas…"
          aria-label="Mensaje"
          rows={4}
          value={form.mensaje}
          onChange={update("mensaje")}
          aria-invalid={!!errors.mensaje}
          aria-describedby={errors.mensaje ? "contacto-mensaje-err" : undefined}
          className={`${inputCls(errors.mensaje)} resize-none`}
        />
        <FieldError id="contacto-mensaje-err">{errors.mensaje}</FieldError>
      </div>
      <button
        ref={submitRef}
        type="submit"
        disabled={sending}
        className={`cursor-pointer self-start border-0 bg-gold px-11 py-[18px] font-sans text-[13px] font-bold tracking-[0.12em] text-coal uppercase will-change-transform [transition:opacity_0.2s,transform_0.35s_cubic-bezier(0.16,1,0.3,1)] hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-wait`}
      >
        {sending ? "Enviando…" : "Enviar Mensaje"}
      </button>
      {sendErr ? (
        <p role="alert" className="font-sans text-[14px] leading-[1.6] text-[#f0a0a0]">
          No pudimos enviar tu mensaje. Inténtalo de nuevo o escríbenos por{" "}
          <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="text-gold underline">
            WhatsApp
          </a>{" "}
          o a{" "}
          <a href={`mailto:${site.email}`} className="text-gold underline">
            {site.email}
          </a>
          .
        </p>
      ) : null}
    </form>
  );
}
