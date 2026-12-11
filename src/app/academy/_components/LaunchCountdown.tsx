"use client";

import { useEffect, useRef, useState } from "react";

const LABELS = ["Días", "Horas", "Min"];
const IDLE = LABELS.map(() => ({ text: "--", scrambling: false }));

/**
 * Contador de lanzamiento sin fecha: los dígitos "buscan" la fecha (giran unos instantes)
 * y vuelven a "--". Se repite cada 6 s mientras la lista previa está a la vista.
 */
export function LaunchCountdown({ targetId }: { targetId: string }) {
  const [digits, setDigits] = useState(IDLE);
  const busy = useRef(false);

  useEffect(() => {
    const target = document.getElementById(targetId);
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!target || reduce || !("IntersectionObserver" in window)) return;

    let visible = false;
    const timers = new Set<ReturnType<typeof setInterval>>();

    const scramble = () => {
      if (busy.current) return;
      busy.current = true;
      let t = 0;
      const iv = setInterval(() => {
        const tick = t;
        setDigits(
          LABELS.map((_, i) =>
            tick > 10 + i * 4
              ? { text: "--", scrambling: false }
              : { text: String(Math.floor(Math.random() * 100)).padStart(2, "0"), scrambling: true },
          ),
        );
        if (++t > 26) {
          clearInterval(iv);
          timers.delete(iv);
          busy.current = false;
        }
      }, 70);
      timers.add(iv);
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (visible) scramble();
      },
      { threshold: 0.4 },
    );
    io.observe(target);
    const loop = setInterval(() => visible && scramble(), 6000);

    return () => {
      io.disconnect();
      clearInterval(loop);
      timers.forEach(clearInterval);
      busy.current = false;
    };
  }, [targetId]);

  return (
    <div className="flex justify-center gap-2" aria-hidden>
      {LABELS.map((label, i) => (
        <div key={label} className="w-[58px] border border-gold/40 bg-white/4 pt-2.5 pb-2 text-center">
          <span
            className={`block font-display text-[28px] leading-none font-medium tabular-nums transition-colors duration-300 ${
              digits[i].scrambling ? "text-gold" : "text-white"
            }`}
          >
            {digits[i].text}
          </span>
          <span className="mt-1.5 block text-[8.5px] font-semibold tracking-[0.16em] text-white/50 uppercase">{label}</span>
        </div>
      ))}
    </div>
  );
}
