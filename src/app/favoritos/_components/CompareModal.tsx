"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import type { Operation } from "@/types/property";
import { sectorOf } from "@/lib/sectores";
import type { FavView } from "./fav-model";

type Cell = string | number | null | undefined;

interface Row {
  p: FavView;
  price: string | null;
  priceNum: number | null;
  curr: string | null;
  priceCLP: string | null;
  ufm2: number | null;
  tipo: string;
  comuna: string;
  sector: string | null;
  beds: number | null;
  baths: number | null;
  util: number | null;
  total: number | null;
  cons: number | null;
  terr: number | null;
  parking: number | null;
  storage: Cell;
  privados: number | null;
  floor: number | null;
  orientation: string | null;
  gc: string | null;
  year: number | null;
  amen: string[];
  det: Record<string, string>;
}

type NumKey = "util" | "total" | "cons" | "terr" | "beds" | "baths" | "parking" | "privados";

function buildRow(p: FavView, rent: boolean): Row {
  const e = p.entry;
  const A = e?.areas;
  const f = e?.facts;
  const dual = !!e?.priceRent && (e?.ops?.length ?? 0) > 1;
  const price = rent && dual ? (e?.priceRent ?? null) : (e?.price ?? p.price) || null;
  const priceNum = rent && dual ? (e?.priceRentNum ?? null) : (e?.priceNum ?? p.priceNum);
  const curr = rent && dual ? (e?.currencyRent ?? null) : (e?.currency ?? e?.curr ?? null);
  const util = A?.util ?? null;
  const total = A?.total ?? null;
  const cons = A?.cons != null && A.cons !== util ? A.cons : util == null && total == null ? (e?.areaCons ?? p.m2 ?? null) : null;
  const terr = A?.terr ?? e?.areaTerr ?? p.m2Terreno ?? null;
  const m2ForRatio = util || cons || total;
  const barrio = e ? sectorOf(e) : null;
  return {
    p,
    price,
    priceNum,
    curr,
    priceCLP: !rent || !dual ? (e?.priceCLP ?? null) : null,
    ufm2: !rent && curr === "UF" && priceNum && m2ForRatio ? Math.round((priceNum / m2ForRatio) * 10) / 10 : null,
    tipo: e?.type ?? p.tipo,
    comuna: e?.comuna ?? p.comuna,
    sector: barrio?.name ?? e?.sector ?? null,
    beds: e?.beds ?? p.beds,
    baths: e?.baths ?? p.baths,
    util,
    total,
    cons,
    terr,
    parking: f?.parking ?? null,
    storage: f?.storage === true ? "Incluida" : f?.storage === false ? null : (f?.storage ?? null),
    privados: f?.privados ?? null,
    floor: f?.floor ?? null,
    orientation: f?.orientation ?? null,
    gc: f?.gastosComunes ?? null,
    year: f?.year ?? null,
    amen: p.amenities,
    det: e?.detalles ?? {},
  };
}

const has = (v: Cell): v is string | number => v != null && v !== "" && v !== "—";
const fmtNum = (n: Cell, suf?: string): string | null =>
  n == null || n === "" ? null : (typeof n === "number" ? n.toLocaleString("es-CL") : n) + (suf ? " " + suf : "");

/** Índice del mejor valor (menor o mayor), o -1 si no hay diferencia que destacar. */
function bestOf(vals: Cell[], mode: "min" | "max"): number {
  const nums = vals.map((v) => (typeof v === "number" ? v : null));
  const ok = nums.filter((v): v is number => v != null);
  if (ok.length < 2 || ok.every((v) => v === ok[0])) return -1;
  const t = mode === "min" ? Math.min(...ok) : Math.max(...ok);
  return nums.indexOf(t);
}

const TD = "border-b border-white/6 px-[18px] py-[14px] text-left align-middle font-sans text-[13.5px] text-white/78 max-[680px]:p-3";
const LABEL_TD = `${TD} text-[12px]! font-semibold tracking-[0.16em] text-white/55! uppercase`;
const VALUE_TD = `${TD} border-l border-l-[rgba(201,169,110,0.15)] font-medium`;

