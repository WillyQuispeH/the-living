"use client";

import { useId, useState, type FormEvent } from "react";
import Image from "next/image";
import { HONEYPOT_FIELD } from "@/lib/forms";
import { submitForm } from "@/lib/forms-client";
import type { Broker, FavoriteProperty } from "@/types/property";
import { HEART_PATH, useFavoriteToggle } from "./useFavoriteToggle";
import { telHref, waLink, type PropertyVM } from "./view-model";

export const POSTULA_ARRIENDO_URL = "https://livingco-rentpro.lovable.app";

/** «Postular a este arriendo» (formulario externo de postulación). */
export function PostularBtn({ compact = false }: { compact?: boolean }) {
  return (
    <a
      href={POSTULA_ARRIENDO_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`group flex items-center justify-center gap-2.5 border border-gold bg-gold font-bold text-coal uppercase transition-[background-color,color,transform,box-shadow] duration-250 hover:-translate-y-0.5 hover:bg-coal hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
        compact
          ? "w-auto px-4 py-[11px] text-[12.5px] tracking-[0.08em]"
          : "w-full p-4 text-[13px] tracking-[.16em] shadow-[0_10px_26px_rgba(201,169,110,.35)] hover:shadow-[0_14px_32px_rgba(20,20,18,.25)]"
      }`}
    >
      {compact ? (
        "Postular"
      ) : (
        <>
          Postular a este arriendo{" "}
          <span aria-hidden="true" className="transition-transform duration-250 group-hover:translate-x-1">
            →
          </span>
        </>
      )}
    </a>
  );
}

/** «Guardar propiedad» de la columna de contacto (FavSidebarBtn). */
function FavSidebarBtn({ fav }: { fav: FavoriteProperty }) {
  const { saved, pop, toggle } = useFavoriteToggle(fav);
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      className={`mb-[18px] flex w-full cursor-pointer items-center justify-center gap-2.5 border px-4 py-[13px] text-[12.5px] font-semibold tracking-[0.14em] uppercase transition-[background-color,color,border-color,transform] duration-300 ease-[cubic-bezier(.2,.7,.2,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
        saved ? "border-gold bg-gold/14 text-gold" : "border-ivory-2 bg-transparent text-ink hover:border-gold"
      } ${pop ? "scale-[1.02]" : "scale-100"}`}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={saved ? 0 : 1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={HEART_PATH} />
      </svg>
      {saved ? "Guardada en favoritos" : "Guardar propiedad"}
    </button>
  );
}

type Field = "name" | "phone" | "email" | "msg";
type Errors = Partial<Record<Field, string>>;

const LABEL = "mb-1.5 block text-[11px] font-semibold tracking-[0.16em] text-muted uppercase";
const INPUT =
  "w-full bg-ivory px-3 py-2.5 text-[14.5px] text-ink outline-none border transition-[border-color] duration-200 focus:border-gold";
const ERR = "mt-1 text-[12px] font-medium text-[#c54]";
const PREFIXES = ["+56", "+54", "+51", "+1"];

function BrokerAvatar({ broker, size }: { broker: Broker; size: number }) {
  return broker.img ? (
    <Image
      src={broker.img}
      alt={`${broker.name}, ejecutivo de The Living Co.`}
      width={size}
      height={size}
      className="shrink-0 rounded-full object-cover"
      style={{ width: size, height: size }}
    />
  ) : (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center rounded-full bg-coal-2 font-display text-[20px] text-gold"
      style={{ width: size, height: size }}
    >
      {broker.name.charAt(0)}
    </span>
  );
}

