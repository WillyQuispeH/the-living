"use client";

import { create } from "zustand";

export type ToastVariant = "add" | "warn" | "default";

interface ToastState {
  message: string | null;
  variant: ToastVariant;
  /** Cambia en cada show() para reiniciar la animación aunque el texto se repita. */
  key: number;
  show: (message: string, variant?: ToastVariant) => void;
  hide: () => void;
}

let timer: ReturnType<typeof setTimeout> | undefined;

export const useToast = create<ToastState>()((set) => ({
  message: null,
  variant: "default",
  key: 0,
  show: (message, variant = "default") => {
    clearTimeout(timer);
    set((s) => ({ message, variant, key: s.key + 1 }));
    timer = setTimeout(() => set({ message: null }), 2500);
  },
  hide: () => set({ message: null }),
}));
