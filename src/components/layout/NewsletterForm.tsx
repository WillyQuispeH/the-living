"use client";

import { useId, useState, type FormEvent } from "react";
import { Check } from "@/components/ui/Icons";

type Status = "idle" | "sending" | "success" | "error";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Formulario del newsletter: POST /api/forms { form: "newsletter", email }. */
export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const inputId = useId();
  const errorId = useId();

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL_RE.test(value)) {
      setStatus("error");
      setError("Ingresa un correo válido.");
      return;
    }
    setStatus("sending");
    setError(null);
    try {
      const res = await fetch("/api/forms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ form: "newsletter", email: value }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("success");
    } catch {
      setStatus("error");
      setError("No pudimos registrar tu correo. Intenta nuevamente.");
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        className="animate-[fade-up_0.5s_cubic-bezier(0.25,0.46,0.45,0.94)_both] border border-gold/25 bg-gold/6 px-8 py-9 text-center"
      >
        <div className="mx-auto mb-[18px] flex size-[54px] items-center justify-center rounded-full border-[1.5px] border-gold text-gold">
          <Check size={22} />
        </div>
        <h4 className="mb-[10px] font-display text-[22px] leading-[1.3] font-medium text-white">
          ¡Listo! Ya estás suscrito
        </h4>
        <p className="text-[14.5px] leading-[1.6] font-normal text-white/87">
          Te enviaremos el próximo resumen el lunes. Revisa tu correo para confirmar.
        </p>
      </div>
    );
  }

  const invalid = status === "error";

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="flex flex-col gap-[14px] border border-gold/15 bg-white/2 p-8 max-[480px]:p-6"
    >
      <div className="mb-[6px] font-display text-[20px] font-medium text-white">Suscríbete a la revista</div>
      <div className="mb-[14px] text-[13px] tracking-[0.04em] text-white/72">Un correo a la semana. Sin spam.</div>
      <label htmlFor={inputId} className="sr-only">
        Correo electrónico
      </label>
      <input
        id={inputId}
        type="email"
        name="email"
        autoComplete="email"
        inputMode="email"
        placeholder="tu@email.com"
        required
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (status === "error") {
            setStatus("idle");
            setError(null);
          }
        }}
        aria-invalid={invalid}
        aria-describedby={invalid ? errorId : undefined}
        className={`w-full border bg-white/5 px-[18px] py-[14px] font-sans text-[15.5px] text-cream transition-colors duration-300 outline-none placeholder:text-white/57 focus:border-gold max-[767px]:text-[16px] ${
          invalid ? "border-[#d4744a]" : "border-gold/30"
        }`}
      />
      {invalid && error ? (
        <p id={errorId} role="alert" className="-mt-1 text-[13px] text-[#d4744a]">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-1 w-full cursor-pointer border-0 bg-[linear-gradient(135deg,#C9A96E,#A8823A)] px-10 py-4 font-sans text-[12.5px] font-bold tracking-[0.18em] text-[#09080A] uppercase transition-[opacity,transform] duration-300 hover:-translate-y-px hover:opacity-92 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-wait disabled:opacity-70"
      >
        {status === "sending" ? "Enviando…" : "Suscribirme"}
      </button>
      <p className="mt-[6px] text-center text-[12px] tracking-[0.04em] text-white/57">
        Puedes darte de baja cuando quieras.
      </p>
    </form>
  );
}
