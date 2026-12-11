"use client";

const BTN =
  "inline-flex h-9 min-w-9 items-center justify-center border px-[10px] font-sans text-[12.5px] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

/** Paginación del catálogo (legacy Pagination): 1 … p-1 p p+1 … N. */
export function Pagination({ page, total, onChange }: { page: number; total: number; onChange: (page: number) => void }) {
  if (total <= 1) return null;
  const pages: (number | "…")[] = [1];
  if (page > 3) pages.push("…");
  for (let i = Math.max(2, page - 1); i <= Math.min(total - 1, page + 1); i++) pages.push(i);
  if (page < total - 2) pages.push("…");
  pages.push(total);

  return (
    <nav aria-label="Paginación" className="mt-10 flex flex-wrap justify-center gap-1.5">
      <button
        type="button"
        onClick={() => page > 1 && onChange(page - 1)}
        disabled={page <= 1}
        className={`${BTN} cursor-pointer border-ivory-2 bg-white px-[14px] text-ink disabled:cursor-default disabled:opacity-40`}
      >
        ← Anterior
      </button>
      {pages.map((p, i) =>
        p === "…" ? (
          <span key={"e" + i} aria-hidden="true" className={`${BTN} cursor-default border-transparent bg-transparent text-ink`}>
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-current={p === page ? "page" : undefined}
            aria-label={`Página ${p}`}
            className={`${BTN} cursor-pointer ${
              p === page ? "border-gold bg-gold font-bold text-coal" : "border-ivory-2 bg-white font-normal text-ink"
            }`}
          >
            {p}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={() => page < total && onChange(page + 1)}
        disabled={page >= total}
        className={`${BTN} cursor-pointer border-ivory-2 bg-white px-[14px] text-ink disabled:cursor-default disabled:opacity-40`}
      >
        Siguiente →
      </button>
    </nav>
  );
}
