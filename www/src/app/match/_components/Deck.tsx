"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import Image from "next/image";
import { useFavorites } from "@/stores/favorites";
import { regionShort, type Scored } from "./match-data";
import { DetailModal } from "./DetailModal";
import { ActionBtn, Badge, LIKE, LikeIcon, MAYBE, MaybeIcon, NOPE, NopeIcon, Spec, type Decision } from "./parts";

export interface DeckResult {
  liked: Scored[];
  maybe: Scored[];
  passed: Scored[];
}

function Stamp({
  label,
  color,
  op,
  rot,
  className,
  baseTransform = "",
}: {
  label: string;
  color: string;
  op: number;
  rot: number;
  className: string;
  baseTransform?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute z-[6] rounded-lg border-[3px] bg-coal/35 px-4 py-1.5 text-[22px] font-bold tracking-[0.06em] uppercase ${className}`}
      style={{
        opacity: op,
        transform: `${baseTransform} rotate(${rot}deg)`,
        transition: op === 0 ? "opacity .2s" : "none",
        borderColor: color,
        color,
      }}
    >
      {label}
    </div>
  );
}


interface CardProps {
  p: Scored;
  style: CSSProperties;
  drag: { x: number; y: number } | null;
  onPointerDown?: (e: PointerEvent<HTMLDivElement>) => void;
  isTop: boolean;
  zIndex: number;
  onOpenDetail?: () => void;
  photoIdx: number;
}

/** Carta del mazo (Card). */
function Card({ p, style, drag, onPointerDown, isTop, zIndex, onOpenDetail, photoIdx }: CardProps) {
  const imgs = p.imgs;
  const imgIdx = isTop ? Math.min(photoIdx || 0, imgs.length - 1) : 0;
  const dx = drag ? drag.x : 0;
  const dy = drag ? drag.y : 0;
  const likeOp = Math.max(0, Math.min(1, dx / 90));
  const nopeOp = Math.max(0, Math.min(1, -dx / 90));
  const maybeOp = Math.max(0, Math.min(1, -dy / 90)) * (Math.abs(dx) < 60 ? 1 : 0);
  const stop = (e: PointerEvent) => e.stopPropagation();
  const where = p.comuna && !p.title.includes(p.comuna) ? ", " + p.comuna : "";

  return (
    <div className="absolute inset-0" style={{ ...style, zIndex }} aria-hidden={isTop ? undefined : true} inert={!isTop}>
      <div
        onPointerDown={isTop ? onPointerDown : undefined}
        className={`relative size-full touch-none overflow-hidden rounded-[14px] bg-coal-2 shadow-[0_30px_70px_rgba(0,0,0,0.5)] select-none ${
          isTop ? "cursor-grab active:cursor-grabbing" : "cursor-default"
        }`}
      >
        <Image
          src={imgs[imgIdx]}
          alt={`${p.title}${where} — The Living Co.`}
          fill
          draggable={false}
          priority={isTop}
          sizes="400px"
          className="pointer-events-none object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(14,13,11,0.95)_4%,rgba(14,13,11,0.35)_38%,rgba(14,13,11,0.05)_60%)]" />
        {isTop && imgs.length > 1 && (
          <div aria-hidden="true" className="absolute top-3.5 right-3.5 left-3.5 z-[5] flex gap-[5px]">
            {imgs.map((_, k) => (
              <div key={k} className={`h-[3px] flex-1 rounded-sm ${k === imgIdx ? "bg-gold" : "bg-white/40"}`} />
            ))}
          </div>
        )}
        <div className="absolute top-[26px] right-4 z-[5] flex items-center gap-[7px] rounded-[40px] border border-gold/50 bg-coal/78 px-3.5 py-[7px] backdrop-blur-[6px]">
          <Badge score={p.score} />
        </div>
        <div className="absolute top-[26px] left-4 z-[5] rounded-[2px] bg-gold/92 px-3 py-1.5 text-[12px] font-bold tracking-[0.12em] text-coal uppercase">
          {p.op === "Venta" ? "En venta" : "Arriendo"}
        </div>
        {isTop && (
          <>
            <Stamp label="Me gusta" color={LIKE} op={likeOp} rot={-14} className="top-10 left-6" />
            <Stamp label="Paso" color={NOPE} op={nopeOp} rot={14} className="top-10 right-6" />
            <Stamp
              label="Tal vez"
              color={MAYBE}
              op={maybeOp}
              rot={-4}
              className="bottom-[150px] left-1/2"
              baseTransform="translateX(-50%)"
            />
            <button
              type="button"
              onPointerDown={stop}
              onClick={onOpenDetail}
              aria-label="Ver detalle de la propiedad"
              title="Ver detalle"
              className="absolute top-16 right-4 z-[6] flex size-[38px] cursor-pointer items-center justify-center rounded-full border border-gold/50 bg-coal/70 text-gold-light backdrop-blur-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 16v-4M12 8h.01" />
              </svg>
            </button>
          </>
        )}
        <div className="absolute inset-x-0 bottom-0 z-[3] px-[22px] py-6">
          <p className="mb-[7px] text-[12px] font-semibold tracking-[0.16em] text-gold-light uppercase">
            {p.comuna} · {regionShort(p.region)}
          </p>
          <h3
            onPointerDown={isTop ? stop : undefined}
            onClick={isTop ? onOpenDetail : undefined}
            className={`mb-1.5 font-display text-[27px] leading-[1.1] font-medium text-white ${isTop ? "cursor-pointer" : ""}`}
          >
            {p.title}
          </h3>
          <p className="mb-3.5 font-display text-[22px] font-medium text-gold-light">{p.price}</p>
          <div className="mb-3.5 flex flex-wrap gap-[18px]">
            {p.beds != null && <Spec icon="bed">{p.beds} dorm.</Spec>}
            {p.baths != null && <Spec icon="bath">{p.baths} baños</Spec>}
            {p.areaCons ? <Spec icon="area">{p.areaCons} m²</Spec> : null}
          </div>
          <div className="mb-3.5 flex flex-wrap gap-[7px]">
            {p.reasons.map((r, k) => (
              <span key={k} className="rounded-[30px] border border-gold/30 bg-gold/16 px-[11px] py-[5px] text-[12px] text-white/82">
                ✦ {r}
              </span>
            ))}
          </div>
          {isTop && (
            <button
              type="button"
              onPointerDown={stop}
              onClick={onOpenDetail}
              className="cursor-pointer rounded-[30px] border border-ivory/25 bg-ivory/10 px-[18px] py-[9px] text-[12.5px] font-semibold tracking-[0.12em] text-white uppercase backdrop-blur-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              Ver detalle ↗
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function Tally({ color, n, label, sr }: { color: string; n: number; label: string; sr: string }) {
  return (
    <span className="inline-flex items-center gap-[5px] text-[13.5px] font-semibold" style={{ color }}>
      <span aria-hidden="true">{label}</span> {n}
      <span className="sr-only"> {sr}</span>
    </span>
  );
}

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const TH = 95;

/** Mazo para deslizar: me gusta → / paso ← / tal vez ↑ (Deck). */
export function Deck({ cards, onComplete }: { cards: Scored[]; onComplete: (r: DeckResult) => void }) {
  const [idx, setIdx] = useState(0);
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false });
  const [fly, setFly] = useState<{ x: number; y: number } | null>(null);
  const [result, setResult] = useState<DeckResult>({ liked: [], maybe: [], passed: [] });
  const [detailOpen, setDetailOpen] = useState(false);
  const [photoIdx, setPhotoIdx] = useState(0);
  const startRef = useRef<{ x: number; y: number } | null>(null);
  const dragRef = useRef({ x: 0, y: 0 });
  const animatingRef = useRef(false);
  const stackRef = useRef<HTMLDivElement>(null);
  const current = cards[idx];

  const commit = useCallback(
    (decision: Decision) => {
      const prop = cards[idx];
      if (animatingRef.current || !prop) return;
      animatingRef.current = true;
      let flyTo: { x: number; y: number };
      if (decision === "like") {
        flyTo = { x: window.innerWidth, y: -40 };
        setResult((r) => ({ ...r, liked: [...r.liked, prop] }));
        // Igual que antes: «me gusta» la guarda en favoritos.
        useFavorites.getState().add({
          id: prop.id,
          title: prop.title,
          subtitle: prop.subtitle,
          type: prop.type,
          op: prop.op,
          price: prop.price,
          priceNum: prop.priceNum,
          comuna: prop.comuna,
          beds: prop.beds,
          baths: prop.baths,
          areaCons: prop.areaCons,
          areaTerr: prop.areaTerr,
          imgs: prop.imgs.slice(0, 1),
        });
      } else if (decision === "maybe") {
        flyTo = { x: 0, y: -window.innerHeight };
        setResult((r) => ({ ...r, maybe: [...r.maybe, prop] }));
      } else {
        flyTo = { x: -window.innerWidth, y: -40 };
        setResult((r) => ({ ...r, passed: [...r.passed, prop] }));
      }
      setFly(flyTo);
      setTimeout(() => {
        setFly(null);
        setDrag({ x: 0, y: 0, active: false });
        setPhotoIdx(0);
        animatingRef.current = false;
        setIdx((v) => v + 1);
      }, 340);
    },
    [cards, idx],
  );

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (animatingRef.current) return;
    startRef.current = { x: e.clientX, y: e.clientY };
    dragRef.current = { x: 0, y: 0 };
    setDrag({ x: 0, y: 0, active: true });
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  useEffect(() => {
    if (!drag.active) return;
    const move = (e: globalThis.PointerEvent) => {
      if (!startRef.current) return;
      dragRef.current = { x: e.clientX - startRef.current.x, y: e.clientY - startRef.current.y };
      setDrag({ ...dragRef.current, active: true });
    };
    const up = () => {
      const downX = startRef.current ? startRef.current.x : null;
      const d = dragRef.current;
      startRef.current = null;
      setDrag({ x: 0, y: 0, active: false });
      if (d.x > TH) return commit("like");
      if (d.x < -TH) return commit("nope");
      if (d.y < -TH && Math.abs(d.x) < 70) return commit("maybe");
      // Toque (sin arrastre): izquierda = foto anterior, derecha = siguiente.
      if (Math.abs(d.x) < 10 && Math.abs(d.y) < 10 && downX != null) {
        const n = current ? current.imgs.length : 1;
        const rect = stackRef.current?.getBoundingClientRect();
        if (n > 1 && rect) {
          const rel = downX - rect.left;
          setPhotoIdx((p) => (rel < rect.width * 0.42 ? (p - 1 + n) % n : (p + 1) % n));
        }
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [drag.active, commit, current]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (detailOpen) return;
      const t = e.target;
      if (t instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (e.key === "ArrowRight") commit("like");
      else if (e.key === "ArrowLeft") commit("nope");
      else if (e.key === "ArrowUp") {
        e.preventDefault();
        commit("maybe");
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [commit, detailOpen]);

  const done = idx >= cards.length && cards.length > 0;
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => onComplete(result), 200);
    return () => clearTimeout(t);
  }, [done, result, onComplete]);

  if (idx >= cards.length) {
    return (
      <section aria-busy="true" className="flex min-h-screen items-center justify-center bg-coal">
        <div className="size-11 animate-[spin_.9s_linear_infinite] rounded-full border-2 border-gold/20 border-t-gold" />
      </section>
    );
  }

  return (
    <section
      aria-label="Tus matches"
      className="flex min-h-screen flex-col items-center bg-[radial-gradient(90%_60%_at_50%_0%,rgba(201,169,110,0.08),transparent_55%),var(--color-coal)] px-4 pt-[92px] pb-7"
    >
      <div className="mb-4 flex w-full max-w-[400px] items-center justify-between">
        <span className="text-[12.5px] tracking-[0.1em] text-ivory/50" aria-live="polite">
          Carta {idx + 1} de {cards.length}
          <span className="sr-only">: {current.title}, {current.price}, {current.score}% match</span>
        </span>
        <div className="flex gap-3.5">
          <Tally color={LIKE} n={result.liked.length} label="♥" sr="me gusta" />
          <Tally color={MAYBE} n={result.maybe.length} label="★" sr="tal vez" />
        </div>
      </div>
      <div ref={stackRef} className="relative h-[min(620px,68vh)] w-full max-w-[400px]">
        {[2, 1, 0].map((off) => {
          const ci = idx + off;
          if (ci >= cards.length) return null;
          const isTop = off === 0;
          let transform: string, transition: string;
          if (isTop) {
            if (fly) {
              transform = `translate(${fly.x}px, ${fly.y}px) rotate(${fly.x * 0.05}deg)`;
              transition = `transform .34s ${EASE}`;
            } else {
              transform = `translate(${drag.x}px, ${drag.y}px) rotate(${drag.x * 0.045}deg)`;
              transition = drag.active ? "none" : `transform .3s ${EASE}`;
            }
          } else {
            transform = `translateY(${off * 14}px) scale(${1 - off * 0.05})`;
            transition = `transform .3s ${EASE}`;
          }
          return (
            <Card
              key={cards[ci].id}
              p={cards[ci]}
              isTop={isTop}
              zIndex={10 - off}
              style={{ transform, transition }}
              drag={isTop && !fly ? drag : null}
              onPointerDown={onPointerDown}
              photoIdx={isTop ? photoIdx : 0}
              onOpenDetail={isTop ? () => setDetailOpen(true) : undefined}
            />
          );
        })}
      </div>
      {detailOpen && current && (
        <DetailModal
          p={current}
          onClose={() => setDetailOpen(false)}
          onAct={(d) => {
            setDetailOpen(false);
            commit(d);
          }}
        />
      )}
      <div className="mt-[22px] flex items-center justify-center gap-5">
        <ActionBtn onClick={() => commit("nope")} title="Pasar (←)" size={58} color={NOPE} border="rgba(194,96,79,0.5)">
          <NopeIcon size={22} />
        </ActionBtn>
        <ActionBtn onClick={() => commit("maybe")} title="Tal vez (↑)" size={48} color={MAYBE} border="rgba(201,169,110,0.5)">
          <MaybeIcon size={20} />
        </ActionBtn>
        <ActionBtn onClick={() => commit("like")} title="Me gusta (→)" size={64} color={LIKE} border="rgba(79,157,107,0.5)">
          <LikeIcon size={28} />
        </ActionBtn>
      </div>
      <p className="mt-4 text-center text-[12px] tracking-[0.08em] text-ivory/40">
        Toca la foto para ver más · arrastra para decidir · ← pasar · ★ tal vez · → favorito
      </p>
    </section>
  );
}
