import Link from "next/link";
import type { ComponentProps } from "react";

export type ButtonVariant = "gold" | "ghost" | "dark" | "light";
export type ButtonSize = "sm" | "md" | "lg";

const BASE =
  "inline-flex items-center justify-center gap-2 font-sans uppercase whitespace-nowrap transition-[background-color,color,border-color,opacity,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:pointer-events-none disabled:opacity-50";

/** Estilos de los botones del sitio anterior (legacy/js/index.js). */
const VARIANTS: Record<ButtonVariant, string> = {
  /** Dorado sólido: CTA principal. */
  gold: "border border-gold bg-gold font-bold text-coal hover:border-gold-light hover:bg-gold-light",
  /** Fantasma con borde dorado. */
  ghost: "border border-gold bg-transparent font-semibold text-gold hover:bg-gold hover:text-coal",
  /** Oscuro (carbón). */
  dark: "border border-coal bg-coal font-semibold text-white hover:bg-coal-2 hover:border-coal-2",
  /** Contorno claro, para fondos oscuros (p. ej. "Solo esenciales"). */
  light: "border border-white/25 bg-transparent font-semibold text-white/85 hover:border-white hover:text-white",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "px-[22px] py-[10px] text-[12.5px] tracking-[0.14em]",
  md: "px-7 py-3 text-[12.5px] tracking-[0.12em]",
  lg: "px-11 py-[18px] text-[13px] tracking-[0.12em]",
};

export function buttonClasses({
  variant = "gold",
  size = "md",
  fullWidth = false,
  className = "",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
} = {}) {
  return [BASE, VARIANTS[variant], SIZES[size], fullWidth ? "w-full" : "", className].filter(Boolean).join(" ");
}

interface StyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export type ButtonProps = ComponentProps<"button"> & StyleProps;

export function Button({ variant, size, fullWidth, className, type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={buttonClasses({ variant, size, fullWidth, className })} {...rest} />;
}

export type ButtonLinkProps = ComponentProps<typeof Link> & StyleProps;

/** Enlace interno con aspecto de botón (next/link). */
export function ButtonLink({ variant, size, fullWidth, className, ...rest }: ButtonLinkProps) {
  return <Link className={buttonClasses({ variant, size, fullWidth, className })} {...rest} />;
}

export type ButtonAnchorProps = ComponentProps<"a"> & StyleProps;

/** Enlace externo (WhatsApp, mailto, tel) con aspecto de botón. */
export function ButtonAnchor({ variant, size, fullWidth, className, ...rest }: ButtonAnchorProps) {
  return <a className={buttonClasses({ variant, size, fullWidth, className })} {...rest} />;
}
