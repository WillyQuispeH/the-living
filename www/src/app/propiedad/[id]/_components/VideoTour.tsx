"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { areaSpecs, fmtArea, type PropertyVM } from "./view-model";

// ── API de YouTube (para forzar la mejor calidad, como el sitio anterior) ──
interface YTPlayer {
  playVideo(): void;
  destroy(): void;
  getAvailableQualityLevels?(): string[];
  getPlaybackQuality?(): string;
  setPlaybackQuality?(q: string): void;
  setPlaybackQualityRange?(a: string, b: string): void;
}
interface YTEvent<T = unknown> {
  target: YTPlayer;
  data: T;
}
interface YTNamespace {
  Player: new (
    el: HTMLElement,
    opts: {
      videoId: string;
      host?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: YTEvent) => void;
        onStateChange?: (e: YTEvent<number>) => void;
        onPlaybackQualityChange?: (e: YTEvent<string>) => void;
      };
    },
  ) => YTPlayer;
}
declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;
function loadYouTubeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!ytApiPromise)
    ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        if (window.YT) resolve(window.YT);
      };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.onerror = () => reject(new Error("YT_API_ERROR"));
      document.head.appendChild(s);
      setTimeout(() => reject(new Error("YT_API_TIMEOUT")), 6000);
    }).catch((e: unknown) => {
      ytApiPromise = null;
      throw e;
    });
  return ytApiPromise;
}

const YT_QUALITY_ORDER = ["highres", "hd2160", "hd1440", "hd1080", "hd720", "large", "medium", "small", "tiny"];
function forceHighQuality(player: YTPlayer) {
  try {
    const avail = player.getAvailableQualityLevels?.() || [];
    const q = YT_QUALITY_ORDER.find((x) => avail.includes(x)) || "hd1080";
    player.setPlaybackQualityRange?.(q, q);
    player.setPlaybackQuality?.(q);
  } catch {
    /* la API puede no estar lista */
  }
}

/** Reproductor con la API de YouTube (calidad alta); si falla, iframe simple. */
function YouTubeHQ({ id, title, fallbackSrc }: { id: string; title: string; fallbackSrc: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let player: YTPlayer | null = null;
    let timer: ReturnType<typeof setInterval> | undefined;
    let cancelled = false;
    loadYouTubeApi()
      .then((YT) => {
        if (cancelled || !host.current) return;
        player = new YT.Player(host.current, {
          videoId: id,
          host: "https://www.youtube-nocookie.com",
          playerVars: { autoplay: 1, rel: 0, modestbranding: 1, playsinline: 1, vq: "hd1080" },
          events: {
            onReady: (e) => {
              forceHighQuality(e.target);
              e.target.playVideo();
            },
            onStateChange: (e) => {
              if (e.data === 1 || e.data === 3) forceHighQuality(e.target);
            },
            onPlaybackQualityChange: (e) => {
              if (YT_QUALITY_ORDER.indexOf(e.data) > YT_QUALITY_ORDER.indexOf("hd1080")) forceHighQuality(e.target);
            },
          },
        });
        let n = 0;
        timer = setInterval(() => {
          if (player) forceHighQuality(player);
          if (++n > 10) clearInterval(timer);
        }, 1000);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      clearInterval(timer);
      try {
        player?.destroy();
      } catch {
        /* nada */
      }
    };
  }, [id]);

  if (failed)
    return (
      <iframe
        src={fallbackSrc}
        title={title}
        className="absolute inset-0 size-full border-0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />
    );
  // La API reemplaza el div interno por el iframe: se envuelve para que React no lo pise.
  return (
    <div className="absolute inset-0 [&>div]:absolute [&>div]:inset-0 [&_iframe]:absolute [&_iframe]:inset-0 [&_iframe]:size-full! [&_iframe]:border-0" title={title}>
      <div ref={host} />
    </div>
  );
}

const PlayIcon = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M8 5.5v13l11-6.5z" />
  </svg>
);