function CRow({ label, vals, show, best = -1 }: { label: string; vals: Cell[]; show?: (v: string | number) => ReactNode; best?: number }) {
  if (!vals.some(has)) return null;
  return (
    <tr>
      <th scope="row" className={LABEL_TD}>
        {label}
      </th>
      {vals.map((v, i) => (
        <td key={i} className={`${VALUE_TD} ${best === i ? "font-bold text-gold!" : ""}`}>
          {has(v) ? (show ? show(v) : v) : <span className="text-white/25">—</span>}
        </td>
      ))}
    </tr>
  );
}

function Group({ title, span }: { title: string; span: number }) {
  return (
    <tr>
      <th
        scope="colgroup"
        colSpan={span}
        className="border-b border-white/6 px-[18px] pt-[22px] pb-[14px] text-left font-sans text-[10px] font-bold tracking-[0.2em] text-gold uppercase max-[680px]:px-3"
      >
        {title}
      </th>
    </tr>
  );
}

interface CompareModalProps {
  items: FavView[];
  op: Operation | null;
  onClose: () => void;
}

/** Comparación lado a lado (legacy/js/Favoritos.js CompareModal). */
export function CompareModal({ items, op, onClose }: CompareModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const rent = op === "Arriendo";
  const rows = items.map((p) => buildRow(p, rent));

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      prev?.focus();
    };
  }, [onClose]);

  const num = (label: string, key: NumKey, suf?: string, mode: "min" | "max" = "max") => {
    const vals = rows.map((r) => r[key]);
    return <CRow label={label} vals={vals} show={(v) => fmtNum(v, suf)} best={bestOf(vals, mode)} />;
  };

  const span = rows.length + 1;
  const amenAll = [...new Set(rows.flatMap((r) => r.amen))].filter((a) => a && !/^(bodegas?|estacionamientos?)$/i.test(a.trim()));
  const detKeys = [...new Set(rows.flatMap((r) => Object.keys(r.det)))].filter(
    (k) => !/orientaci/i.test(k) && rows.some((r) => has(String(r.det[k] ?? "").trim())),
  );
  const sameCurrency = rows.every((r) => r.curr === rows[0].curr);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[1500] flex animate-[fade-in_0.25s_ease] items-center justify-center bg-[rgba(10,10,8,0.85)] p-[30px] backdrop-blur-[6px] max-[680px]:p-3"
    >
      <style href="tl-fav-modal" precedence="default">
        {"@keyframes tl-slide-up{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:translateY(0)}}"}
      </style>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="compare-title"
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-[1100px] animate-[tl-slide-up_0.3s_cubic-bezier(0.65,0.05,0.36,1)] overflow-auto border border-[rgba(201,169,110,0.4)] bg-[#1f1f1c] shadow-[0_30px_80px_rgba(0,0,0,0.6)] max-[680px]:max-h-[96vh]"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute top-4 right-4 z-[2] flex size-9 items-center justify-center rounded-full bg-white/8 text-[22px] leading-none text-white transition-colors duration-200 hover:bg-white/16 focus-visible:outline-2 focus-visible:outline-gold"
        >
          ×
        </button>
        <div className="border-b border-[rgba(201,169,110,0.15)] px-8 pt-7 pb-[22px] max-[680px]:px-6 max-[680px]:pt-[22px] max-[680px]:pb-[18px]">
          <p className="mb-[10px] font-sans text-[12px] font-bold tracking-[0.22em] text-gold uppercase">
            Comparar propiedades · {rent ? "Arriendo" : "Venta"}
          </p>
          <h2 id="compare-title" className="font-display text-[32px] font-medium tracking-[-0.01em] text-white max-[680px]:text-[24px]">
            {items.length} propiedades en {rent ? "arriendo" : "venta"}, lado a lado
          </h2>
        </div>
        <div className="overflow-x-auto pt-2">
          <table className="w-full min-w-[560px] border-collapse">
            <thead>
              <tr>
                <td className="w-[200px] min-w-[160px] border-b border-[rgba(201,169,110,0.15)] bg-black/25 p-0" />
                {rows.map((r) => (
                  <th
                    key={r.p.id}
                    scope="col"
                    className="border-b border-[rgba(201,169,110,0.15)] bg-black/25 p-0 text-left align-bottom font-normal"
                  >
                    <div className="min-w-[200px] border-l border-[rgba(201,169,110,0.15)] px-[18px] pt-[18px] pb-4">
                      <div className="relative mb-[14px] h-[130px] w-full overflow-hidden bg-black">
                        {r.p.image && (
                          <Image
                            src={r.p.image}
                            alt={`${r.p.title}${r.comuna && !r.p.title.includes(r.comuna) ? ", " + r.comuna : ""} — The Living Co.`}
                            fill
                            sizes="280px"
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div className="mb-1 font-display text-[18px] leading-[1.2] font-medium text-white">{r.p.title}</div>
                      <div className="font-sans text-[12px] font-normal tracking-[0.06em] text-white/55">
                        {r.tipo} · {r.sector ? r.sector + ", " : ""}
                        {r.comuna}
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <Group title="Valor" span={span} />
              <CRow
                label={rent ? "Arriendo mensual" : "Precio"}
                vals={rows.map((r) => r.price)}
                best={sameCurrency ? bestOf(rows.map((r) => r.priceNum), "min") : -1}
              />
              <CRow label="En pesos" vals={rows.map((r) => r.priceCLP)} />
              <CRow
                label="UF por m²"
                vals={rows.map((r) => r.ufm2)}
                show={(v) => "UF " + v.toLocaleString("es-CL")}
                best={bestOf(rows.map((r) => r.ufm2), "min")}
              />
              <CRow label="Gastos comunes" vals={rows.map((r) => r.gc)} />

              <Group title="Superficies" span={span} />
              {num("M² útiles", "util", "m²")}
              {num("M² totales", "total", "m²")}
              {num("M² construidos", "cons", "m²")}
              {num("M² terreno", "terr", "m²")}

              <Group title="La propiedad" span={span} />
              <CRow label="Tipo" vals={rows.map((r) => r.tipo)} />
              <CRow label="Comuna" vals={rows.map((r) => r.comuna)} />
              <CRow label="Sector" vals={rows.map((r) => r.sector)} />
              {num("Dormitorios", "beds")}
              {num("Baños", "baths")}
              {num("Estacionamientos", "parking")}
              <CRow label="Bodega" vals={rows.map((r) => r.storage)} show={(v) => (typeof v === "number" ? fmtNum(v) : v)} />
              {num("Privados", "privados")}
              <CRow label="Piso" vals={rows.map((r) => r.floor)} />
              <CRow label="Orientación" vals={rows.map((r) => r.orientation)} />
              <CRow label="Año de construcción" vals={rows.map((r) => r.year)} />
              {detKeys.map((k) => (
                <CRow key={k} label={k} vals={rows.map((r) => String(r.det[k] ?? "").trim() || null)} />
              ))}

              {amenAll.length > 0 && <Group title="Características" span={span} />}
              {amenAll.map((a) => (
                <tr key={a}>
                  <th scope="row" className={LABEL_TD}>
                    {a}
                  </th>
                  {rows.map((r) => (
                    <td key={r.p.id} className={`${VALUE_TD} text-[16px]!`}>
                      {r.amen.includes(a) ? (
                        <span className="font-bold text-gold">
                          ✓<span className="sr-only"> Sí</span>
                        </span>
                      ) : (
                        <span className="text-white/25">
                          ✗<span className="sr-only"> No</span>
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td className="border-t border-[rgba(201,169,110,0.15)] bg-black/25 p-[18px]" />
                {rows.map((r) => (
                  <td
                    key={r.p.id}
                    className="border-t border-l border-[rgba(201,169,110,0.15)] p-[18px] text-center"
                  >
                    <Link
                      href={r.p.href}
                      className="inline-block border border-gold bg-transparent px-[22px] py-[11px] font-sans text-[12px] font-bold tracking-[0.18em] text-gold uppercase transition-all duration-250 hover:bg-gold hover:text-coal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                    >
                      Ver propiedad →
                    </Link>
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
