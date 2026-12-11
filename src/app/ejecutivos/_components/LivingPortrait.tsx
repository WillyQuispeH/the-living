"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { TeamMember } from "./team";

const GESTURES = ["pointerdown", "touchstart", "scroll", "keydown"] as const;

const FILL = "absolute inset-0 size-full object-cover object-top grayscale-[10%] contrast-[1.02]";

/**
 * Retrato 4:5 del ejecutivo. Sobre la foto fija se funde el video en bucle
 * cuando empieza a reproducirse. Si el navegador bloquea la reproducción
 * automática (p. ej. ahorro de batería), se carga recién entonces el WebP
 * animado equivalente y el video se reintenta con el primer gesto del usuario.
 * Con movimiento reducido no se descarga ni el video ni el WebP animado.
 */
export function LivingPortrait({ member }: { member: TeamMember }) {
  const [imgError, setImgError] = useState(!member.img);
  const [playing, setPlaying] = useState(false);
  const [showAnim, setShowAnim] = useState(false);
  const [animLoaded, setAnimLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasVideo = Boolean(member.portraitVideo) && !imgError;

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !hasVideo) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let armed = false;
    const kick = () => {
      armed = false;
      v.play().catch(() => {});
    };
    const armGesture = () => {
      setShowAnim(true);
      if (armed) return;
      armed = true;
      GESTURES.forEach((t) => window.addEventListener(t, kick, { passive: true, once: true }));
    };
    const reveal = () => {
      if (!v.paused && v.currentTime > 0) setPlaying(true);
    };
    const onPause = () => {
      setPlaying(false);
      armGesture();
    };
    let timer = 0;
    const play = () => {
      v.play().catch(armGesture);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (v.paused) armGesture();
      }, 300);
    };

    v.addEventListener("playing", reveal);
    v.addEventListener("timeupdate", reveal);
    v.addEventListener("pause", onPause);
    window.addEventListener("pageshow", play);
    document.addEventListener("visibilitychange", play);
    play();

    return () => {
      window.clearTimeout(timer);
      v.removeEventListener("playing", reveal);
      v.removeEventListener("timeupdate", reveal);
      v.removeEventListener("pause", onPause);
      window.removeEventListener("pageshow", play);
      document.removeEventListener("visibilitychange", play);
      GESTURES.forEach((t) => window.removeEventListener(t, kick));
    };
  }, [hasVideo]);

  return (
    <div className="relative aspect-[4/5] animate-[fade-up_0.7s_both] overflow-hidden bg-[#1e1e1c] max-[1000px]:mx-auto max-[1000px]:w-full max-[1000px]:max-w-[340px]">
      {!imgError ? (
        <Image
          src={member.img}
          alt={`Retrato de ${member.name}, ${member.role} de The Living Co., especialista en propiedades de lujo en Chile`}
          fill
          preload
          fetchPriority="high"
          sizes="(max-width: 1000px) 340px, 380px"
          className={FILL}
          onError={() => setImgError(true)}
        />
      ) : (
        <div className="flex size-full items-center justify-center">
          <span aria-hidden className="font-display text-[140px] font-medium text-gold/25">
            {member.name.charAt(0)}
          </span>
          <span className="sr-only">{`${member.name}, ${member.role} de The Living Co.`}</span>
        </div>
      )}

      {hasVideo && showAnim && member.portraitVideo && (
        <Image
          src={member.portraitVideo.replace(/\.mp4$/, "-anim.webp")}
          alt=""
          aria-hidden
          fill
          unoptimized
          sizes="380px"
          onLoad={() => setAnimLoaded(true)}
          className={`${FILL} transition-opacity duration-[600ms] ease-in-out ${animLoaded ? "opacity-100" : "opacity-0"}`}
        />
      )}

      {hasVideo && (
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload="none"
          poster={member.img}
          aria-hidden
          tabIndex={-1}
          disablePictureInPicture
          className={`${FILL} pointer-events-none transition-opacity duration-[600ms] ease-in-out will-change-[opacity] motion-reduce:transition-none [&::-webkit-media-controls]:hidden! [&::-webkit-media-controls-overlay-play-button]:hidden! [&::-webkit-media-controls-start-playback-button]:hidden! ${playing ? "opacity-100" : "opacity-0"}`}
        >
          <source src={member.portraitVideo} type="video/mp4" />
        </video>
      )}

      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(14,13,11,0.7))]" />
      <div className="absolute top-4 left-4 bg-[rgba(201,169,110,0.95)] px-3 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-coal uppercase">
        The Living Co.
      </div>
    </div>
  );
}
