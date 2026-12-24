import { MAP_PINS, type MapPin } from "@/data/brokers";
import type { PropertyVM } from "./view-model";

/** Mapa ilustrativo para fichas sin coordenadas (MapMock). */
function MapMock({ pins, label }: { pins: readonly MapPin[]; label: string }) {
  return (
    <div className="relative aspect-video w-full overflow-hidden border border-ivory-2 bg-[#e8e4dc]">
      <svg
        viewBox="0 0 800 450"
        className="block size-full"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Mapa ilustrativo de la zona (ubicación referencial)"
      >
        <defs>
          <pattern id="tl-map-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(122,120,112,0.12)" strokeWidth="1" />
          </pattern>
          <linearGradient id="tl-map-land" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#ece7de" />
            <stop offset="1" stopColor="#ddd5c7" />
          </linearGradient>
        </defs>
        <rect width="800" height="450" fill="url(#tl-map-land)" />
        <rect width="800" height="450" fill="url(#tl-map-grid)" />
        <path d="M 0,320 Q 180,280 320,340 T 600,360 L 800,380 L 800,450 L 0,450 Z" fill="rgba(142,156,112,0.35)" />
        <path
          d="M 120,60 Q 260,40 340,100 Q 420,160 560,120 Q 700,80 800,120 L 800,0 L 120,0 Z"
          fill="rgba(201,169,110,0.12)"
        />
        <path d="M 0,225 L 800,225" stroke="#fff" strokeWidth="8" opacity="0.85" />
        <path d="M 0,225 L 800,225" stroke="rgba(122,120,112,0.3)" strokeWidth="1" strokeDasharray="6 4" />
        <path d="M 400,0 L 400,450" stroke="#fff" strokeWidth="8" opacity="0.85" />
        <path d="M 400,0 L 400,450" stroke="rgba(122,120,112,0.3)" strokeWidth="1" strokeDasharray="6 4" />
        <path d="M 0,120 L 800,110" stroke="#fff" strokeWidth="4" opacity="0.7" />
        <path d="M 0,340 L 800,350" stroke="#fff" strokeWidth="4" opacity="0.7" />
        <path d="M 180,0 L 200,450" stroke="#fff" strokeWidth="4" opacity="0.7" />
        <path d="M 620,0 L 640,450" stroke="#fff" strokeWidth="4" opacity="0.7" />
        <circle
          cx="400"
          cy="225"
          r="85"
          fill="rgba(201,169,110,0.14)"
          stroke="#c9a96e"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        {pins.map((pin, i) => (
          <g key={i} transform={`translate(${pin.x * 8} ${pin.y * 4.5})`}>
            {pin.primary ? (
              <>
                <circle r="22" fill="rgba(201,169,110,0.25)" className="motion-safe:animate-pulse" />
                <circle r="12" fill="#c9a96e" stroke="#fff" strokeWidth="3" />
                <text
                  y="-24"
                  textAnchor="middle"
                  fontFamily="Montserrat, sans-serif"
                  fontSize="10"
                  fontWeight="700"
                  fill="#141412"
                  letterSpacing="1.5"
                >
                  {pin.label.toUpperCase()}
                </text>
              </>
            ) : (
              <>
                <circle r="7" fill="#fff" stroke="#141412" strokeWidth="2" />
                <circle r="3" fill="#141412" />
                <text y="22" textAnchor="middle" fontFamily="Montserrat, sans-serif" fontSize="9" fontWeight="600" fill="#2c2c2a">
                  {pin.label}
                </text>
              </>
            )}
          </g>
        ))}
      </svg>
      <div className="absolute top-3.5 right-3.5 bg-white/92 px-3 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-muted uppercase">
        Ubicación referencial · Comuna
      </div>
      <div className="absolute bottom-3.5 left-3.5 bg-coal/88 px-3.5 py-2 text-[12px] font-medium tracking-[0.1em] text-white uppercase">
        📍 {label}
      </div>
    </div>
  );
}

/**
 * Pestaña «Ubicación». Las coordenadas del catálogo ya vienen desplazadas
 * 300–500 m (geoRef): el mapa muestra la zona, nunca la dirección exacta.
 */
export function TabUbicacion({ p }: { p: PropertyVM }) {
  const c = p.coords;
  const region = p.region ? ", " + p.region : "";
  return (
    <div className="animate-[fade-in_0.35s_both]">
      <p className="mb-[18px] text-[13.5px] leading-normal text-muted">
        {p.barrio || p.sector ? (
          <>
            Sector: <strong className="text-ink">{p.barrio ? p.barrio.name : p.sector}</strong> · {p.comuna}
            {region}
          </>
        ) : (
          <>
            Ubicación en {p.comuna}
            {region}.
          </>
        )}
      </p>
      {c ? (
        <div className="relative border border-ivory-2">
          <iframe
            title={`Mapa de la zona de la propiedad en ${p.comuna} (ubicación aproximada)`}
            src={`https://www.google.com/maps?q=${c.lat},${c.lng}&z=14&hl=es&output=embed`}
            className="block h-[420px] w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <a
            href={`https://www.google.com/maps?q=${c.lat},${c.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute right-3.5 bottom-3.5 bg-coal/88 px-3.5 py-2 text-[12px] font-medium tracking-[0.1em] text-white uppercase no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            📍 Ver zona en Google Maps
          </a>
          <div className="absolute top-3.5 left-3.5 bg-white/94 px-3 py-[7px] text-[11px] font-semibold tracking-[0.12em] text-ink uppercase shadow-[0_2px_10px_rgba(0,0,0,.12)]">
            Ubicación aproximada · referencial
          </div>
        </div>
      ) : (
        <MapMock pins={MAP_PINS} label={`${p.comuna || "Santiago"} · RM`} />
      )}
    </div>
  );
}
