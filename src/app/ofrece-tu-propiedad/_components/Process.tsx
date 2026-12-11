import { EYEBROW, ZONE_SUB, ZONE_TITLE } from "./theme";

const STEPS = [
  {
    n: "01",
    t: "Nos contactas",
    d: "Completas el formulario o nos escribes directamente por WhatsApp.",
  },
  {
    n: "02",
    t: "Evaluamos tu propiedad",
    d: "Visitamos la propiedad y analizamos el mercado para definir el precio óptimo.",
  },
  {
    n: "03",
    t: "La publicamos",
    d: "Fotografía profesional, video drone y publicación en todos los portales.",
  },
  {
    n: "04",
    t: "Cerramos juntos",
    d: "Coordinamos visitas, negociamos y acompañamos hasta la firma notarial.",
  },
];

/** "¿Cómo funciona?" — usa las variables de tema de la zona (--z-*). */
export function Process() {
  return (
    <section
      aria-labelledby="ofrece-proceso"
      className="bg-(--z-bg2) px-8 py-24 transition-[background-color] duration-500 max-[900px]:px-6 max-[900px]:py-[72px]"
    >
      <div className="mx-auto max-w-[1280px]">
        <p className={`${EYEBROW} text-center text-(--z-accent)`}>Proceso</p>
        <h2
          id="ofrece-proceso"
          className={`${ZONE_TITLE} mb-3 text-center text-[clamp(36px,4.4vw,54px)] text-(--z-fg)`}
        >
          ¿Cómo funciona?
        </h2>
        <p className={`${ZONE_SUB} mx-auto max-w-[560px] text-center text-(--z-text)`}>
          Cuatro pasos simples desde el primer contacto hasta la firma.
        </p>
        <ol className="relative mt-14 grid grid-cols-4 gap-6 before:absolute before:top-7 before:right-[12%] before:left-7 before:z-0 before:h-0.5 before:bg-(--z-line) max-[900px]:grid-cols-1 max-[900px]:gap-8 max-[900px]:before:top-7 max-[900px]:before:right-auto max-[900px]:before:bottom-7 max-[900px]:before:left-[27px] max-[900px]:before:h-auto max-[900px]:before:w-0.5">
          {STEPS.map((s) => (
            <li key={s.n} className="relative z-1 px-1.5 text-left max-[900px]:pl-[76px]">
              <div
                aria-hidden
                className="flex size-14 items-center justify-center rounded-full bg-(--z-btn-bg) font-sans text-[19px] font-bold text-(--z-step-fg) shadow-[0_0_0_6px_var(--z-bg2),0_0_0_7px_rgba(201,169,110,0.55)] max-[900px]:absolute max-[900px]:-top-1.5 max-[900px]:left-0"
              >
                {s.n}
              </div>
              <h3 className="mt-[22px] mb-2.5 font-sans text-xl leading-[1.3] font-semibold tracking-[-0.01em] text-(--z-fg) max-[900px]:mt-0">
                {s.t}
              </h3>
              <p className="text-[15.5px] leading-[1.65] font-normal text-(--z-text)">{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
