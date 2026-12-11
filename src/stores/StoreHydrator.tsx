"use client";

import { useEffect } from "react";
import { FAVORITES_KEY, useFavorites } from "./favorites";
import { useCookieConsent } from "./ui";

/** Hidrata los stores persistidos tras montar y sincroniza favoritos entre pestañas. */
export function StoreHydrator() {
  useEffect(() => {
    void useFavorites.persist.rehydrate();
    void useCookieConsent.persist.rehydrate();
    const onStorage = (e: StorageEvent) => {
      if (e.key === FAVORITES_KEY) void useFavorites.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  return null;
}
