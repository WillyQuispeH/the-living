"use client";

import { useEffect, useRef, useState } from "react";
import { useFavorites, useIsFavorite } from "@/stores/favorites";
import { useToast } from "@/stores/toast";
import type { FavoriteProperty } from "@/types/property";

/** Estado + acción de favoritos con el "pop" y el toast del sitio anterior. */
export function useFavoriteToggle(fav: FavoriteProperty) {
  const saved = useIsFavorite(fav.id);
  const [pop, setPop] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const toggle = () => {
    const added = useFavorites.getState().toggle(fav, { silent: true });
    useToast
      .getState()
      .show(added ? "♥  Propiedad guardada en tus favoritos" : "♡  Propiedad eliminada de favoritos", added ? "add" : "default");
    setPop(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPop(false), 320);
  };

  return { saved, pop, toggle };
}

export const HEART_PATH =
  "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z";
