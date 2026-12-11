import { Montserrat } from "next/font/google";
import localFont from "next/font/local";

export const montserrat = Montserrat({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-montserrat",
});

/** "Living Display": Montserrat con size-adjust 88 % para títulos (ver legacy/fonts-display.css). */
export const livingDisplay = localFont({
  src: [
    { path: "../fonts/living-display-normal.woff2", weight: "400 700", style: "normal" },
    { path: "../fonts/living-display-italic.woff2", weight: "400 700", style: "italic" },
  ],
  display: "swap",
  variable: "--font-living-display",
  declarations: [{ prop: "size-adjust", value: "88%" }],
  adjustFontFallback: false,
});
