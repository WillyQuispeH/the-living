"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import { submitForm } from "@/lib/forms-client";
import { ACADEMY_CONFIG, EXPERIENCIA_CORREDOR, QUESTIONS, type QuestionName, type Ruta } from "./content";

type Answers = Record<QuestionName, string>;
type ContactField = "nombre" | "apellido" | "correo" | "whatsapp" | "instagram";
type Contact = Record<ContactField, string>;
type Spark = { dx: number; dy: number; delay: number };

const EMPTY_ANSWERS: Answers = { motivacion: "", experiencia: "", ciudad: "", inversion: "", presupuesto: "", canal: "" };
const EMPTY_CONTACT: Contact = { nombre: "", apellido: "", correo: "", whatsapp: "", instagram: "" };
const TOTAL_STEPS = QUESTIONS.length + 1;

const CONTACT_FIELDS: {
  id: ContactField;
  label: string;
  placeholder: string;
  error: string;
  full?: boolean;
  type?: string;
  autoComplete: string;
  inputMode?: "tel";
}[] = [
  { id: "nombre", label: "Nombre", placeholder: "María", error: "Ingresa tu nombre.", autoComplete: "given-name" },
  { id: "apellido", label: "Apellido", placeholder: "González", error: "Ingresa tu apellido.", autoComplete: "family-name" },
  {
    id: "correo",
    label: "Correo",
    placeholder: "maria@correo.cl",
    error: "Ingresa un correo válido.",
    full: true,
    type: "email",
    autoComplete: "email",
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    placeholder: "+56 9 1234 5678",
    error: "Ingresa un WhatsApp válido (mínimo 8 dígitos).",
    type: "tel",
    autoComplete: "tel",
    inputMode: "tel",
  },
  { id: "instagram", label: "Instagram", placeholder: "@tuusuario", error: "Ingresa tu usuario de Instagram.", autoComplete: "off" },
];

function validateContact(c: Contact): Record<ContactField, boolean> {
  return {
    nombre: c.nombre.trim().length > 1,
    apellido: c.apellido.trim().length > 1,
    correo: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.correo.trim()),
    whatsapp: c.whatsapp.replace(/\D/g, "").length >= 8,
    instagram: c.instagram.trim().replace(/^@+/, "").length > 1,
  };
}

const ctaBase =
  "inline-flex items-center gap-2.5 px-5 py-3.5 text-[11px] font-bold tracking-[0.12em] whitespace-nowrap uppercase transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 max-[520px]:w-full max-[520px]:justify-center";

