"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { HERO_VIDEO } from "./content";

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

/** Oculta los controles que Safari dibuja sobre un video cuyo autoplay bloqueó. */
const NO_NATIVE_CONTROLS =
  "[&::-webkit-media-controls]:hidden! [&::-webkit-media-controls-start-playback-button]:hidden! [&::-webkit-media-controls-play-button]:hidden! [&::-webkit-media-controls-overlay-play-button]:hidden!";

/**
 * Fondo del hero (legacy/index.html "Seamless hero loop"):
 * - Póster estático (CSS, precargado desde la página) siempre debajo.
 * - El video (boomerang en loop nativo) recibe su fuente recién tras el `load`
 *   de la página: liviana ≤768px, completa en escritorio. Nace invisible y se
 *   muestra sólo cuando de verdad reproduce.
 * - Movimiento reducido o conexión lenta (saveData / 2g) → sólo el póster.
 * - Si el navegador bloquea el autoplay, se muestra el WebP animado (pesado)
 *   y se reintenta con el primer gesto del usuario.
 * - Se reanuda al volver a la página (bfcache), al enfocar y al hacerse visible.
 */
export function HeroBackground() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [animSrc, setAnimSrc] = useState<string | null>(null);
  const [animLoaded, setAnimLoaded] = useState(false);

  useEffect(() => {
    const a = videoRef.current;
    if (!a) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const conn = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
    const lite = !!conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType ?? "");
    if (reduce || lite) return;

    const mobile = window.matchMedia("(max-width: 768px)").matches;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms));
    let disposed = false;
    let looping = false;
    let gestureArmed = false;
    const gestureEvents = ["pointerdown", "touchstart", "scroll", "keydown"] as const;

    const kick = () => {
      gestureArmed = false;
      gestureEvents.forEach((ev) => window.removeEventListener(ev, kick));
      a.play().catch(() => {});
    };
    const armGestureResume = () => {
      if (disposed) return;
      setAnimSrc(mobile ? HERO_VIDEO.animMobile : HERO_VIDEO.anim);
      if (gestureArmed) return;
      gestureArmed = true;
      gestureEvents.forEach((ev) => window.addEventListener(ev, kick, { passive: true, once: true }));
    };
    const armIfBlocked = (e: unknown) => {
      if (e instanceof DOMException && e.name === "NotAllowedError") armGestureResume();
    };
    const armIfStuck = (ms: number) =>
      later(() => {
        if (a.paused && document.visibilityState === "visible") armGestureResume();
      }, ms);

    const reveal = () => {
      if (!a.paused && a.currentTime > 0) a.style.opacity = "1";
    };
    const onPause = () => {
      a.style.opacity = "0";
      armIfStuck(800);
    };

    const setup = () => {
      if (disposed) return;
      if (!a.getAttribute("src")) {
        // El video no compite con la carga inicial.
        if (document.readyState !== "complete") return;
        a.src = mobile ? HERO_VIDEO.videoMobile : HERO_VIDEO.video;
        a.preload = "auto";
      }
      if (looping) return;
      looping = true;
      a.addEventListener("playing", reveal);
      a.addEventListener("timeupdate", reveal);
      a.addEventListener("pause", onPause);
      reveal();
      a.play().catch(armIfBlocked);
      armIfStuck(1500);
    };

    const play = (force: boolean) => {
      if (!a.getAttribute("src")) return;
      try {
        if (force && a.readyState < 2) a.load();
        a.play().catch(armIfBlocked);
      } catch {
        /* noop */
      }
      armIfStuck(1500);
    };
    const resume = (force: boolean) => {
      setup();
      play(force);
      later(() => play(force), 120);
      later(() => play(force), 600);
    };

    const onLoad = () => later(setup, 200);
    const onPageShow = (e: PageTransitionEvent) => resume(e.persisted);
    const onFocus = () => resume(false);
    const onVisible = () => {
      if (document.visibilityState === "visible") resume(false);
    };

    if (document.readyState === "complete") setup();
    else window.addEventListener("load", onLoad, { once: true });
    [700, 1800, 3500].forEach((t) => later(setup, t));
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      disposed = true;
      timers.forEach(clearTimeout);
      gestureEvents.forEach((ev) => window.removeEventListener(ev, kick));
      window.removeEventListener("load", onLoad);
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
      a.removeEventListener("playing", reveal);
      a.removeEventListener("timeupdate", reveal);
      a.removeEventListener("pause", onPause);
      a.pause();
    };
  }, []);

  return (
    <div aria-hidden="true" className="absolute inset-0 z-0 overflow-hidden">
      {animSrc ? (
        // Debajo del <video>: si luego arranca, lo tapa.
        <Image
          src={animSrc}
          alt=""
          fill
          unoptimized
          sizes="100vw"
          onLoad={() => setAnimLoaded(true)}
          className={`scale-[1.05] object-cover transition-opacity duration-[450ms] ease-[ease] ${animLoaded ? "opacity-100" : "opacity-0"}`}
        />
      ) : null}
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        className={`absolute inset-0 size-full origin-center scale-[1.05] object-cover opacity-0 transition-opacity duration-[450ms] ease-[ease] ${NO_NATIVE_CONTROLS}`}
      />
      <div className="absolute inset-0 -z-1 bg-[url(/uploads/generated/villa-hero-2.jpg)] bg-cover bg-center max-[769px]:bg-[url(/uploads/generated/villa-hero-2-m.jpg)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(14,13,11,0.74)_0%,rgba(14,13,11,0.34)_58%,rgba(14,13,11,0.12)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-[38%] bg-[linear-gradient(to_top,rgba(14,13,11,0.7),transparent)]" />
      <div className="absolute inset-x-0 top-0 h-[22%] bg-[linear-gradient(to_bottom,rgba(14,13,11,0.55),transparent)]" />
    </div>
  );
}
