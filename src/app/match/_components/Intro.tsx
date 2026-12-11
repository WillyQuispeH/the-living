// Portada del Match (Intro).

const PERKS = ["Toma menos de 1 minuto", "Sin registro", "Resultados al instante"];

export function Intro({ onStart }: { onStart: () => void }) {
  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 pt-[120px] pb-[60px]">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,rgba(201,169,110,0.14),transparent_60%),var(--color-coal)]"
      />
      <div className="relative max-w-[720px] animate-fade-up text-center">
        <p className="mb-[26px] text-[12.5px] tracking-[0.32em] text-gold uppercase">The Living Match</p>
        <h1 className="font-display text-[clamp(40px,7vw,76px)] leading-[1.04] font-medium tracking-[-0.01em] text-ivory">
          Encuentra la propiedad
          <br />
          que <span className="text-gold-light italic">hace match</span> contigo
        </h1>
        <p className="mx-auto mt-7 max-w-[520px] text-[15px] leading-[1.7] text-ivory/70">
          Responde 6 preguntas simples y te mostramos, una a una, las propiedades que mejor se ajustan a ti. Guarda las
          que te enamoren, deja en «tal vez» las que dudes y pasa el resto.
        </p>
        <button
          type="button"
          onClick={onStart}
          className="mt-11 cursor-pointer bg-gold px-12 py-[18px] text-[13.5px] font-semibold tracking-[0.16em] text-coal uppercase transition-[transform,box-shadow] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(201,169,110,0.35)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
        >
          Comenzar mi match
        </button>
        <ul className="mt-[30px] flex flex-wrap justify-center gap-[26px]">
          {PERKS.map((t) => (
            <li key={t} className="text-[12px] tracking-[0.12em] text-ivory/40 uppercase">
              ✦ {t}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
