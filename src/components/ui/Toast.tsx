"use client";

import { useEffect, useState } from "react";
import { useToast, type ToastVariant } from "@/stores/toast";

const VARIANTS: Record<ToastVariant, string> = {
  add: "border-gold bg-gold text-coal",
  warn: "border-[rgba(218,196,128,0.4)] bg-[#3a2a1c] text-[#f0d9a8]",
  default: "border-white/12 bg-[#1f1f1c] text-ivory",
};

/**
 * Aviso flotante abajo a la derecha (legacy/favorites.js `showToast`).
 * Siempre montado (región aria-live); conserva el último texto mientras se desvanece.
 */
export function Toast() {
  const [view, setView] = useState<{ text: string; variant: ToastVariant; visible: boolean }>({
    text: "",
    variant: "default",
    visible: false,
  });

  useEffect(
    () =>
      useToast.subscribe((s) => {
        setView((v) =>
          s.message ? { text: s.message, variant: s.variant, visible: true } : { ...v, visible: false },
        );
      }),
    [],
  );

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed right-6 bottom-6 z-[9999] max-w-[360px] min-w-[260px] rounded-[2px] border px-5 py-[14px] font-sans text-[12px] leading-[1.4] font-medium tracking-[0.06em] shadow-[0_12px_40px_rgba(0,0,0,0.4)] transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.2,0.7,0.2,1)] max-[420px]:right-4 max-[420px]:left-4 max-[420px]:min-w-0 ${
        VARIANTS[view.variant]
      } ${view.visible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"}`}
    >
      {view.text}
    </div>
  );
}
