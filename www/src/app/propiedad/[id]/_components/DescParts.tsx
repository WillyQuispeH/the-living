import type { CSSProperties, ReactNode } from "react";

/** Tarjeta blanca con cabecera dorada (DescCard). */
export function DescCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-6 border border-ivory-2 bg-white">
      <div className="flex items-center gap-3 border-b border-ivory-2 bg-gold/7 px-6 py-3.5">
        <span aria-hidden="true" className="h-px w-5 shrink-0 bg-gold" />
        <h4 className="m-0 text-[12px] font-bold tracking-[0.2em] text-gold uppercase">{title}</h4>
      </div>
      <div className="px-6 py-[22px]">{children}</div>
    </section>
  );
}

/** Lista con viñeta ✦ y separador punteado (DescList). */
export function DescList({ items }: { items: string[] }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-3 p-0">
      {items.map((it, j) => (
        <li
          key={j}
          className="flex items-start gap-3 border-dotted border-gold/28 pb-3 text-[15px] leading-[1.6] text-ink not-last:border-b last:pb-0"
        >
          <span aria-hidden="true" className="mt-px shrink-0 font-bold text-gold">
            ✦
          </span>
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

/** Grilla clave → valor (DescKvGrid). */
export function DescKvGrid({ entries, minCol = 230 }: { entries: [string, ReactNode][]; minCol?: number }) {
  return (
    <dl
      className="m-0 grid grid-cols-[repeat(auto-fit,minmax(min(100%,var(--min-col)),1fr))] gap-x-8"
      style={{ "--min-col": `${minCol}px` } as CSSProperties}
    >
      {entries.map(([k, v], j) => (
        <div key={j} className="flex justify-between gap-3 border-b border-dotted border-gold/28 py-2.5">
          <dt className="text-[12.5px] font-medium tracking-[0.05em] text-muted uppercase">{k}</dt>
          <dd className="m-0 text-right text-[14px] font-semibold text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Subtítulo de sección narrativa con línea dorada (DescSectionTitle). */
export function DescSectionTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="m-0 mb-3.5 flex items-center gap-3 font-display text-[24px] leading-[1.2] font-medium text-ink">
      <span aria-hidden="true" className="h-px w-[22px] shrink-0 bg-gold" />
      {children}
    </h3>
  );
}
