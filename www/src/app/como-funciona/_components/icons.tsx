// Íconos propios de "¿Cómo funciona?" (legacy/js/ComoFunciona.js → Ico).
import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Stroke({ size, strokeWidth, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      {children}
    </svg>
  );
}

export const PhoneIcon = ({ size = 24, ...p }: IconProps) => (
  <Stroke size={size} strokeWidth={1.4} {...p}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </Stroke>
);

export const PlusIcon = ({ size = 18, ...p }: IconProps) => (
  <Stroke size={size} strokeWidth={1.4} {...p}>
    <path d="M12 5v14M5 12h14" />
  </Stroke>
);

export const BuyerIcon = ({ size = 14, ...p }: IconProps) => (
  <Stroke size={size} strokeWidth={1.6} {...p}>
    <path d="M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6" />
  </Stroke>
);

export const OwnerIcon = ({ size = 14, ...p }: IconProps) => (
  <Stroke size={size} strokeWidth={1.6} {...p}>
    <path d="M3 12l9-9 9 9M5 10v10h5v-6h4v6h5V10" />
    <circle cx="12" cy="14" r="1" />
  </Stroke>
);