/** Recorrido en video (horizontal o vertical tipo Shorts). Sólo si la ficha trae video. */
export function VideoTour({ p, play, onPlay }: { p: PropertyVM; play: boolean; onPlay: () => void }) {
  const [poster, setPoster] = useState(() => `https://i.ytimg.com/vi/${p.video}/maxresdefault.jpg`);
  if (!p.video) return null;
  const vertical = p.videoVertical;
  const src = `https://www.youtube-nocookie.com/embed/${p.video}?autoplay=1&rel=0&modestbranding=1&playsinline=1&vq=hd1080`;
  const posterSrc = vertical && p.imgs[0] ? p.imgs[0] : poster;
  const a = areaSpecs(p.areas, true)[0];
  const hq = `https://i.ytimg.com/vi/${p.video}/hqdefault.jpg`;

  const frame = (
    <div
      className={`relative overflow-hidden bg-coal ${
        vertical
          ? "aspect-[9/16] w-full shadow-[0_18px_50px_rgba(0,0,0,0.4)] max-[760px]:mx-auto max-[760px]:max-w-[400px]"
          : "aspect-video shadow-[0_18px_50px_rgba(0,0,0,0.18)]"
      }`}
    >
      {play ? (
        <YouTubeHQ id={p.video} title={`Video recorrido — ${p.title}`} fallbackSrc={src} />
      ) : (
        <button
          type="button"
          onClick={onPlay}
          aria-label={`Reproducir video recorrido de ${p.title}`}
          className="group absolute inset-0 block size-full cursor-pointer border-0 bg-coal p-0 after:absolute after:inset-0 after:bg-[linear-gradient(180deg,rgba(10,10,8,0.05)_40%,rgba(10,10,8,0.6))] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold"
        >
          {vertical ? (
            <Image
              src={posterSrc}
              alt=""
              fill
              sizes="(max-width: 760px) 100vw, 400px"
              className="object-cover opacity-88 transition-[transform,opacity] duration-600 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] group-hover:scale-[1.03] group-hover:opacity-100"
            />
          ) : (
            // Miniatura de YouTube sin optimizar: si no existe la versión maxres, YouTube devuelve un gris de 120 px.
            <Image
              src={posterSrc}
              alt=""
              fill
              unoptimized
              sizes="(max-width: 1100px) 100vw, 900px"
              onLoad={(e) => {
                if (e.currentTarget.naturalWidth <= 120 && posterSrc !== hq) setPoster(hq);
              }}
              onError={() => setPoster(hq)}
              className="object-cover opacity-88 transition-[transform,opacity] duration-600 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] group-hover:scale-[1.03] group-hover:opacity-100"
            />
          )}
          <span className="absolute top-1/2 left-1/2 z-[2] flex size-[84px] -translate-1/2 items-center justify-center rounded-full bg-gold pl-1 text-coal shadow-[0_0_0_10px_rgba(201,169,110,0.25)] transition-transform duration-250 group-hover:scale-[1.08] max-[760px]:size-16">
            <PlayIcon size={30} />
          </span>
          <span className="absolute bottom-5 left-6 z-[2] text-[12.5px] font-semibold tracking-[0.18em] text-white uppercase max-[760px]:bottom-3.5 max-[760px]:left-4 max-[760px]:text-[12px]">
            Ver video recorrido
          </span>
        </button>
      )}
    </div>
  );

  const eyebrow = (
    <p className="mb-2 text-[12px] font-bold tracking-[0.2em] text-gold uppercase">Recorrido en video</p>
  );
  const titleCls = "m-0 font-display text-[clamp(26px,3vw,34px)] leading-[1.15] font-medium";

  if (!vertical)
    return (
      <section id="video-recorrido" aria-label="Recorrido en video" className="mb-10 scroll-mt-[90px]">
        <div className="mb-4">
          {eyebrow}
          <h2 className={`${titleCls} text-ink`}>Recorre la propiedad antes de visitarla</h2>
        </div>
        {frame}
      </section>
    );

  return (
    <section
      id="video-recorrido"
      aria-label="Recorrido en video"
      className="mb-10 grid scroll-mt-[90px] grid-cols-[minmax(0,400px)_minmax(0,1fr)] items-center gap-10 bg-coal p-7 text-white max-[760px]:-mx-[18px] max-[760px]:grid-cols-1 max-[760px]:gap-6 max-[760px]:p-5"
    >
      {frame}
      <div>
        {eyebrow}
        <h2 className={`${titleCls} mb-3.5 text-white`}>Recorre la propiedad antes de visitarla</h2>
        <p className="m-0 mb-5 max-w-[420px] text-[15.5px] leading-[1.75] text-white/72">
          Mira cómo se viven sus espacios, la luz y la distribución en un recorrido grabado por nuestro equipo.
        </p>
        <ul className="m-0 mb-[26px] flex list-none flex-wrap gap-x-[22px] gap-y-2.5 p-0 text-[13.5px] tracking-[0.04em] text-white/87">
          {a && (
            <li>
              <strong className="mr-1 font-display text-[22px] font-medium text-gold">{fmtArea(a.val)} m²</strong> {a.short}
            </li>
          )}
          {p.beds != null && (
            <li>
              <strong className="mr-1 font-display text-[22px] font-medium text-gold">{p.beds}</strong>{" "}
              {p.beds === 1 ? "dormitorio" : "dormitorios"}
            </li>
          )}
          {p.baths != null && (
            <li>
              <strong className="mr-1 font-display text-[22px] font-medium text-gold">{p.baths}</strong>{" "}
              {p.baths === 1 ? "baño" : "baños"}
            </li>
          )}
        </ul>
        {!play && (
          <button
            type="button"
            onClick={onPlay}
            className="mr-[18px] mb-3 inline-flex cursor-pointer items-center bg-gold px-6 py-[13px] text-[12.5px] font-bold tracking-[0.16em] text-coal uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            ▶&nbsp; Reproducir video
          </button>
        )}
        <a
          href="#sidebar"
          className="inline-block border-b border-gold/40 pb-[3px] text-[12.5px] font-semibold tracking-[0.14em] text-gold uppercase"
        >
          Coordinar una visita →
        </a>
      </div>
    </section>
  );
}
