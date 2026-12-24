"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useFavorites, useIsFavorite } from "@/stores/favorites";
import { useToast } from "@/stores/toast";
import type { FavoriteProperty } from "@/types/property";
import { Heart, HeartFilled } from "./Icons";

interface FavoriteButtonProps {
  property: FavoriteProperty;
  /**
   * `overlay`: círculo oscuro translúcido sobre la foto (tarjetas del catálogo).
   * `plain`: solo el corazón, para fichas y barras de acciones.
   */
  variant?: "overlay" | "plain";
  /** Oculto hasta hover/foco del ancestro `.group` mientras no esté guardada (como en el catálogo). */
  revealOnHover?: boolean;
  /** Tamaño del corazón en px. */
  iconSize?: number;
  className?: string;
}

/** Corazón de favoritos con animación "pop" y toast (legacy/js/Catalogo.js PropCard). */
export function FavoriteButton({
  property,
  variant = "overlay",
  revealOnHover = false,
  iconSize = 18,
  className = "",
}: FavoriteButtonProps) {
  const fav = useIsFavorite(property.id);
  const toggle = useFavorites((s) => s.toggle);
  const [popping, setPopping] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const onClick = (e: MouseEvent<HTMLButtonElement>) => {
    // Las tarjetas suelen ser enlaces: el corazón no debe navegar.
    e.preventDefault();
    e.stopPropagation();
    const added = toggle(property, { silent: true });
    useToast
      .getState()
      .show(added ? "♥  Propiedad guardada en tus favoritos" : "♡  Propiedad eliminada de favoritos", added ? "add" : "default");
    setPopping(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPopping(false), 320);
  };

  const look =
    variant === "overlay"
      ? "size-9 rounded-full bg-black/50 backdrop-blur-[8px]"
      : "size-9 rounded-full bg-transparent";
  const reveal =
    revealOnHover && !fav ? "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100" : "opacity-100";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={fav ? "Eliminar de favoritos" : "Guardar en favoritos"}
      aria-pressed={fav}
      title={fav ? "Eliminar de favoritos" : "Guardar en favoritos"}
      className={`flex cursor-pointer items-center justify-center border-0 transition-[opacity,transform,color] duration-300 ease-[cubic-bezier(0.2,0.7,0.2,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${look} ${reveal} ${
        fav ? "text-gold" : variant === "overlay" ? "text-white" : "text-current hover:text-gold"
      } ${popping ? "scale-[1.3]" : "scale-100"} ${className}`}
    >
      {fav ? <HeartFilled size={iconSize} /> : <Heart size={iconSize} />}
    </button>
  );
}