/** Columna de contacto: precio, postular, guardar, formulario (lead para el ejecutivo) y ejecutivo. */
export function ContactSidebar({ p, fav }: { p: PropertyVM; fav: FavoriteProperty }) {
  const broker = p.broker;
  const uid = useId();
  const [form, setForm] = useState<Record<Field, string>>({ name: "", phone: "", email: "", msg: "" });
  const [prefix, setPrefix] = useState("+56");
  const [errors, setErrors] = useState<Errors>({});
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "error" | "sent">("idle");
  const firstName = broker.name.split(" ")[0];

  const fullPhone = () => {
    const v = form.phone.trim();
    return v.startsWith("+") ? v : `${prefix} ${v}`;
  };
  const showErrors = (errs: Errors) => {
    setErrors(errs);
    const first = (Object.keys(errs) as Field[])[0];
    if (first) document.getElementById(`${uid}-${first}`)?.focus();
    return Boolean(first);
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (!form.name.trim()) e.name = "Requerido";
    if (!form.phone.trim()) e.phone = "Requerido";
    else if (!/^[\d\s+()-]+$/.test(form.phone) || fullPhone().replace(/\D/g, "").length < 8) e.phone = "Teléfono inválido";
    if (!form.email.trim()) e.email = "Requerido";
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) e.email = "Email inválido";
    return e;
  };

  const submit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (status === "sending" || showErrors(validate())) return;
    setStatus("sending");
    const res = await submitForm("propiedad", {
      [HONEYPOT_FIELD]: honeypot,
      propiedad: String(p.id),
      nombre: form.name.trim(),
      telefono: fullPhone(),
      email: form.email.trim(),
      mensaje: form.msg.trim(),
    });
    if (res.ok) {
      setStatus("sent");
      return;
    }
    const fe = res.error === "validation" ? res.fieldErrors : undefined;
    const errs: Errors = {};
    if (fe?.nombre?.[0]) errs.name = fe.nombre[0];
    if (fe?.telefono?.[0]) errs.phone = fe.telefono[0];
    if (fe?.email?.[0]) errs.email = fe.email[0];
    if (fe?.mensaje?.[0]) errs.msg = fe.mensaje[0];
    setStatus(showErrors(errs) ? "idle" : "error");
  };

  const set = (k: Field) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
  const border = (k: Field) => (errors[k] ? "border-[#c54]" : "border-ivory-2");
  const a11y = (k: Field) => ({
    id: `${uid}-${k}`,
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${uid}-${k}-err` : undefined,
  });
  const err = (k: Field) =>
    errors[k] ? (
      <p id={`${uid}-${k}-err`} className={ERR}>
        {errors[k]}
      </p>
    ) : null;

  const shell =
    "border-t-[3px] border-gold bg-white shadow-[0_8px_36px_rgba(0,0,0,0.08)]";

  if (status === "sent") {
    return (
      <aside aria-label="Contacto" className={`${shell} px-7 py-10 text-center`}>
        <div
          aria-hidden="true"
          className="mx-auto mb-[18px] flex size-14 items-center justify-center rounded-full bg-[rgba(37,211,102,0.14)] text-[26px]"
        >
          ✓
        </div>
        <h4 role="status" className="mb-2.5 font-display text-[22px] font-medium text-ink">
          Recibimos tu solicitud
        </h4>
        <p className="mb-[18px] text-[13.5px] leading-[1.55] text-muted">
          <strong className="text-ink">{broker.name}</strong> te contactará a la brevedad. Si prefieres, también puedes
          escribirle ahora:
        </p>
        <a
          href={waLink(broker.whatsapp, `Hola ${firstName}, acabo de pedir información de la propiedad "${p.title}" (${p.price})`)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block bg-whatsapp px-6 py-3 text-[12.5px] font-semibold tracking-[0.14em] text-white uppercase"
        >
          Escribirle por WhatsApp
        </a>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            set("msg")("");
          }}
          className="mx-auto mt-5 block cursor-pointer text-[12px] tracking-[0.12em] text-muted uppercase underline"
        >
          Enviar otra consulta
        </button>
      </aside>
    );
  }

  return (
    <aside aria-label="Contacto" className={`${shell} px-7 pt-7 pb-6`}>
      <p className="mb-1.5 text-[11px] font-bold tracking-[0.2em] text-gold uppercase">Precio</p>
      <div className="font-display text-[34px] leading-none font-medium tracking-[-0.01em] text-ink">{p.price}</div>
      <div className={`mt-1.5 text-[12.5px] text-muted ${p.priceRentAlt ? "mb-2" : "mb-[22px]"}`}>{p.priceCLP}</div>
      {p.priceRentAlt && (
        <div className="mb-[22px] text-[12.5px] text-muted">
          Arriendo: <strong className="font-semibold text-ink">{p.priceRentAlt}</strong>
        </div>
      )}
      {p.isRent && (
        <div className="mb-3.5">
          <PostularBtn />
          <p className="mt-2 text-center text-[12px] leading-[1.45] text-muted">
            Completa tu postulación en línea. Se abre en una pestaña nueva.
          </p>
        </div>
      )}
      <FavSidebarBtn fav={fav} />

      <form onSubmit={submit} noValidate aria-label="Solicitar información">
        <div className="mb-3.5">
          <label htmlFor={`${uid}-name`} className={LABEL}>
            Nombre completo
          </label>
          <input
            {...a11y("name")}
            type="text"
            autoComplete="name"
            placeholder="Tu nombre"
            value={form.name}
            onChange={(e) => set("name")(e.target.value)}
            className={`${INPUT} ${border("name")}`}
          />
          {err("name")}
        </div>
        <div className="mb-3.5">
          <label htmlFor={`${uid}-phone`} className={LABEL}>
            Teléfono
          </label>
          <div className="flex gap-1.5">
            <select
              aria-label="Código de país"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value)}
              className="shrink-0 border border-ivory-2 bg-ivory px-2 py-2.5 text-[14.5px] outline-none focus:border-gold"
            >
              {PREFIXES.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <input
              {...a11y("phone")}
              type="tel"
              autoComplete="tel-national"
              placeholder="9 1234 5678"
              value={form.phone}
              onChange={(e) => set("phone")(e.target.value)}
              className={`${INPUT} min-w-0 flex-1 ${border("phone")}`}
            />
          </div>
          {err("phone")}
        </div>
        <div className="mb-3.5">
          <label htmlFor={`${uid}-email`} className={LABEL}>
            Email
          </label>
          <input
            {...a11y("email")}
            type="email"
            autoComplete="email"
            placeholder="tu@email.com"
            value={form.email}
            onChange={(e) => set("email")(e.target.value)}
            className={`${INPUT} ${border("email")}`}
          />
          {err("email")}
        </div>
        <div className="mb-3.5">
          <label htmlFor={`${uid}-msg`} className={LABEL}>
            ¿Qué te gustaría saber? (opcional)
          </label>
          <textarea
            {...a11y("msg")}
            placeholder="Visitas, financiamiento, etc."
            value={form.msg}
            onChange={(e) => set("msg")(e.target.value)}
            className={`${INPUT} min-h-[72px] resize-y ${border("msg")}`}
          />
          {err("msg")}
        </div>
        {/* Campo trampa para bots (debe llegar vacío). */}
        <div aria-hidden="true" className="sr-only">
          <input
            type="text"
            name={HONEYPOT_FIELD}
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>
        {status === "error" && (
          <p role="alert" className={`mb-3 ${ERR}`}>
            No pudimos enviar tu solicitud. Inténtalo de nuevo o escríbenos por WhatsApp.
          </p>
        )}
        <button
          type="submit"
          disabled={status === "sending"}
          className="mb-3.5 w-full cursor-pointer disabled:cursor-wait disabled:opacity-60 border border-gold bg-coal p-3.5 text-[12.5px] font-bold tracking-[0.16em] text-gold uppercase transition-[background-color,color] duration-250 hover:bg-gold hover:text-coal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          {status === "sending" ? "Enviando…" : "Solicitar información"}
        </button>
      </form>

      <div className="mt-1 mb-3.5 flex items-center gap-3" aria-hidden="true">
        <div className="h-px flex-1 bg-ivory-2" />
        <span className="text-[11px] font-medium tracking-[0.16em] text-muted uppercase">o contáctanos directo</span>
        <div className="h-px flex-1 bg-ivory-2" />
      </div>
      <a
        href={waLink(broker.whatsapp, `Hola, me interesa la propiedad "${p.title}" (${p.price})`)}
        target="_blank"
        rel="noopener noreferrer"
        className="flex w-full items-center justify-center gap-2.5 bg-whatsapp p-[13px] text-[12.5px] font-semibold tracking-[0.14em] text-white uppercase transition-opacity duration-200 hover:opacity-88 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        <span aria-hidden="true" className="text-[15px]">
          💬
        </span>
        Escribir por WhatsApp
      </a>
      <p className="my-[18px] flex items-start gap-1.5 text-[12px] leading-normal text-muted">
        <span aria-hidden="true">🔒</span>
        <span>Tu información es confidencial y no será compartida con terceros.</span>
      </p>
      <div className="flex items-center gap-3 border-l-2 border-gold bg-ivory p-3.5">
        <BrokerAvatar broker={broker} size={44} />
        <div className="min-w-0 flex-1">
          <p className="mb-0.5 text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">Tu ejecutivo</p>
          <p className="mb-0.5 truncate font-display text-[15px] leading-[1.15] font-medium text-ink">{broker.name}</p>
          <a href={telHref(broker.phone)} className="text-[12.5px] font-semibold text-gold">
            {broker.phone}
          </a>
        </div>
      </div>
    </aside>
  );
}
