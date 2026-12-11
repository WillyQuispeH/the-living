"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode, type RefObject } from "react";
import { HONEYPOT_FIELD } from "@/lib/forms";
import { submitForm } from "@/lib/forms-client";
import { site, whatsappUrl } from "@/lib/site";
import { BTN, BTN_ZONE, BTN_ZONE_OUTLINE, type Operacion } from "./theme";

const COMUNAS = [
  "Vitacura",
  "Las Condes",
  "Lo Barnechea",
  "Providencia",
  "La Dehesa",
  "Ñuñoa",
  "Colina",
  "Chicureo",
  "Otra",
];
const TIPOS = ["Casa", "Departamento", "Parcela", "Sitio"];
const DORMS = ["1", "2", "3", "4", "5+"];
const BATHS = ["1", "2", "3", "4+"];
const FEATURES = ["Piscina", "Quincho", "Jardín", "Terraza", "Estacionamiento", "Bodega", "Vista a cordillera"];
const TIMINGS = ["Hoy mismo", "Esta semana", "En los próximos 15 días", "Solo quiero información por ahora"];
const CHANNELS = ["WhatsApp", "Llamada telefónica", "Email"];

interface Data {
  tipo: string;
  comuna: string;
  superficie: string;
  dorms: string;
  baths: string;
  precio: string;
  features: string[];
  nombre: string;
  fono: string;
  email: string;
  timing: string;
  canal: string;
  notas: string;
  terms: boolean;
}

type ErrKey = "op" | "tipo" | "comuna" | "superficie" | "nombre" | "fono" | "email" | "terms";
type Errors = Partial<Record<ErrKey, string>>;

const STEP1: ErrKey[] = ["op", "tipo", "comuna", "superficie"];
const ORDER: ErrKey[] = [...STEP1, "nombre", "fono", "email", "terms"];

/** Campos del servidor (src/lib/forms.ts) → claves locales. */
const SERVER_FIELD: Record<string, ErrKey> = {
  operacion: "op",
  tipo: "tipo",
  comuna: "comuna",
  superficie_m2: "superficie",
  nombre: "nombre",
  telefono: "fono",
  email: "email",
  acepta_contacto: "terms",
};

const EMPTY: Data = {
  tipo: "",
  comuna: "",
  superficie: "",
  dorms: "",
  baths: "",
  precio: "",
  features: [],
  nombre: "",
  fono: "",
  email: "",
  timing: "",
  canal: "",
  notas: "",
  terms: false,
};

const EASE = "ease-[cubic-bezier(0.25,0.46,0.45,0.94)]";
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function scrollToEl(el: HTMLElement | null, offset = 80) {
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({
    top: Math.max(0, top),
    behavior: reduceMotion() ? "auto" : "smooth",
  });
}

// ── Piezas de UI ────────────────────────────────────────────────

const FIELD = `w-full border bg-(--z-field) px-4 py-[15px] font-sans text-base text-(--z-fg) outline-none transition-[border-color,background-color,box-shadow] duration-200 placeholder:text-(--z-muted) focus:border-(--z-accent) focus:shadow-[0_0_0_1px_var(--z-accent)]`;
const fieldCls = (err?: string) => `${FIELD} ${err ? "border-(--z-err)" : "border-(--z-field-line)"}`;

function Label({ htmlFor, id, req, children }: { htmlFor?: string; id?: string; req?: boolean; children: ReactNode }) {
  const cls = "mb-3 block font-sans text-[13px] font-bold tracking-[0.1em] text-(--z-fg) uppercase";
  const content = (
    <>
      {children}
      {req && (
        <span className="ml-[3px] text-(--z-accent)" aria-hidden>
          *
        </span>
      )}
      {req && <span className="sr-only"> (obligatorio)</span>}
    </>
  );
  return htmlFor ? (
    <label htmlFor={htmlFor} id={id} className={cls}>
      {content}
    </label>
  ) : (
    <span id={id} className={cls}>
      {content}
    </span>
  );
}

function ErrMsg({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <span id={id} className="mt-[7px] block text-[13px] font-medium text-(--z-err)">
      {children}
    </span>
  );
}

