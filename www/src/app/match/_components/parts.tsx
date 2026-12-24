// Piezas compartidas del Match: colores de decisión, íconos, datos y botones.
import type { CSSProperties, ReactNode } from "react";

export type Decision = "like" | "maybe" | "nope";

export const LIKE = "#4f9d6b";
export const NOPE = "#c2604f";
export const MAYBE = "#c9a96e";

const HEART =
  "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z";

export const NopeIcon = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);
export const MaybeIcon = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polygon points="12 2 15 9 22 9 16 14 18 21 12 17 6 21 8 14 2 9 9 9" />
  </svg>
);
export const LikeIcon = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d={HEART} />
  </svg>
);

const SPEC_ICON: Record<"bed" | "bath" | "area", string> = {
  bed: "M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8V6a2 2 0 0 1 2-2h8",
  bath: "M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-3zM6 12V6a2 2 0 0 1 2-2h.5M10 6l-2 2",
  area: "M3 9V3h6M21 15v6h-6M21 3l-7 7M3 21l7-7",
};

export function Spec({ icon, children }: { icon: keyof typeof SPEC_ICON; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[13.5px] text-white/92">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="text-gold-light"
      >
        <path d={SPEC_ICON[icon]} />
      </svg>
      {children}
    </span>
  );
}

/** Botón redondo de decisión (ActionBtn). */
export function ActionBtn({
  onClick,
  title,
  size,
  color,
  border,
  children,
}: {
  onClick: () => void;
  title: string;
  size: number;
  color: string;
  border: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      style={{ width: size, height: size, "--c": color, "--b": border } as CSSProperties}
      className="flex cursor-pointer items-center justify-center rounded-full border-[1.5px] border-(--b) bg-ivory/5 text-(--c) transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.08] hover:bg-(--c) hover:text-white hover:shadow-[0_10px_30px_var(--b)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
    >
      {children}
    </button>
  );
}


/** «87% match» con punto dorado. */
export const Badge = ({ score }: { score: number }) => (
  <>
    <span aria-hidden="true" className="size-[7px] rounded-full bg-gold" />
    <span className="text-[13.5px] font-bold tracking-[0.03em] text-gold-light">{score}% match</span>
  </>
);
