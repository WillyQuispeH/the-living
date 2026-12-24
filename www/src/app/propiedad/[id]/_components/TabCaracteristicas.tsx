import { DescCard, DescKvGrid } from "./DescParts";
import { keyFacts, type FactIconName, type PropertyVM } from "./view-model";

const FACT_ICON_PATHS: Record<FactIconName, string> = {
  area: "M4 4h16v16H4z M4 9h5V4 M20 15h-5v5",
  terr: "M3 20h18 M6 20c0-5 2-9 6-12 4 3 6 7 6 12 M12 8v12",
  bed: "M3 18v-7h18v7 M3 14h18 M6 11V8h5v3 M3 18v2 M21 18v2",
  bath: "M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z M6 12V6a2 2 0 0 1 4 0 M7 20l-1 2 M17 20l1 2",
  car: "M5 16h14v-4l-2-5H7l-2 5z M5 16v2 M19 16v2 M8 13h.01 M16 13h.01",
  box: "M4 8l8-4 8 4v10l-8 4-8-4z M4 8l8 4 8-4 M12 12v10",
  door: "M6 21V3h12v18 M3 21h18 M14 12h.01",
  floor: "M5 21V5l7-3 7 3v16 M9 9h.01 M15 9h.01 M9 13h.01 M15 13h.01 M10 21v-4h4v4",
  compass: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M15.5 8.5l-2 5-5 2 2-5z",
  coin: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5 M12 6.5v11",
  cal: "M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5",
  home: "M3 11l9-7 9 7 M5 10v10h14V10",
};

function FactIcon({ name }: { name: FactIconName }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--color-gold)"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={FACT_ICON_PATHS[name] || FACT_ICON_PATHS.home} />
    </svg>
  );
}

const AMENITY_ICONS: Record<string, string> = {
  "Piscina temperada": "🏊",
  "Quincho con horno": "🔥",
  "Jardín paisajista": "🌿",
  "Terrazas amplias": "🌅",
  "Calefacción central": "🌡",
  "Aire acondicionado": "❄",
  "Alarma perimetral": "🚨",
  "Portería 24/7": "👮",
  "Generador eléctrico": "⚡",
  Domótica: "📱",
  "Vista a cordillera": "⛰",
  "Sala de gimnasio": "🏋",
  "Cava de vinos": "🍷",
  "Ascensor interior": "🛗",
};

const H3_BASE = "text-[12px] font-bold tracking-[0.2em] uppercase";
const H3 = `${H3_BASE} mb-[18px] text-gold`;
const SHOWN = /^(orientaci[oó]n|piso|tipo depto\.?|tipo casa|tipo oficina|tipo local comercial)$/i;

/** Pestaña «Características»: datos clave, amenidades, detalles y lo no incluido. */
export function TabCaracteristicas({ p }: { p: PropertyVM }) {
  const facts = keyFacts(p);
  const available = p.amenities.filter((a) => a.has);
  const unavailable = p.amenities.filter((a) => !a.has);
  const detalles = Object.entries(p.detalles || {}).filter(
    ([k, v]) => v != null && String(v).trim() !== "" && !SHOWN.test(k),
  );

  return (
    <div className="animate-[fade-in_0.35s_both]">
      {facts.length > 0 && (
        <>
          <h3 className={H3}>Lo esencial</h3>
          <div className="mb-10 grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3 max-[520px]:grid-cols-2 max-[520px]:gap-2.5">
            {facts.map((fc) => {
              const long = fc.value.length > 12;
              return (
                <div
                  key={fc.label}
                  className={`flex min-w-0 flex-col gap-1.5 border border-ivory-2 bg-white px-[18px] py-4 max-[520px]:p-3.5 ${
                    long ? "col-span-2" : ""
                  }`}
                >
                  <FactIcon name={fc.icon} />
                  <span
                    className={
                      long
                        ? "mt-1.5 font-sans text-[15.5px] leading-[1.45] font-semibold text-ink"
                        : "mt-1 font-display text-[27px] leading-[1.1] font-medium text-ink max-[520px]:text-[24px]"
                    }
                  >
                    {fc.value}
                  </span>
                  <span className="text-[12px] font-semibold tracking-[0.14em] text-muted uppercase">{fc.label}</span>
                </div>
              );
            })}
          </div>
        </>
      )}

      {available.length > 0 && (
        <>
          <h3 className={H3}>Esta propiedad incluye</h3>
          <ul className="m-0 mb-10 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-x-5 gap-y-3 p-0">
            {available.map((a) => (
              <li
                key={a.name}
                className="flex items-center gap-3.5 border border-ivory-2 bg-white px-4 py-3 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-gold"
              >
                <span
                  aria-hidden="true"
                  className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-gold/12 text-[16px] text-gold"
                >
                  {AMENITY_ICONS[a.name] || "✓"}
                </span>
                <span className="text-[14.5px] font-medium text-ink">{a.name}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      {detalles.length > 0 && (
        <DescCard title="Detalles y terminaciones">
          <DescKvGrid entries={detalles} minCol={260} />
        </DescCard>
      )}

      {unavailable.length > 0 && (
        <>
          <h3 className={`${H3_BASE} mb-4 text-muted`}>No incluido</h3>
          <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
            {unavailable.map((a) => (
              <li
                key={a.name}
                className="inline-flex items-center gap-2 border border-dashed border-ivory-2 bg-transparent px-3.5 py-2 text-[13.5px] text-muted line-through decoration-muted/40"
              >
                <span className="sr-only">No incluye: </span>
                {a.name}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