/** Botón de selección única (chip). */
function Chip({
  label,
  selected,
  onClick,
  field,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  field?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      data-field={field}
      onClick={onClick}
      className={`cursor-pointer border px-[18px] py-[11px] font-sans text-[14.5px] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--z-accent) ${
        selected
          ? "border-(--z-btn-bg) bg-(--z-btn-bg) font-semibold text-(--z-btn-fg)"
          : "border-(--z-line-strong) bg-transparent font-medium text-(--z-text) hover:border-(--z-fg) hover:text-(--z-fg)"
      }`}
    >
      {label}
    </button>
  );
}

function CheckRow({
  label,
  checked,
  onChange,
  field,
  describedBy,
  invalid,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
  field?: string;
  describedBy?: string;
  invalid?: boolean;
}) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-3 px-1 py-2 font-sans text-[15.5px] transition-colors duration-200 hover:text-(--z-fg) ${checked ? "font-medium text-(--z-fg)" : "text-(--z-text)"}`}
    >
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        onChange={onChange}
        data-field={field}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
      />
      <span
        aria-hidden
        className={`flex size-5 shrink-0 items-center justify-center border-[1.5px] text-(--z-btn-fg) transition-all duration-150 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--z-accent) ${checked ? "border-(--z-btn-bg) bg-(--z-btn-bg)" : "border-(--z-line-strong)"}`}
      >
        {checked && (
          <svg
            width="11"
            height="11"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 6l3 3 5-6" />
          </svg>
        )}
      </span>
      <span>{label}</span>
    </label>
  );
}

function RadioRow({
  name,
  label,
  checked,
  onChange,
}: {
  name: string;
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-2.5 font-sans text-[15.5px] ${checked ? "font-medium text-(--z-fg)" : "text-(--z-text)"}`}
    >
      <input type="radio" name={name} value={label} className="peer sr-only" checked={checked} onChange={onChange} />
      <span
        aria-hidden
        className={`flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--z-accent) ${checked ? "border-(--z-btn-bg)" : "border-(--z-line-strong)"}`}
      >
        <span
          className={`size-2.5 rounded-full bg-(--z-btn-bg) transition-transform duration-150 ${checked ? "scale-100" : "scale-0"}`}
        />
      </span>
      <span>{label}</span>
    </label>
  );
}

function Select({
  id,
  value,
  onChange,
  options,
  error,
  describedBy,
  field,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  error?: string;
  describedBy?: string;
  field?: string;
}) {
  return (
    <div className="relative">
      <select
        id={id}
        value={value}
        data-field={field}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.value)}
        className={`${fieldCls(error)} cursor-pointer appearance-none pr-10 [&>option]:bg-white [&>option]:text-coal`}
      >
        <option value="">Selecciona…</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <svg
        aria-hidden
        width="12"
        height="8"
        viewBox="0 0 12 8"
        className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2"
      >
        <path fill="none" stroke="#c9a96e" strokeWidth="1.8" d="M1 1l5 5 5-5" />
      </svg>
    </div>
  );
}

// ── Formulario ─────────────────────────────────────────────────

