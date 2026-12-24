"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { ApplyForm } from "./ApplyForm";
import { LaunchCountdown } from "./LaunchCountdown";
import { Waitbar } from "./Waitbar";
import { METHOD_STEPS, PICKS, SALTOS, rutaText, type Ruta } from "./content";

const STORAGE_KEY = "academyRuta";
const isRuta = (v: string | null): v is Ruta => v === "cero" || v === "corredor";

const wrap = "relative mx-auto max-w-[1180px] px-[clamp(18px,4vw,40px)]";
const eyebrow = "text-[10px] font-bold tracking-[0.22em] text-gold uppercase";
const h2 = "font-display text-[clamp(30px,4vw,48px)] leading-[1.1] font-medium tracking-[-0.01em]";
const btnGold =
  "inline-flex items-center justify-center gap-2.5 bg-gold px-[30px] py-4 text-[11px] font-bold tracking-[0.18em] text-coal uppercase transition-transform duration-200 hover:-translate-y-0.5";
const dotLive = "size-2 shrink-0 animate-[academy-pulse_1.6s_infinite] rounded-full bg-gold";

/**
 * Landing de The Living Academy. El camino elegido ("Parto de cero" / "Ya soy corredor")
 * adapta los textos, muestra u oculta bloques y se recuerda en sessionStorage (o ?ruta=).
 */