/** Postulación en 7 preguntas y pantalla final con los pasos de WhatsApp e Instagram. */
export function ApplyForm({ ruta, preview = false }: { ruta: Ruta | null; preview?: boolean }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>(EMPTY_ANSWERS);
  const [contact, setContact] = useState<Contact>(EMPTY_CONTACT);
  const [radioError, setRadioError] = useState<QuestionName | null>(null);
  const [contactErrors, setContactErrors] = useState<Partial<Record<ContactField, boolean>>>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const [completed, setCompleted] = useState({ wa: false, ig: false });
  const [copied, setCopied] = useState(false);
  const successRef = useRef<HTMLDivElement>(null);

  // "Ya soy corredor" preselecciona la experiencia (ajuste de estado al cambiar la prop).
  const [prevRuta, setPrevRuta] = useState(ruta);
  if (ruta !== prevRuta) {
    setPrevRuta(ruta);
    if (ruta === "corredor") setAnswers((a) => ({ ...a, experiencia: EXPERIENCIA_CORREDOR }));
  }
  // Vista previa de la pantalla final: /academy?vista=exito
  const [prevPreview, setPrevPreview] = useState(preview);
  if (preview !== prevPreview) {
    setPrevPreview(preview);
    if (preview) setDone(true);
  }

  useEffect(() => {
    if (done && !preview) successRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [done, preview]);

  const choose = (name: QuestionName, value: string, index: number) => {
    setAnswers((a) => ({ ...a, [name]: value }));
    setRadioError(null);
    setTimeout(() => setStep((s) => (s === index && index < TOTAL_STEPS - 1 ? index + 1 : s)), 300);
  };

  const showSuccess = () => {
    setSparks(
      Array.from({ length: 18 }, () => {
        const angle = Math.random() * Math.PI * 2;
        const dist = 70 + Math.random() * 120;
        return { dx: Math.cos(angle) * dist, dy: Math.sin(angle) * dist * 0.7, delay: 0.7 + Math.random() * 0.4 };
      }),
    );
    setDone(true);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const missing = QUESTIONS.findIndex((q) => !answers[q.name]);
    if (missing >= 0) {
      setStep(missing);
      setRadioError(QUESTIONS[missing].name);
      return;
    }
    const valid = validateContact(contact);
    const errs = Object.fromEntries(Object.entries(valid).map(([k, ok]) => [k, !ok])) as Record<ContactField, boolean>;
    setContactErrors(errs);
    if (Object.values(errs).some(Boolean)) return;

    setSending(true);
    const ig = contact.instagram.trim().replace(/^@+/, "");
    const res = await submitForm("academy", {
      nombre: contact.nombre.trim(),
      apellido: contact.apellido.trim(),
      correo: contact.correo.trim(),
      whatsapp: contact.whatsapp.trim(),
      instagram: ig ? `@${ig}` : "",
      ...answers,
      ruta: ruta ?? "",
      "bot-field": "",
    });
    setSending(false);
    if (!res.ok && res.error === "validation" && res.fieldErrors) {
      const fe = res.fieldErrors;
      const server = Object.fromEntries(CONTACT_FIELDS.map((f) => [f.id, Boolean(fe[f.id]?.length)]));
      if (Object.values(server).some(Boolean)) {
        setContactErrors(server);
        return;
      }
    }
    // Igual que el sitio anterior: la postulación siempre termina en la pantalla final.
    showSuccess();
  };

  const copyMessage = () => {
    const ok = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(ACADEMY_CONFIG.closeFriendsMessage).then(ok, ok);
    else ok();
  };

  const mark = (k: "wa" | "ig") => setCompleted((c) => ({ ...c, [k]: true }));

  if (done) {
    return (
      <div className="mx-auto mt-[18px] max-w-[720px] overflow-hidden border-t-4 border-gold bg-coal text-white shadow-[0_0_0_1px_rgba(201,169,110,0.35),0_28px_70px_rgba(20,20,18,0.12)]">
        <div
          ref={successRef}
          tabIndex={-1}
          className="scroll-mt-24 animate-[academy-fade-x_0.5s_both] outline-none"
          aria-live="polite"
        >
          <div className="relative overflow-hidden bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,169,110,0.22),transparent_65%)] px-[clamp(22px,4vw,44px)] pt-[clamp(34px,5vw,48px)] pb-[30px] text-center">
            {sparks.map((s, i) => (
              <span
                key={i}
                aria-hidden
                className="absolute top-[82px] left-1/2 size-[5px] animate-[academy-spark_2.4s_ease-out_forwards] rounded-full bg-gold opacity-0"
                style={{ "--dx": `${s.dx}px`, "--dy": `${s.dy}px`, animationDelay: `${s.delay}s` } as CSSProperties}
              />
            ))}
            <div className="relative mx-auto mb-5 size-[84px]">
              <svg viewBox="0 0 84 84" aria-hidden className="size-[84px]">
                <circle
                  cx="42"
                  cy="42"
                  r="38"
                  className="animate-[academy-draw_0.9s_0.1s_cubic-bezier(0.25,0.46,0.45,0.94)_forwards] fill-none stroke-gold stroke-2 [stroke-dasharray:240] [stroke-dashoffset:240]"
                />
                <path
                  d="M27 43l10 10 20-22"
                  className="animate-[academy-draw_0.5s_0.8s_cubic-bezier(0.25,0.46,0.45,0.94)_forwards] fill-none stroke-gold stroke-3 [stroke-dasharray:60] [stroke-dashoffset:60] [stroke-linecap:round] [stroke-linejoin:round]"
                />
              </svg>
            </div>
            <p className="mb-2.5 text-[10px] font-bold tracking-[0.22em] text-gold uppercase">Postulación recibida</p>
            <h3 className="mb-3 font-display text-[clamp(28px,4vw,38px)] leading-[1.1] font-medium">
              ¡Ya estás en la lista previa!
            </h3>
            <p className="mx-auto max-w-[480px] text-[14.5px] leading-[1.7] text-white/70">
              Revisaremos tu perfil: de los postulantes seleccionamos a 10. Completa estos 2 pasos para recibir la fecha.
            </p>
            <div className="mx-auto mt-[26px] flex max-w-[440px] items-center justify-center" aria-hidden>
              <ProgressDot ok label="Postulación" n="1" />
              <b className="mb-[22px] h-px min-w-5 flex-1 bg-gold" />
              <ProgressDot ok={completed.wa} label="Grupo WhatsApp" n="2" />
              <b className={`mb-[22px] h-px min-w-5 flex-1 ${completed.wa ? "bg-gold" : "bg-white/18"}`} />
              <ProgressDot ok={completed.ig} label="Close Friends" n="3" />
            </div>
          </div>

          <div className="grid gap-3.5 px-[clamp(18px,4vw,40px)] pt-1.5 pb-[clamp(26px,4vw,40px)]">
            <SuccessStep ok={completed.wa} n="Paso 1 de 2" title="Únete al grupo privado de WhatsApp" text="Aquí anunciamos la fecha, los seleccionados y las novedades.">
              <div className="flex items-center gap-4 max-[520px]:w-full">
                <a
                  href={ACADEMY_CONFIG.whatsappGroupUrl}
                  target="_blank"
                  rel="noopener"
                  onClick={() => mark("wa")}
                  className={`${ctaBase} bg-whatsapp text-white shadow-[0_10px_26px_rgba(37,211,102,0.25)] ${
                    completed.wa ? "" : "animate-[academy-nudge_2.6s_1.4s_infinite]"
                  }`}
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-[18px] shrink-0">
                    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z" />
                  </svg>
                  Unirme al grupo
                </a>
                <div className="flex flex-col items-center gap-1.5 text-[9px] tracking-[0.12em] text-white/45 uppercase max-[520px]:hidden">
                  <Image
                    src="/uploads/academy/qr-grupo-whatsapp.png"
                    alt="Código QR del grupo de WhatsApp de The Living Academy"
                    width={78}
                    height={78}
                    className="size-[78px] bg-white p-[5px]"
                  />
                  o escanea
                </div>
              </div>
            </SuccessStep>

            <SuccessStep
              ok={completed.ig}
              n="Paso 2 de 2"
              title="Síguenos y entra a nuestros Close Friends"
              text={
                <>
                  Sigue a <strong className="text-white">@{ACADEMY_CONFIG.instagramUser}</strong> y envíanos este mensaje
                  por Instagram: te sumamos a Close Friends, donde compartimos contenido exclusivo de la academia.
                </>
              }
            >
              <a
                href={`https://ig.me/m/${ACADEMY_CONFIG.instagramUser}`}
                target="_blank"
                rel="noopener"
                onClick={() => {
                  copyMessage();
                  mark("ig");
                }}
                className={`${ctaBase} bg-[linear-gradient(45deg,#f9ce34,#ee2a7b_45%,#6228d7)] text-white shadow-[0_10px_26px_rgba(238,42,123,0.25)]`}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="size-[18px] shrink-0">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                </svg>
                Enviar mensaje
              </a>
              <div className="col-span-full mt-0.5 flex flex-wrap items-center gap-3 border border-dashed border-gold/50 bg-black/25 px-4 py-3.5">
                <code className="min-w-[150px] flex-1 font-sans text-[17px] font-bold tracking-[0.01em] text-white">
                  {ACADEMY_CONFIG.closeFriendsMessage}
                </code>
                <button
                  type="button"
                  onClick={copyMessage}
                  className={`border border-gold px-3.5 py-2.5 text-[10px] font-bold tracking-[0.14em] uppercase transition-colors duration-200 hover:bg-gold hover:text-coal ${
                    copied ? "bg-gold text-coal" : "text-gold"
                  }`}
                >
                  {copied ? "¡Copiado!" : "Copiar mensaje"}
                </button>
              </div>
            </SuccessStep>
          </div>

          {completed.wa && completed.ig && (
            <div className="mx-[clamp(18px,4vw,40px)] mb-[clamp(26px,4vw,40px)] animate-[academy-fade-x_0.5s_both] border border-gold bg-gold/10 p-5 text-center">
              <b className="mb-1.5 block font-display text-[22px] font-medium text-gold">¡Todo listo!</b>
              <span className="text-[13.5px] leading-[1.6] text-white/75">
                Ya estás dentro. Te avisaremos por correo y en el grupo cuando abramos la primera tanda.
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto mt-[18px] max-w-[720px] border-t-4 border-gold bg-white p-[clamp(24px,4vw,44px)] shadow-[0_0_0_1px_rgba(201,169,110,0.35),0_28px_70px_rgba(20,20,18,0.12)]">
      <div className="mb-2.5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          className={`text-[11px] font-semibold tracking-[0.12em] text-muted uppercase ${step > 0 ? "visible" : "invisible"}`}
        >
          ‹ Volver
        </button>
        <span className="text-[10px] font-bold tracking-[0.18em] text-gold uppercase" aria-live="polite">
          Paso {step + 1} de {TOTAL_STEPS}
        </span>
      </div>
      <div className="mb-[30px] h-[3px] bg-ivory-2" aria-hidden>
        <i
          className="block h-full bg-gold transition-[width] duration-350 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]"
          style={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }}
        />
      </div>

      <form onSubmit={onSubmit} noValidate>
        <input type="text" name="bot-field" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" defaultValue="" />
        {QUESTIONS.map((q, i) =>
          step === i ? (
            <fieldset key={q.name} className="animate-[academy-fade-x_0.35s_both]">
              <legend className="mb-[22px] font-display text-[clamp(22px,2.6vw,28px)] leading-[1.25] font-medium text-ink">
                {q.title}
              </legend>
              {q.options.map((o) => {
                const checked = answers[q.name] === o.value;
                return (
                  <label
                    key={o.value}
                    className={`mb-2.5 flex cursor-pointer items-center gap-3.5 border px-[18px] py-4 text-[14.5px] text-ink transition-colors duration-200 hover:border-gold ${
                      checked ? "border-gold bg-gold/8" : "border-ivory-2"
                    }`}
                  >
                    <input
                      type="radio"
                      name={q.name}
                      value={o.value}
                      checked={checked}
                      onChange={() => choose(q.name, o.value, i)}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden
                      className={`relative size-[18px] shrink-0 rounded-full border-[1.5px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold ${
                        checked ? "border-gold after:absolute after:inset-[3px] after:rounded-full after:bg-gold" : "border-[#c8c3b8]"
                      }`}
                    />
                    {o.label}
                  </label>
                );
              })}
              {radioError === q.name && <p className="mt-1.5 text-xs text-[#b5452f]">Selecciona una opción.</p>}
            </fieldset>
          ) : null,
        )}

        {step === QUESTIONS.length && (
          <div className="animate-[academy-fade-x_0.35s_both]">
            <h3 className="mb-[22px] font-display text-[clamp(22px,2.6vw,28px)] leading-[1.25] font-medium text-ink">
              Tus datos de contacto
            </h3>
            <div className="grid grid-cols-2 gap-3.5 max-[520px]:grid-cols-1">
              {CONTACT_FIELDS.map((f) => (
                <div key={f.id} className={`flex flex-col gap-1.5 ${f.full ? "col-span-full" : ""}`}>
                  <label htmlFor={`academy-${f.id}`} className="text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">
                    {f.label}
                  </label>
                  <input
                    id={`academy-${f.id}`}
                    name={f.id}
                    type={f.type ?? "text"}
                    inputMode={f.inputMode}
                    autoComplete={f.autoComplete}
                    placeholder={f.placeholder}
                    value={contact[f.id]}
                    aria-invalid={contactErrors[f.id] || undefined}
                    aria-describedby={contactErrors[f.id] ? `academy-${f.id}-err` : undefined}
                    onChange={(e) => {
                      const value = e.target.value;
                      setContact((c) => ({ ...c, [f.id]: value }));
                    }}
                    className="border border-ivory-2 bg-ivory p-3.5 text-[15px] text-ink outline-none focus:border-gold focus:bg-white"
                  />
                  {contactErrors[f.id] && (
                    <p id={`academy-${f.id}-err`} className="mt-1.5 text-xs text-[#b5452f]">
                      {f.error}
                    </p>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-[22px] flex justify-end">
              <button
                type="submit"
                disabled={sending}
                className="inline-flex w-full items-center justify-center gap-2.5 bg-gold px-[30px] py-4 text-[11px] font-bold tracking-[0.18em] text-coal uppercase transition-transform duration-200 hover:-translate-y-0.5 disabled:opacity-70"
              >
                {sending ? "Enviando..." : "Postular a la lista previa"}
              </button>
            </div>
            <p className="mt-3.5 text-center text-xs leading-[1.6] text-muted">
              Solo para contactarte sobre la academia. Sin spam.
            </p>
          </div>
        )}
      </form>
    </div>
  );
}

function ProgressDot({ ok, label, n }: { ok: boolean; label: string; n: string }) {
  return (
    <span
      className={`flex w-[110px] flex-col items-center gap-2 text-center text-[9.5px] font-semibold tracking-[0.12em] uppercase max-[520px]:w-[84px] max-[520px]:text-[8.5px] ${
        ok ? "text-gold" : "text-white/50"
      }`}
    >
      <i
        className={`flex size-[26px] items-center justify-center rounded-full border-[1.5px] text-xs not-italic transition-all duration-300 ${
          ok ? "border-gold bg-gold text-coal" : "border-white/25 text-white/60"
        }`}
      >
        {ok ? "✓" : n}
      </i>
      {label}
    </span>
  );
}

function SuccessStep({
  ok,
  n,
  title,
  text,
  children,
}: {
  ok: boolean;
  n: string;
  title: string;
  text: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className={`relative grid grid-cols-[1fr_auto] items-center gap-5 border px-6 py-[22px] transition-colors duration-300 max-[520px]:grid-cols-1 max-[520px]:gap-4 ${
        ok ? "border-gold/55 bg-gold/7" : "border-white/10 bg-white/[0.03]"
      }`}
    >
      <div>
        <p className="mb-1.5 flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-gold uppercase">
          {n}
          {ok && <em className="bg-gold px-2 py-0.5 text-[9px] tracking-[0.12em] text-coal not-italic">Hecho</em>}
        </p>
        <h4 className="mb-1.5 font-display text-[21px] font-medium">{title}</h4>
        <p className="text-[13.5px] leading-[1.6] text-white/65">{text}</p>
      </div>
      {children}
    </div>
  );
}
