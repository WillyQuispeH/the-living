import type { ReactNode } from "react";

interface SectionHeadingProps {
  /** Antetítulo en mayúsculas doradas (p. ej. "Catálogo Exclusivo"). */
  eyebrow?: ReactNode;
  /** Título en la tipografía display. Usa <em> para la cursiva dorada. */
  title: ReactNode;
  /** Bajada opcional bajo el título. */
  description?: ReactNode;
  align?: "left" | "center";
  /** `dark` para fondos oscuros (texto marfil). */
  tone?: "light" | "dark";
  /** Muestra la línea dorada de 32px antes del antetítulo (estilo newsletter/footer). */
  rule?: boolean;
  as?: "h1" | "h2" | "h3";
  /** id del título, para `aria-labelledby` de la sección. */
  id?: string;
  className?: string;
  titleClassName?: string;
}

/** Antetítulo + título display, como en las secciones del sitio anterior. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
  rule = false,
  as: Tag = "h2",
  id,
  className = "",
  titleClassName = "",
}: SectionHeadingProps) {
  const center = align === "center";
  return (
    <div className={`${center ? "mx-auto text-center" : ""} ${className}`}>
      {eyebrow ? (
        <p
          className={`mb-3 flex items-center gap-[14px] font-sans text-[12px] font-semibold tracking-[0.18em] text-gold uppercase ${
            center ? "justify-center" : ""
          }`}
        >
          {rule ? <span aria-hidden="true" className="h-px w-8 bg-gold" /> : null}
          {eyebrow}
        </p>
      ) : null}
      <Tag
        id={id}
        className={`font-display text-[clamp(36px,4vw,56px)] leading-[1.1] font-medium text-balance [&_em]:font-normal [&_em]:text-gold [&_em]:italic ${
          tone === "dark" ? "text-cream" : "text-ink"
        } ${titleClassName}`}
      >
        {title}
      </Tag>
      {description ? (
        <p
          className={`mt-[18px] max-w-[56ch] text-[15px] leading-[1.65] text-pretty ${
            tone === "dark" ? "text-[#888]" : "text-muted"
          } ${center ? "mx-auto" : ""}`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
