// Pantallas simples del Match: cargando (Calculating) y sin resultados (EmptyDeck).

export function Calculating() {
  return (
    <section aria-busy="true" className="flex min-h-screen flex-col items-center justify-center bg-coal px-6 text-center">
      <div className="size-[54px] animate-[spin_.9s_linear_infinite] rounded-full border-2 border-gold/20 border-t-gold" />
      <p role="status" className="mt-[30px] font-display text-[24px] text-ivory italic">
        Buscando tu match…
      </p>
      <p className="mt-2.5 text-[13.5px] tracking-[0.12em] text-ivory/45 uppercase">
        Cruzando tus preferencias con nuestro catálogo
      </p>
    </section>
  );
}

export function EmptyDeck({ onRestart }: { onRestart: () => void }) {
  return (
    <section className="flex min-h-screen flex-col items-center justify-center bg-coal px-6 py-[100px] text-center">
      <h2 className="mb-3.5 font-display text-[34px] font-medium text-ivory">
        No encontramos propiedades
        <br />
        con esos filtros
      </h2>
      <p className="mb-[30px] text-[15.5px] text-ivory/60">Prueba ampliando zonas o presupuesto.</p>
      <button
        type="button"
        onClick={onRestart}
        className="cursor-pointer bg-gold px-9 py-4 text-[13.5px] font-semibold tracking-[0.14em] text-coal uppercase hover:bg-gold-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
      >
        Ajustar preferencias
      </button>
    </section>
  );
}