/** Formulario de 2 pasos "Cuéntanos sobre tu propiedad" (Netlify form "ofrece-propiedad"). */
export function OwnerForm({ op, anchorRef }: { op: Operacion; anchorRef: RefObject<HTMLElement | null> }) {
  const uid = useId();
  const fid = (k: string) => `${uid}-${k}`;
  const eid = (k: string) => `${uid}-${k}-err`;
  const [step, setStep] = useState<1 | 2>(1);
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendErr, setSendErr] = useState(false);
  const [errs, setErrs] = useState<Errors>({});
  const [d, setD] = useState<Data>(EMPTY);
  const [honeypot, setHoneypot] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  /** Campo a enfocar tras el próximo render (primer error o inicio del paso). */
  const pendingFocus = useRef<ErrKey | "step" | null>(null);

  const upd = <K extends keyof Data>(k: K, v: Data[K]) => {
    setD((s) => ({ ...s, [k]: v }));
    if (
      k === "fono" ||
      k === "nombre" ||
      k === "email" ||
      k === "terms" ||
      k === "tipo" ||
      k === "comuna" ||
      k === "superficie"
    )
      setErrs((e) => ({ ...e, [k]: undefined }));
  };
  const togF = (f: string) =>
    upd("features", d.features.includes(f) ? d.features.filter((x) => x !== f) : [...d.features, f]);

  useEffect(() => {
    const target = pendingFocus.current;
    if (!target || !formRef.current) return;
    pendingFocus.current = null;
    const el =
      target === "step"
        ? formRef.current.querySelector<HTMLElement>("[data-step-start]")
        : formRef.current.querySelector<HTMLElement>(`[data-field="${target}"]`);
    el?.focus({ preventScroll: target === "step" });
  });

  useEffect(() => {
    if (done) successRef.current?.focus();
  }, [done]);

  const fail = (e: Errors) => {
    setErrs(e);
    const first = ORDER.find((k) => e[k]);
    if (first) pendingFocus.current = first;
    return !first;
  };

  const validateStep1 = () => {
    const e: Errors = {};
    if (!op) e.op = "Selecciona si quieres vender o arrendar";
    if (!d.tipo) e.tipo = "Selecciona el tipo de propiedad";
    if (!d.comuna) e.comuna = "Selecciona la comuna";
    if (!d.superficie) e.superficie = "Indica la superficie aproximada";
    return fail(e);
  };

  const validateStep2 = () => {
    const e: Errors = {};
    if (!d.nombre.trim()) e.nombre = "Ingresa tu nombre";
    if (d.fono.replace(/\D/g, "").length < 8) e.fono = "Ingresa un teléfono válido";
    if (!d.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) e.email = "Ingresa un email válido";
    if (!d.terms) e.terms = "Debes aceptar los términos para continuar";
    return fail(e);
  };

  const next = () => {
    if (!validateStep1()) return;
    setStep(2);
    pendingFocus.current = "step";
    window.setTimeout(() => scrollToEl(anchorRef.current, 80), 50);
  };

  const back = () => {
    setStep(1);
    pendingFocus.current = "step";
  };

  const waUrl = whatsappUrl(
    `Hola, acabo de completar el formulario en theliving.cl para evaluar mi propiedad en ${d.comuna}. Quedo atento.`,
  );

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step === 1) {
      next();
      return;
    }
    if (sending || !validateStep2()) return;
    setSending(true);
    setSendErr(false);
    const res = await submitForm("ofrece-propiedad", {
      [HONEYPOT_FIELD]: honeypot,
      operacion: op,
      tipo: d.tipo,
      comuna: d.comuna,
      superficie_m2: d.superficie,
      dormitorios: d.dorms,
      banos: d.baths,
      precio_uf: d.precio,
      caracteristicas: d.features.join(", "),
      nombre: d.nombre.trim(),
      telefono: d.fono.trim(),
      email: d.email.trim(),
      plazo: d.timing,
      canal_contacto: d.canal,
      notas: d.notas.trim(),
      acepta_contacto: d.terms ? "Sí" : "No",
    });
    setSending(false);
    if (res.ok) {
      setDone(true);
      scrollToEl(anchorRef.current, 80);
      window.setTimeout(() => window.open(waUrl, "_blank", "noopener"), 600);
      return;
    }
    if (res.error === "validation" && res.fieldErrors) {
      const mapped: Errors = {};
      for (const [field, msgs] of Object.entries(res.fieldErrors)) {
        const k = SERVER_FIELD[field];
        if (k && msgs?.[0]) mapped[k] = msgs[0];
      }
      if (Object.keys(mapped).length) {
        if (STEP1.some((k) => mapped[k])) setStep(1);
        fail(mapped);
        return;
      }
    }
    setSendErr(true);
  };

  const CARD =
    "relative z-2 mx-auto -mt-[90px] max-w-[920px] border bg-(--z-card) transition-[background-color,border-color,box-shadow] duration-500";
  const cardTheme =
    op === "Arrendar"
      ? "border-gold border-t-4 border-t-gold shadow-[0_0_0_6px_rgba(201,169,110,0.14),0_30px_80px_rgba(138,106,47,0.2)]"
      : "border-(--z-line) border-t-4 border-t-coal shadow-[0_30px_80px_rgba(20,20,18,0.12)]";
  const badge = (
    <span
      aria-hidden
      className={`absolute top-0 right-[clamp(18px,4vw,40px)] px-4 py-[7px] text-[10.5px] font-bold tracking-[0.22em] uppercase transition-[background-color,color] duration-500 ${op === "Arrendar" ? "bg-gold text-coal" : "bg-coal text-ivory"}`}
    >
      {op === "Arrendar" ? "Arriendo" : "Venta"}
    </span>
  );

  if (done)
    return (
      <div className={`${CARD} ${cardTheme} px-10 py-20 text-center max-[900px]:px-6 max-[900px]:py-10`} role="status">
        {badge}
        <div className="mx-auto mb-7 flex size-[72px] items-center justify-center rounded-full border-[1.5px] border-(--z-accent) text-(--z-accent)">
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M5 12l5 5 9-10" />
          </svg>
        </div>
        <h2
          ref={successRef}
          tabIndex={-1}
          className="mb-[18px] font-display text-4xl leading-[1.2] font-medium text-(--z-fg) outline-none"
        >
          ¡Perfecto! Hemos recibido tu solicitud
        </h2>
        <p className="mx-auto max-w-[540px] text-base leading-[1.7] text-(--z-text)">
          Un ejecutivo te contactará antes de 24 horas. Mientras tanto,{" "}
          <a href={waUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
            te abrimos un chat de WhatsApp
          </a>{" "}
          por si quieres adelantar cualquier detalle.
        </p>
      </div>
    );

  const stepNum = (n: 1 | 2) => {
    const active = step === n;
    const isDone = step > n;
    return (
      <span
        aria-hidden
        className={`flex size-10 shrink-0 items-center justify-center rounded-full border-[1.5px] font-sans text-[15px] font-bold transition-all duration-300 ${
          active
            ? "border-(--z-btn-bg) bg-(--z-btn-bg) text-(--z-btn-fg)"
            : isDone
              ? "border-(--z-accent) bg-transparent text-(--z-accent)"
              : "border-(--z-line-strong) text-(--z-muted)"
        }`}
      >
        {isDone ? "✓" : n}
      </span>
    );
  };
  const stepLabel = (n: 1 | 2, text: string) => (
    <span
      className={`font-sans text-[13px] font-semibold tracking-[0.1em] uppercase max-[900px]:text-[11px] ${step === n ? "text-(--z-fg)" : "text-(--z-muted)"}`}
    >
      {text}
    </span>
  );

  const err = (k: ErrKey) => errs[k];
  const described = (k: ErrKey) => (errs[k] ? eid(k) : undefined);

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      noValidate
      aria-label={`Evaluación gratuita · ${op === "Arrendar" ? "Arriendo" : "Venta"}`}
      className={`${CARD} ${cardTheme} px-[clamp(24px,5vw,64px)] py-14 max-[900px]:px-6 max-[900px]:py-10`}
    >
      {badge}

      {/* Campo trampa para bots: debe quedar vacío. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={fid("hp")}>No completar</label>
        <input
          id={fid("hp")}
          name={HONEYPOT_FIELD}
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <ol
        aria-label="Progreso"
        className="mb-11 flex items-center gap-4 border-b border-(--z-line) pb-[30px] max-[900px]:gap-2"
      >
        <li className="flex flex-1 items-center gap-3.5" aria-current={step === 1 ? "step" : undefined}>
          {stepNum(1)}
          {stepLabel(1, "Paso 1 de 2 · Tu propiedad")}
        </li>
        <li aria-hidden className="relative h-0.5 w-12 flex-none overflow-hidden bg-(--z-line) max-[900px]:w-6">
          <span
            className={`absolute inset-0 origin-left bg-(--z-accent) transition-transform duration-500 ${EASE} ${step > 1 ? "scale-x-100" : "scale-x-0"}`}
          />
        </li>
        <li
          className="flex flex-[0_1_auto] items-center justify-end gap-3.5"
          aria-current={step === 2 ? "step" : undefined}
        >
          {stepNum(2)}
          {stepLabel(2, "Paso 2 de 2 · Contacto")}
        </li>
      </ol>

      {step === 1 && (
        <div className={`animate-[fade-up_0.45s_cubic-bezier(0.25,0.46,0.45,0.94)]`}>
          <div className="mb-7 grid gap-6">
            <div role="group" aria-labelledby={fid("tipo-l")} aria-describedby={described("tipo")}>
              <Label id={fid("tipo-l")} req>
                Tipo de propiedad
              </Label>
              <div className="flex flex-wrap gap-2" data-step-start tabIndex={-1}>
                {TIPOS.map((t, i) => (
                  <Chip
                    key={t}
                    label={t}
                    field={i === 0 ? "tipo" : undefined}
                    selected={d.tipo === t}
                    onClick={() => upd("tipo", t)}
                  />
                ))}
              </div>
              <ErrMsg id={eid("tipo")}>{err("tipo")}</ErrMsg>
            </div>
          </div>

          <div className="mb-7 grid grid-cols-2 gap-6 max-[900px]:grid-cols-1">
            <div>
              <Label htmlFor={fid("comuna")} req>
                Comuna
              </Label>
              <Select
                id={fid("comuna")}
                field="comuna"
                value={d.comuna}
                onChange={(v) => upd("comuna", v)}
                options={COMUNAS}
                error={err("comuna")}
                describedBy={described("comuna")}
              />
              <ErrMsg id={eid("comuna")}>{err("comuna")}</ErrMsg>
            </div>
            <div>
              <Label htmlFor={fid("superficie")} req>
                Superficie aprox. (m²)
              </Label>
              <input
                id={fid("superficie")}
                data-field="superficie"
                type="number"
                inputMode="numeric"
                min={0}
                placeholder="ej. 250"
                value={d.superficie}
                aria-invalid={err("superficie") ? true : undefined}
                aria-describedby={described("superficie")}
                onChange={(e) => upd("superficie", e.target.value)}
                className={fieldCls(err("superficie"))}
              />
              <ErrMsg id={eid("superficie")}>{err("superficie")}</ErrMsg>
            </div>
          </div>

          <div className="mb-7 grid grid-cols-2 gap-6 max-[900px]:grid-cols-1">
            <div role="group" aria-labelledby={fid("dorms-l")}>
              <Label id={fid("dorms-l")}>Dormitorios</Label>
              <div className="flex flex-wrap gap-2">
                {DORMS.map((n) => (
                  <Chip key={n} label={n} selected={d.dorms === n} onClick={() => upd("dorms", n)} />
                ))}
              </div>
            </div>
            <div role="group" aria-labelledby={fid("baths-l")}>
              <Label id={fid("baths-l")}>Baños</Label>
              <div className="flex flex-wrap gap-2">
                {BATHS.map((n) => (
                  <Chip key={n} label={n} selected={d.baths === n} onClick={() => upd("baths", n)} />
                ))}
              </div>
            </div>
          </div>

          <div className="mb-7 grid gap-6">
            <div>
              <Label htmlFor={fid("precio")}>Precio estimado (UF)</Label>
              <input
                id={fid("precio")}
                type="number"
                inputMode="numeric"
                min={0}
                placeholder="Si no lo sabes, te ayudamos a calcularlo"
                value={d.precio}
                onChange={(e) => upd("precio", e.target.value)}
                className={fieldCls()}
              />
            </div>
          </div>

          <div className="mb-7 grid gap-6">
            <fieldset>
              <legend className="mb-3 block font-sans text-[13px] font-bold tracking-[0.1em] text-(--z-fg) uppercase">
                Características adicionales
              </legend>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 max-[900px]:grid-cols-1">
                {FEATURES.map((f) => (
                  <CheckRow key={f} label={f} checked={d.features.includes(f)} onChange={() => togF(f)} />
                ))}
              </div>
            </fieldset>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-end gap-3.5 border-t border-(--z-line) pt-8">
            <button type="button" className={`${BTN} ${BTN_ZONE}`} onClick={next}>
              Continuar →
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div
          className={`transition-[opacity,translate] duration-[450ms] ${EASE} starting:translate-x-5 starting:opacity-0`}
        >
          <div className="mb-7 grid grid-cols-2 gap-6 max-[900px]:grid-cols-1">
            <div>
              <Label htmlFor={fid("nombre")} req>
                Nombre completo
              </Label>
              <input
                id={fid("nombre")}
                data-field="nombre"
                data-step-start
                autoComplete="name"
                placeholder="Tu nombre"
                value={d.nombre}
                aria-invalid={err("nombre") ? true : undefined}
                aria-describedby={described("nombre")}
                onChange={(e) => upd("nombre", e.target.value)}
                className={fieldCls(err("nombre"))}
              />
              <ErrMsg id={eid("nombre")}>{err("nombre")}</ErrMsg>
            </div>
            <div>
              <Label htmlFor={fid("fono")} req>
                Teléfono
              </Label>
              <div className="flex items-stretch">
                <span
                  aria-hidden
                  className="flex items-center border border-r-0 border-(--z-field-line) bg-(--z-chip) px-3.5 py-[15px] text-base text-(--z-text)"
                >
                  +56
                </span>
                <input
                  id={fid("fono")}
                  data-field="fono"
                  type="tel"
                  autoComplete="tel-national"
                  placeholder="9 1234 5678"
                  value={d.fono}
                  aria-invalid={err("fono") ? true : undefined}
                  aria-describedby={described("fono")}
                  onChange={(e) => upd("fono", e.target.value)}
                  className={`${fieldCls(err("fono"))} flex-1`}
                />
              </div>
              <ErrMsg id={eid("fono")}>{err("fono")}</ErrMsg>
            </div>
          </div>

          <div className="mb-7 grid gap-6">
            <div>
              <Label htmlFor={fid("email")} req>
                Email
              </Label>
              <input
                id={fid("email")}
                data-field="email"
                type="email"
                autoComplete="email"
                placeholder="tucorreo@email.com"
                value={d.email}
                aria-invalid={err("email") ? true : undefined}
                aria-describedby={described("email")}
                onChange={(e) => upd("email", e.target.value)}
                className={fieldCls(err("email"))}
              />
              <ErrMsg id={eid("email")}>{err("email")}</ErrMsg>
            </div>
          </div>

          <div className="mb-7 grid gap-6">
            <div>
              <Label htmlFor={fid("timing")}>¿Cuándo quieres que te contactemos?</Label>
              <Select id={fid("timing")} value={d.timing} onChange={(v) => upd("timing", v)} options={TIMINGS} />
            </div>
          </div>

          <div className="mb-7 grid gap-6">
            <fieldset>
              <legend className="mb-3 block font-sans text-[13px] font-bold tracking-[0.1em] text-(--z-fg) uppercase">
                ¿Cómo prefieres que te contactemos?
              </legend>
              <div className="flex flex-wrap gap-6">
                {CHANNELS.map((c) => (
                  <RadioRow
                    key={c}
                    name={fid("canal")}
                    label={c}
                    checked={d.canal === c}
                    onChange={() => upd("canal", c)}
                  />
                ))}
              </div>
            </fieldset>
          </div>

          <div className="mb-7 grid gap-6">
            <div>
              <Label htmlFor={fid("notas")}>¿Algo más que debamos saber?</Label>
              <textarea
                id={fid("notas")}
                placeholder="Detalles adicionales sobre la propiedad, motivo de venta, plazos, etc."
                value={d.notas}
                onChange={(e) => upd("notas", e.target.value)}
                className={`${fieldCls()} min-h-[110px] resize-y leading-[1.6]`}
              />
            </div>
          </div>

          <div className="mb-7 grid gap-6">
            <div>
              <CheckRow
                label="Acepto que The Living contacte con fines comerciales"
                field="terms"
                checked={d.terms}
                onChange={() => upd("terms", !d.terms)}
                invalid={Boolean(err("terms"))}
                describedBy={described("terms")}
              />
              <ErrMsg id={eid("terms")}>{err("terms")}</ErrMsg>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-3.5 border-t border-(--z-line) pt-8">
            <button type="button" className={`${BTN} ${BTN_ZONE_OUTLINE}`} onClick={back}>
              ← Atrás
            </button>
            <button
              type="submit"
              disabled={sending}
              aria-busy={sending}
              className={`${BTN} ${BTN_ZONE} max-w-[360px] flex-1 ${sending ? "opacity-60" : ""}`}
            >
              {sending ? "Enviando…" : "Solicitar evaluación gratuita"}
            </button>
          </div>

          {sendErr && (
            <p role="alert" className="mt-4 block text-[13px] leading-[1.6] font-medium text-(--z-err)">
              No pudimos enviar tu solicitud. Inténtalo de nuevo o escríbenos por{" "}
              <a href={waUrl} target="_blank" rel="noopener noreferrer" className="text-(--z-accent) underline">
                WhatsApp
              </a>{" "}
              o a{" "}
              <a href={`mailto:${site.email}`} className="text-(--z-accent) underline">
                {site.email}
              </a>
              .
            </p>
          )}
        </div>
      )}
    </form>
  );
}
