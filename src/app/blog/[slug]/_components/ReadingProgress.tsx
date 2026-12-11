"use client";

import { useEffect, useState } from "react";

/** Barra dorada de progreso de lectura bajo el header. */
export function ReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div aria-hidden className="fixed inset-x-0 top-[72px] z-[899] h-0.5 bg-gold/8">
      <div className="h-full bg-gold transition-[width] duration-100 ease-linear" style={{ width: `${progress}%` }} />
    </div>
  );
}
