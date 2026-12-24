import { BarChart, Bell, Home } from "@/components/ui/Icons";
import { NewsletterForm } from "./NewsletterForm";

const BULLETS = [
  { Icon: Home, label: "Propiedades exclusivas" },
  { Icon: BarChart, label: "Tendencias del mercado" },
  { Icon: Bell, label: "Alertas de nuevas publicaciones" },
];

/** Bloque de suscripción previo al footer (estilos .site-shell-newsletter de legacy/site-shell.js). */
export function Newsletter() {
  return (
    <section
      aria-labelledby="newsletter-title"
      className="relative overflow-hidden border-t border-gold/20 bg-[linear-gradient(135deg,#0D0C0F_0%,#1A1612_100%)] px-[clamp(24px,5vw,48px)] py-[88px] font-sans text-cream max-[761px]:px-5 max-[761px]:py-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(201,169,110,0.06)_0%,transparent_60%)]"
      />
      <div className="relative z-[1] mx-auto grid max-w-[1280px] grid-cols-2 items-center gap-16 max-[1101px]:grid-cols-1 max-[1101px]:gap-10">
        <div>
          <p className="mb-[18px] flex items-center gap-[14px] text-[12px] font-bold tracking-[0.22em] text-gold uppercase">
            <span aria-hidden="true" className="h-px w-8 bg-gold" />
            Revista The Living
          </p>
          <h2
            id="newsletter-title"
            className="mb-[18px] font-display text-[clamp(28px,3.6vw,42px)] leading-[1.1] font-medium tracking-[-0.01em] text-balance text-cream"
          >
            Recibe el mercado <em className="font-normal text-gold italic">en tu correo</em>
          </h2>
          <p className="mb-[26px] max-w-[46ch] text-[15px] leading-[1.65] font-normal text-pretty text-[#888]">
            Un resumen semanal con los mejores artículos, propiedades destacadas y tendencias del mercado. Sin spam,
            puedes cancelar cuando quieras.
          </p>
          <ul className="mt-2 flex flex-wrap gap-[22px] max-[761px]:flex-col max-[761px]:gap-3">
            {BULLETS.map(({ Icon, label }) => (
              <li key={label} className="flex list-none items-center gap-[10px] text-[14px] font-normal text-white/70">
                <Icon size={14} className="text-gold" />
                {label}
              </li>
            ))}
          </ul>
        </div>
        <NewsletterForm />
      </div>
    </section>
  );
}