export function AcademyLanding() {
  const [ruta, setRuta] = useState<Ruta | null>(null);
  const [preview, setPreview] = useState(false);

  // Estado inicial que sólo existe en el navegador (query string / sessionStorage).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("ruta");
    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(STORAGE_KEY);
    } catch {}
    const initial = isRuta(q) ? q : isRuta(saved) ? saved : null;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza con el navegador al montar
    if (initial) setRuta(initial);
    if (/[?&]vista=exito\b/.test(window.location.search)) setPreview(true);
  }, []);

  const choose = (r: Ruta) => {
    setRuta(r);
    try {
      sessionStorage.setItem(STORAGE_KEY, r);
    } catch {}
    document.getElementById("camino")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      {/* HERO: los dos caminos */}
      <header className="relative flex min-h-[84vh] items-end overflow-hidden pt-[140px] pb-[90px] text-white max-[860px]:min-h-0 max-[860px]:pt-[120px] max-[860px]:pb-[60px]">
        <div aria-hidden className="absolute inset-0 scale-[1.04]">
          <Image src="/uploads/academy/hero-casa-lujo.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,14,12,0.55)_0%,rgba(14,14,12,0.55)_40%,rgba(14,14,12,0.96)_100%)]" />
        </div>
        <div className={`${wrap} z-1`}>
          <div className="mb-[26px] inline-flex items-center gap-2.5 border border-gold/30 px-4 py-2">
            <span className="size-1.5 rounded-full bg-gold shadow-[0_0_0_4px_rgba(201,169,110,0.2)]" />
            <p className={eyebrow}>The Living Academy · Lista previa abierta</p>
          </div>
          <h1 className="mb-6 max-w-[900px] font-display text-[clamp(38px,6vw,76px)] leading-[1.02] font-medium tracking-[-0.02em]">
            Aprende a vender propiedades de <em className="text-gold italic">alto valor</em>
          </h1>
          <p className="mb-[26px] max-w-[640px] text-[clamp(15px,1.4vw,17px)] leading-[1.75] text-white/82">
            {rutaText("lead", ruta)}
          </p>
          <p className="mb-3.5 text-[13px] font-bold tracking-[0.16em] text-white uppercase">
            ¿Cuál es tu punto de partida?{" "}
            <span className="ml-2.5 inline-block bg-gold px-2.5 py-1 text-[10px] tracking-[0.14em] text-coal">
              Elige una opción ↓
            </span>
          </p>
          <div role="group" aria-label="Elige tu camino" className="grid max-w-[760px] grid-cols-2 gap-4 max-[620px]:grid-cols-1">
            {PICKS.map((p, i) => {
              const on = ruta === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => choose(p.id)}
                  style={ruta ? undefined : { animationDelay: `${i * 1.3}s` }}
                  className={`group relative flex flex-col items-start gap-1.5 border-[1.5px] border-gold py-6 pr-[78px] pl-[26px] text-left shadow-[0_12px_34px_rgba(0,0,0,0.35)] backdrop-blur-[6px] transition-[background,transform,box-shadow] duration-250 hover:-translate-y-[3px] hover:shadow-[0_18px_44px_rgba(0,0,0,0.45),0_0_0_4px_rgba(201,169,110,0.25)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white ${
                    on ? "bg-gold text-coal" : "bg-coal/55 text-white hover:bg-gold/20"
                  } ${ruta ? "" : "animate-[academy-pick-glow_2.6s_ease-in-out_infinite]"}`}
                >
                  <span className={`text-xs tracking-[0.14em] uppercase ${on ? "text-coal" : "text-gold"}`}>{p.kicker}</span>
                  <b className="font-display text-[22px] leading-[1.2] font-medium">{p.title}</b>
                  <i
                    aria-hidden
                    className={`absolute top-1/2 right-5 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-xl font-bold not-italic transition-[transform,background,color] duration-250 group-hover:translate-x-[5px] ${
                      on ? "bg-coal text-gold" : "bg-gold text-coal"
                    }`}
                  >
                    →
                  </i>
                </button>
              );
            })}
          </div>
          <ol aria-label="Cómo funciona" className="mt-[26px] flex flex-wrap gap-x-[26px] gap-y-2.5">
            {["Elige tu camino", "Conoce el método", "Postula a la lista previa"].map((t, i) => (
              <li key={t} className="flex items-center gap-2.5 text-[12.5px] text-white/75">
                <b className="inline-flex size-6 items-center justify-center rounded-full border border-gold text-[11px] text-gold">
                  {i + 1}
                </b>
                {t}
              </li>
            ))}
          </ol>
        </div>
      </header>

      {/* TU CAMINO */}
      <section
        id="camino"
        className="relative scroll-mt-16 bg-coal pt-[clamp(70px,9vw,120px)] pb-[calc(clamp(70px,9vw,120px)+90px)] text-white"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_0%,rgba(201,169,110,0.12),transparent_55%)]"
        />
        <div className={wrap}>
          <p className={`${eyebrow} mb-3`}>{rutaText("eyebrow", ruta)}</p>
          <h2 className={`${h2} mb-7 text-white`}>{rutaText("title", ruta)}</h2>

          {ruta !== "cero" && (
            <ul className="mb-[34px] grid grid-cols-3 gap-3 max-[860px]:grid-cols-1">
              {SALTOS.map((s) => (
                <li
                  key={s.title}
                  className="grid grid-cols-[44px_1fr] items-start gap-4 border border-gold/25 bg-white/[0.03] p-5"
                >
                  <i className="flex size-11 items-center justify-center rounded-full border border-gold/30 text-lg text-gold not-italic">
                    {s.icon}
                  </i>
                  <div>
                    <strong className="mb-1 block font-display text-[19px] font-medium text-white">{s.title}</strong>
                    <p className="text-[13.5px] leading-[1.6] text-white/60">{s.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <p className="mb-[22px] text-[11px] font-bold tracking-[0.18em] text-white/55 uppercase">
            {rutaText("stepsTitle", ruta)}
          </p>
          <ol className="grid grid-cols-4 border-t border-gold/50 max-[860px]:grid-cols-2 max-[520px]:grid-cols-1">
            {METHOD_STEPS.map((s, i) => (
              <li
                key={s.title}
                className="relative pt-6 pr-[22px] pb-[26px] before:absolute before:-top-1.5 before:left-0 before:size-[11px] before:rounded-full before:border-2 before:border-gold before:bg-coal last:before:bg-gold"
              >
                <b className="mb-2 block text-[10px] tracking-[0.2em] text-gold uppercase">{String(i + 1).padStart(2, "0")}</b>
                <strong className="mb-1.5 block font-display text-xl font-medium text-white">{s.title}</strong>
                <p className="text-[13.5px] leading-[1.55] text-white/60">{s.text}</p>
              </li>
            ))}
          </ol>

          <div
            id="camino-next"
            className="mt-[30px] flex flex-wrap items-center justify-between gap-[18px] border border-gold/30 bg-gold/8 px-[26px] py-[22px] text-white"
          >
            <p className="flex items-center gap-3 text-[15px] leading-normal">
              <span className={dotLive} />
              <span>
                Solo pueden entrar quienes <strong className="font-semibold text-gold">postulan a la lista previa</strong>
              </span>
            </p>
            <a href="#postula" className={btnGold}>
              Postular a la lista previa ↓
            </a>
          </div>
        </div>
      </section>

      {/* LISTA PREVIA + POSTULACIÓN */}
      <section id="postula" className="scroll-mt-16 bg-ivory pb-[clamp(70px,9vw,120px)] text-ink">
        <div className={wrap}>
          <div
            id="lanzamiento"
            className="relative z-2 mx-auto -mt-[90px] max-w-[980px] overflow-hidden border border-gold/45 bg-[linear-gradient(160deg,#1f1e1b_0%,var(--color-coal)_60%)] px-[clamp(20px,4vw,52px)] pt-[clamp(34px,5vw,54px)] pb-[clamp(30px,4vw,44px)] text-center text-white shadow-[0_30px_80px_rgba(20,20,18,0.28)] before:pointer-events-none before:absolute before:inset-0 before:bg-[radial-gradient(ellipse_at_50%_-10%,rgba(201,169,110,0.22),transparent_60%)] after:pointer-events-none after:absolute after:inset-2.5 after:border after:border-gold/14"
          >
            <p className="relative mb-3.5 inline-flex items-center gap-2.5 border border-gold/30 bg-gold/8 px-3.5 py-[7px] text-[10px] font-bold tracking-[0.22em] text-gold uppercase">
              <span className={dotLive} />
              Lista previa abierta · Fecha por anunciar
            </p>
            <h2 className={`${h2} relative mx-auto mb-[34px] max-w-[680px] text-[clamp(28px,3.6vw,44px)] text-white`}>
              Solo entras si estás en la <em className="text-gold italic">lista previa</em>
            </h2>
            <div className="relative grid grid-cols-3 border-t border-gold/25 max-[860px]:grid-cols-1">
              <ListTile>
                <BigFigure>10</BigFigure>
                <TileText>
                  Seleccionados entre
                  <br />
                  los postulantes
                </TileText>
                <div className="mt-0.5 flex flex-wrap justify-center gap-1.5" aria-hidden>
                  {Array.from({ length: 10 }, (_, i) => (
                    <i key={i} className="size-3 border-[1.5px] border-gold bg-gold/35" />
                  ))}
                </div>
              </ListTile>
              <ListTile divided>
                <LaunchCountdown targetId="lanzamiento" />
                <TileText>Apertura por anunciar</TileText>
              </ListTile>
              <ListTile divided>
                <BigFigure>✓</BigFigure>
                <TileText>
                  Sin postular,
                  <br />
                  no hay acceso
                </TileText>
              </ListTile>
            </div>
          </div>

          <div className="mt-[clamp(56px,7vw,84px)] text-center">
            <span className="mb-[18px] inline-flex items-center gap-2 bg-coal px-4 py-2 text-[10.5px] font-bold tracking-[0.22em] text-gold uppercase before:size-[7px] before:animate-[academy-pulse_1.6s_infinite] before:rounded-full before:bg-gold">
              Paso obligatorio
            </span>
            <h2 className={`${h2} mb-3 text-[clamp(34px,4.8vw,58px)] text-ink`}>
              Postula en <em className="text-gold italic">7 preguntas</em>
            </h2>
            <p className="text-[clamp(15px,1.4vw,17px)] text-muted">Sin este formulario no puedes ser seleccionado.</p>
            <span aria-hidden className="mx-auto mt-[18px] block animate-[academy-bajar_1.8s_ease-in-out_infinite] text-[22px] text-gold">
              ↓
            </span>
          </div>

          <ApplyForm ruta={ruta} preview={preview} />

          <p className="mx-auto mt-9 max-w-[760px] text-center text-[11px] leading-[1.6] text-muted/90">
            Las cifras de comisión e ingresos son referenciales y se muestran solo con fines ilustrativos. No constituyen
            una promesa, garantía ni proyección de ingresos. Los resultados dependen de cada persona, su esfuerzo, el
            mercado y múltiples factores fuera de nuestro control.
          </p>
        </div>
      </section>

      <Waitbar formId="postula" launchId="lanzamiento" nextId="camino-next" />
    </>
  );
}

function ListTile({ children, divided = false }: { children: ReactNode; divided?: boolean }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 px-[18px] pt-7 pb-1.5 max-[860px]:px-2.5 max-[860px]:py-6 ${
        divided ? "border-l border-gold/25 max-[860px]:border-t max-[860px]:border-l-0" : ""
      }`}
    >
      {children}
    </div>
  );
}

function BigFigure({ children }: { children: ReactNode }) {
  return (
    <strong className="bg-[linear-gradient(180deg,#e6cf9f,var(--color-gold))] bg-clip-text font-display text-[clamp(54px,6vw,72px)] leading-[0.9] font-semibold text-transparent">
      {children}
    </strong>
  );
}

function TileText({ children }: { children: ReactNode }) {
  return (
    <span className="max-w-[220px] text-[10.5px] leading-normal font-semibold tracking-[0.16em] text-white/75 uppercase">
      {children}
    </span>
  );
}
